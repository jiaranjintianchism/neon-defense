import { gameState } from '../state';
import { canvas, ctx } from '../renderContext';
import type { Enemy, Tower } from '../entities';
import { maybeDropLoot } from '../lootSystem';

// 简化版弹道系统：只处理单体命中，先不实现溅射/链雷等高级效果

interface ProjectileState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  dmg: number;
  crit: boolean;
  type: string;
  fx: any;
  dead: boolean;
  target: Enemy | null;
  color: string;
  trail: { x: number; y: number }[];
  pierce?: boolean;
}

const SPLASH_RADIUS_BASE = 80; // 像素
const CHAIN_RADIUS = 200;
const CHAIN_MAX_EXTRA = 3;

export function spawnProjectile(
  from: Tower,
  target: Enemy,
  type: string,
  dmg: number,
  crit: boolean,
  fx: any,
) {
  const speed = type === 'sniper' ? 22 : 12;
  const radius = type === 'splash' ? 6 : 3;
  const angle = Math.atan2(target.y - from.y, target.x - from.x);
  const pierce = type === 'laser';

  const proj: ProjectileState = {
    x: from.x,
    y: from.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius,
    speed,
    dmg,
    crit,
    type,
    fx,
    dead: false,
    target,
    color: crit ? '#fcd34d' : type === 'poison' ? '#84cc16' : '#ffffff',
    trail: [],
    pierce,
  };

  (gameState.projectiles as any[]).push(proj);
}

function applyDamage(enemy: Enemy, dmg: number, fx: any) {
  if (enemy.hp <= 0) return;

  if (fx && fx.slow) {
    enemy.coldStacks = Math.max(enemy.coldStacks, fx.slow);
    enemy.slowTimer = 120;
  }
  if (fx && fx.poison) {
    enemy.poisonStacks = Math.min(10, enemy.poisonStacks + 1);
  }

  enemy.hp -= dmg;

  if (enemy.hp <= 0) {
    // 基础死亡处理：奖励金币并从数组移除，同时尝试掉落战利品
    gameState.money += Math.floor(enemy.bounty * gameState.modifiers.goldGain);
    maybeDropLoot(enemy.x, enemy.y);
    const idx = (gameState.enemies as any[]).indexOf(enemy as any);
    if (idx >= 0) (gameState.enemies as any[]).splice(idx, 1);
  }
}

function handleHit(p: ProjectileState, primary: Enemy) {
  const enemies = gameState.enemies as Enemy[];

  if (p.type === 'splash') {
    const radius = SPLASH_RADIUS_BASE * (gameState.modifiers.splashRadius || 1);
    for (const e of enemies) {
      if (Math.hypot(e.x - p.x, e.y - p.y) <= radius + e.radius) {
        applyDamage(e, p.dmg, p.fx);
      }
    }
    p.dead = true;
    return;
  }

  if (p.type === 'chain') {
    // 首个目标吃满伤害
    applyDamage(primary, p.dmg, p.fx);

    const candidates = enemies
      .filter((e) => e !== primary && e.hp > 0 && Math.hypot(e.x - primary.x, e.y - primary.y) <= CHAIN_RADIUS)
      .sort((a, b) => Math.hypot(a.x - primary.x, a.y - primary.y) - Math.hypot(b.x - primary.x, b.y - primary.y));

    let extraDmg = p.dmg * 0.7;
    for (let i = 0; i < CHAIN_MAX_EXTRA && i < candidates.length; i += 1) {
      applyDamage(candidates[i], extraDmg, p.fx);
      extraDmg *= 0.7;
    }

    p.dead = true;
    return;
  }

  if (p.type === 'laser') {
    // 激光：可贯穿多名敌人，因此只结算伤害但不立刻销毁弹体
    applyDamage(primary, p.dmg, p.fx);
    return;
  }

  // 默认：单体命中
  applyDamage(primary, p.dmg, p.fx);
  p.dead = true;
}

export function updateProjectiles() {
  const arr = gameState.projectiles as ProjectileState[];
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    const p = arr[i];
    if (p.dead) {
      arr.splice(i, 1);
      continue;
    }

    // 追踪目标
    if (p.target && p.target.hp > 0) {
      const a = Math.atan2(p.target.y - p.y, p.target.x - p.x);
      p.vx = Math.cos(a) * p.speed;
      p.vy = Math.sin(a) * p.speed;
    }

    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 5) p.trail.shift();

    p.x += p.vx;
    p.y += p.vy;

    // 碰撞检测
    for (const e of gameState.enemies as Enemy[]) {
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
        handleHit(p, e);
        if (p.dead) break;
      }
    }

    if (!canvas) continue;
    if (p.x < 0 || p.x > canvas.width || p.y < 0 || p.y > canvas.height) {
      p.dead = true;
    }

    if (p.dead) {
      arr.splice(i, 1);
    }
  }
}

export function drawProjectiles() {
  if (!ctx) return;
  const context = ctx!;
  const arr = gameState.projectiles as ProjectileState[];

  arr.forEach((p) => {
    // 轨迹
    context.beginPath();
    p.trail.forEach((pt, idx) => {
      if (idx === 0) context.moveTo(pt.x, pt.y);
      else context.lineTo(pt.x, pt.y);
    });
    context.strokeStyle = p.color;
    context.lineWidth = 2;
    context.globalAlpha = 0.5;
    context.stroke();
    context.globalAlpha = 1;

    // 子弹本体
    context.fillStyle = p.color;
    context.shadowBlur = 8;
    context.shadowColor = p.color;
    context.beginPath();
    context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  });
}
