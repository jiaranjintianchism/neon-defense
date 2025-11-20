import type { PathPoint } from './constants';
import { TILE_SIZE, TOWER_DATA, ORB_TYPES } from './constants';
import { gameState } from './state';
import { canvas, ctx } from './renderContext';

// 敌人、塔、投射物等实体的数据结构 + 工厂函数（组合优于继承）

export type EnemyKind = 'normal' | 'sprinter' | 'tank' | 'regen';

export interface Enemy {
  kind: EnemyKind;
  isElite: boolean;
  isBoss: boolean;
  wave: number;

  x: number;
  y: number;
  targetX: number;
  targetY: number;
  pathIndex: number;

  radius: number;
  color: string;

  maxHp: number;
  hp: number;
  speed: number;
  bounty: number;

  frozen: number;
  coldStacks: number;
  slowTimer: number;
  poisonStacks: number;
  regenTimer: number;

  angle: number;
}

export interface Tower {
  c: number;
  r: number;
  x: number;
  y: number;
  typeId: number;
  lastShot: number;
  angle: number;
  recoil: number;
  orbs: any[]; // 之后用具体 Orb 类型替换
}

export interface Projectile {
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
  trail: { x: number; y: number }[];
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  col: string;
}

export function createEnemy(wave: number, isBoss: boolean, path: PathPoint[]): Enemy {
  const start = path[0];
  const x = start.x * TILE_SIZE + TILE_SIZE / 2;
  const y = start.y * TILE_SIZE + TILE_SIZE / 2;

  let kind: EnemyKind = 'normal';
  let isElite = false;

  if (!isBoss) {
    isElite = Math.random() < 0.12;
    if (!isElite) {
      const rand = Math.random();
      if (wave > 3 && rand < 0.2) kind = 'sprinter';
      else if (wave > 6 && rand < 0.35) kind = 'tank';
      else if (wave > 9 && rand < 0.45) kind = 'regen';
    }
  }

  const diff = Math.pow(1.08, wave - 1) + wave * 0.05;
  let hpMult = 1;
  let spdMult = 1;
  let size = 14;
  let color = '#fb923c';

  if (kind === 'sprinter') {
    hpMult = 0.7;
    spdMult = 1.6;
    size = 10;
    color = '#22d3ee';
  } else if (kind === 'tank') {
    hpMult = 4.5;
    spdMult = 0.5;
    size = 18;
    color = '#22c55e';
  } else if (kind === 'regen') {
    hpMult = 1.7;
    spdMult = 0.8;
    size = 14;
    color = '#f472b6';
  }

  let maxHp: number;
  let speed: number;
  let radius: number;
  let bounty: number;

  if (isBoss) {
    maxHp = 2000 * diff;
    speed = 0.5 * gameState.modifiers.enemySpeed;
    radius = 30;
    bounty = 450 + wave * 40;
    color = '#ef4444';
  } else if (isElite) {
    maxHp = 40 * 5.0 * diff;
    speed = 1.0 * gameState.modifiers.enemySpeed;
    radius = 18;
    bounty = 10 + Math.floor(wave * 1.2);
    color = '#a855f7';
  } else {
    maxHp = 42 * diff * hpMult;
    speed = (1.4 + wave * 0.04) * gameState.modifiers.enemySpeed * spdMult;
    radius = size;
    bounty = 6 + Math.floor(wave * 0.7);
  }

  return {
    kind,
    isElite,
    isBoss,
    wave,
    x,
    y,
    targetX: 0,
    targetY: 0,
    pathIndex: 0,
    radius,
    color,
    maxHp,
    hp: maxHp,
    speed,
    bounty,
    frozen: 0,
    coldStacks: 0,
    slowTimer: 0,
    poisonStacks: 0,
    regenTimer: 0,
    angle: 0,
  };
}

export function initEnemyTarget(enemy: Enemy, path: PathPoint[]): void {
  if (path.length < 2) return;
  const p = path[1];
  enemy.pathIndex = 0;
  enemy.targetX = p.x * TILE_SIZE + TILE_SIZE / 2;
  enemy.targetY = p.y * TILE_SIZE + TILE_SIZE / 2;
}

