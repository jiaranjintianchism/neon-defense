import type { Enemy } from '../entities';
import type { PathPoint } from '../constants';
import { TILE_SIZE } from '../constants';
import { gameState } from '../state';
import { maybeDropLoot } from '../lootSystem';
import { spawnShards } from '../effectSystem';

// 敌人移动与状态更新系统（不负责渲染和掉落，只管数值与路径）

export function updateEnemy(enemy: Enemy, path: PathPoint[]): boolean {
  // 基础旋转动画
  enemy.angle += 0.05;

  // 再生型敌人：缓慢回复生命
  if (enemy.kind === 'regen' && enemy.hp < enemy.maxHp) {
    enemy.regenTimer += 1;
    if (enemy.regenTimer > 60) {
      enemy.hp += enemy.maxHp * 0.02;
      if (enemy.hp > enemy.maxHp) enemy.hp = enemy.maxHp;
      enemy.regenTimer = 0;
    }
  }

  // 中毒伤害（按最大生命百分比 + 固定值）
  if (enemy.poisonStacks > 0 && enemy.hp > 0) {
    const dmg = enemy.maxHp * 0.002 * enemy.poisonStacks + 1 * enemy.poisonStacks;
    enemy.hp -= dmg / 60;
    if (enemy.hp < 0) enemy.hp = 0;
  }

  // 被毒死的敌人：执行死亡结算并移除
  if (enemy.hp <= 0) {
    const arr = gameState.enemies as any[];
    const idx = arr.indexOf(enemy as any);
    if (idx >= 0) {
      gameState.money += Math.floor(enemy.bounty * gameState.modifiers.goldGain * 0.8);
      maybeDropLoot(enemy.x, enemy.y);
      const shardColor = (enemy as any).isBoss || (enemy as any).isElite ? '#facc15' : enemy.color;
      spawnShards(enemy.x, enemy.y, shardColor, (enemy as any).isBoss ? 12 : 6);
      arr.splice(idx, 1);
    }
    return false;
  }

  // 全局冻结：完全停滞
  if (gameState.globalFreezeTimer > 0) return false;

  const dx = enemy.targetX - enemy.x;
  const dy = enemy.targetY - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;

  let spd = enemy.speed;

  if (enemy.frozen > 0) {
    spd = 0;
    enemy.frozen -= 1;
  }

  if (enemy.slowTimer > 0) {
    spd *= 1 - enemy.coldStacks;
    enemy.slowTimer -= 1;
    if (enemy.slowTimer <= 0) enemy.coldStacks = 0;
  }

  const reachThreshold = Math.max(spd, 0.4);

  if (dist <= reachThreshold) {
    enemy.pathIndex += 1;
    if (enemy.pathIndex >= path.length - 1) {
      return true;
    }
    enemy.x = enemy.targetX;
    enemy.y = enemy.targetY;
    const next = path[enemy.pathIndex + 1];
    enemy.targetX = next.x * TILE_SIZE + TILE_SIZE / 2;
    enemy.targetY = next.y * TILE_SIZE + TILE_SIZE / 2;
  } else if (spd > 0) {
    enemy.x += (dx / dist) * spd;
    enemy.y += (dy / dist) * spd;
  }

  return false;
}
