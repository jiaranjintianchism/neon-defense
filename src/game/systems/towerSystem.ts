import { gameState } from '../state';
import { ORB_TYPES, RARITY, TOWER_DATA, TILE_SIZE } from '../constants';
import type { Tower } from '../entities';
import { spawnProjectile } from './projectileSystem';

// 计算塔的基础属性（含全局修正与宝珠）
function getTowerStat(tower: Tower, key: 'range' | 'damage' | 'fireRate' | 'cooldown'): number {
  const baseStats = TOWER_DATA[tower.typeId as keyof typeof TOWER_DATA];
  let base = (baseStats as any)[key] as number;
  let mul = (gameState.modifiers as any)[key] ?? 1.0;

  tower.orbs.forEach((o: any) => {
    const t = (ORB_TYPES as any)[o.type];
    if (t && t.stat === key) {
      const r = (RARITY as any)[o.rarity];
      mul += r?.val ?? 0;
    }
  });

  if (key === 'fireRate' && gameState.globalOverloadTimer > 0) mul += 1.0;
  if (key === 'damage' && gameState.globalRageTimer > 0) mul += 1.0;

  if (key === 'cooldown') {
    let frMul = gameState.modifiers.fireRate;
    tower.orbs.forEach((o: any) => {
      if (o.type === 'spd') {
        const r = (RARITY as any)[o.rarity];
        frMul += r?.val ?? 0;
      }
    });
    if (gameState.globalOverloadTimer > 0) frMul += 1.0;
    return base / Math.max(0.1, frMul);
  }

  return base * mul;
}

function getTowerSpecials(tower: Tower) {
  const result = { split: 0, splitPwr: [] as number[], slow: 0, crit: 0 };
  tower.orbs.forEach((o: any) => {
    const r = (RARITY as any)[o.rarity];
    if (!r) return;
    if (o.type === 'split') {
      result.split += 1;
      result.splitPwr.push(r.vals.split);
    }
    if (o.type === 'slow') {
      result.slow = Math.max(result.slow, r.vals.slow);
    }
    if (o.type === 'crit') {
      result.crit += r.vals.crit;
    }
  });
  return result;
}

// 塔更新：寻找目标并开火
export function updateTowers(now: number) {
  (gameState.towers as Tower[]).forEach((tower) => {
    if (!tower) return;

    // recoil 衰减
    if (tower.recoil > 0) {
      tower.recoil *= 0.8;
    }

    const cd = getTowerStat(tower, 'cooldown') * 1000;
    if (now - tower.lastShot < cd) return;

    const range = getTowerStat(tower, 'range');
    let target: any = null;
    let maxPathIndex = -1;

    (gameState.enemies as any[]).forEach((e: any) => {
      const d = Math.hypot(e.x - tower.x, e.y - tower.y);
      if (d <= range && e.pathIndex > maxPathIndex) {
        maxPathIndex = e.pathIndex;
        target = e;
      }
    });

    if (!target) return;

    const locked: any = target;
    tower.angle = Math.atan2(locked.y - tower.y, locked.x - tower.x);
    fireTower(tower, locked);
    tower.lastShot = now;
  });
}

// 塔开火逻辑（简化版，只处理直射与溅射，后续可补链雷/激光等）
function fireTower(tower: Tower, target: any) {
  tower.recoil = 6;

  const specials = getTowerSpecials(tower);
  const dmgBase = getTowerStat(tower, 'damage');
  const critRate = gameState.modifiers.critChance + specials.crit;
  const isCrit = Math.random() < critRate;
  let finalDmg = isCrit ? dmgBase * 2 : dmgBase;

  const baseStats = TOWER_DATA[tower.typeId as keyof typeof TOWER_DATA];
  const fx: any = {};

  if ((baseStats as any).type === 'splash') {
    finalDmg *= gameState.modifiers.explosiveDamage;
  }
  if ((baseStats as any).type === 'poison') {
    fx.poison = true;
  }
  if (specials.slow > 0) {
    fx.slow = specials.slow;
  }

  fx.crit = isCrit;

  // 主目标弹道
  const projType = (baseStats as any).type;
  spawnProjectile(tower, target, projType, finalDmg, isCrit, fx);

  // 飓风宝珠：额外分裂弹道
  if (specials.split > 0) {
    const range = getTowerStat(tower, 'range');
    const enemies = gameState.enemies as any[];
    let fired = 0;
    for (const e of enemies) {
      if (e === target) continue;
      if (fired >= specials.split) break;
      const d = Math.hypot(e.x - tower.x, e.y - tower.y);
      if (d <= range) {
        const ratio = specials.splitPwr[fired] ?? specials.splitPwr[specials.splitPwr.length - 1] ?? 0.5;
        const splitDmg = finalDmg * ratio;
        const splitFx = { ...fx, splitChild: true, crit: false };
        spawnProjectile(tower, e as any, projType, splitDmg, false, splitFx);
        fired += 1;
      }
    }
  }
}