export function createTower(c: number, r: number, typeId: number): Tower {
  const x = c * TILE_SIZE + TILE_SIZE / 2;
  const y = r * TILE_SIZE + TILE_SIZE / 2;
  const baseStats = TOWER_DATA[typeId as keyof typeof TOWER_DATA];

  return {
    c,
    r,
    x,
    y,
    typeId,
    lastShot: 0,
    angle: 0,
    recoil: 0,
    orbs: [],
  };
}

export function drawEnemy(enemy: Enemy) {
  if (!ctx) return;

  let drawColor = enemy.color;
  if (gameState.globalFreezeTimer > 0) drawColor = '#67e8f9';
  else if (enemy.slowTimer > 0) drawColor = '#3b82f6';
  else if (enemy.poisonStacks > 0) drawColor = '#84cc16';

  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.angle);

  ctx.shadowBlur = 15;
  ctx.shadowColor = drawColor;
  ctx.fillStyle = drawColor;

  // 这里只实现普通/精英圆形敌人的绘制，后续可以补全不同形态
  ctx.beginPath();
  ctx.arc(0, 0, enemy.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.restore();
}
 
export function drawTower(tower: Tower) {
  if (!ctx) return;
  const context = ctx!;
  const baseStats = TOWER_DATA[tower.typeId as keyof typeof TOWER_DATA];

  context.save();
  context.translate(tower.x, tower.y);

  // 底座六边形
  context.fillStyle = '#0f172a';
  context.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = (i * Math.PI) / 3;
    context.lineTo(18 * Math.cos(angle), 18 * Math.sin(angle));
  }
  context.closePath();
  context.fill();
  context.strokeStyle = '#334155';
  context.lineWidth = 1;
  context.stroke();

  // 槽位小灯（根据宝珠类型上色）
  tower.orbs.forEach((o: any, i: number) => {
    const orbType = (ORB_TYPES as any)[o.type];
    if (!orbType) return;
    context.fillStyle = orbType.color;
    context.shadowBlur = 5;
    context.shadowColor = context.fillStyle as string;
    context.beginPath();
    context.arc(-10 + i * 10, -12, 2, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  });

  // 炮塔本体
  context.rotate(tower.angle);
  context.translate(-tower.recoil, 0);

  context.fillStyle = baseStats.color;
  context.strokeStyle = '#fff';
  context.lineWidth = 1;

  const type = (baseStats as any).type;
  if (type === 'basic') {
    context.fillStyle = '#3b82f6';
    context.fillRect(0, -4, 18, 8);
    context.fillRect(0, -6, 18, 3);
    context.fillRect(0, 3, 18, 3);
    context.beginPath();
    context.arc(0, 0, 10, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  } else if (type === 'sniper') {
    context.fillStyle = '#8b5cf6';
    context.fillRect(0, -2, 32, 4);
    context.fillRect(-5, -6, 14, 12);
    context.strokeRect(-5, -6, 14, 12);
  } else if (type === 'splash') {
    context.fillStyle = '#ef4444';
    context.fillRect(-8, -10, 20, 20);
    context.fillStyle = '#000';
    context.fillRect(12, -6, 4, 12);
  } else if (type === 'chain') {
    context.fillStyle = '#f59e0b';
    context.beginPath();
    context.arc(0, 0, 10, 0, Math.PI * 2);
    context.fill();
  } else if (type === 'laser') {
    context.fillStyle = '#14b8a6';
    context.beginPath();
    context.moveTo(10, 0);
    context.lineTo(-6, 6);
    context.lineTo(-6, -6);
    context.fill();
  } else if (type === 'poison') {
    context.fillStyle = '#84cc16';
    context.beginPath();
    context.arc(0, 0, 10, 0, Math.PI * 2);
    context.fill();
    context.fillRect(0, -4, 14, 8);
  }

  context.restore();
}
