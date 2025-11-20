import { gameState } from './state';

export type EffectKind =
  | 'explosion'
  | 'chain'
  | 'poisonCloud'
  | 'shotTrail'
  | 'damage'
  | 'shard'
  | 'hitRing'
  | 'basePulse';

export interface Effect {
  kind: EffectKind;
  life: number; // 剩余帧数
  maxLife: number; // 初始帧数，用于插值
  x?: number;
  y?: number;
  radius?: number;
  color?: string;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
  // 伤害数字
  value?: number;
  crit?: boolean;
  // 碎片/文字等的速度
  vx?: number;
  vy?: number;
}

export function spawnExplosion(x: number, y: number, radius: number, color: string) {
  const e: Effect = {
    kind: 'explosion',
    life: 18,
    maxLife: 18,
    x,
    y,
    radius,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnChain(fromX: number, fromY: number, toX: number, toY: number, color: string) {
  const e: Effect = {
    kind: 'chain',
    life: 12,
    maxLife: 12,
    fromX,
    fromY,
    toX,
    toY,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnPoisonCloud(x: number, y: number, radius: number, color = '#22c55e') {
  const e: Effect = {
    kind: 'poisonCloud',
    life: 28,
    maxLife: 28,
    x,
    y,
    radius,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnShotTrail(fromX: number, fromY: number, toX: number, toY: number, color = '#e5e7eb') {
  const e: Effect = {
    kind: 'shotTrail',
    life: 12,
    maxLife: 12,
    fromX,
    fromY,
    toX,
    toY,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnDamageText(x: number, y: number, value: number, crit: boolean, color?: string) {
  const e: Effect = {
    kind: 'damage',
    life: crit ? 32 : 24,
    maxLife: crit ? 32 : 24,
    x,
    y,
    value,
    crit,
    color: color ?? (crit ? '#facc15' : '#e5e7eb'),
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnShards(x: number, y: number, color: string, count = 6) {
  const arr = gameState.particles as Effect[];
  for (let i = 0; i < count; i += 1) {
    const speed = 2 + Math.random() * 1.5;
    const angle = Math.random() * Math.PI * 2;
    arr.push({
      kind: 'shard',
      life: 24,
      maxLife: 24,
      x,
      y,
      color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.5,
    });
  }
}

export function spawnHitRing(x: number, y: number, radius: number, color = '#e5e7eb') {
  const e: Effect = {
    kind: 'hitRing',
    life: 12,
    maxLife: 12,
    x,
    y,
    radius,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function spawnBasePulse(x: number, y: number, color = '#ef4444', radius = 72) {
  const e: Effect = {
    kind: 'basePulse',
    life: 24,
    maxLife: 24,
    x,
    y,
    radius,
    color,
  };
  (gameState.particles as Effect[]).push(e);
}

export function updateEffects() {
  const arr = gameState.particles as Effect[];
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    const eff = arr[i];
    if (eff.kind === 'shard') {
      if (eff.vx != null) eff.x = (eff.x ?? 0) + eff.vx;
      if (eff.vy != null) {
        eff.y = (eff.y ?? 0) + eff.vy;
        eff.vy += 0.12;
      }
    }
    eff.life -= 1;
    if (eff.life <= 0) {
      arr.splice(i, 1);
    }
  }
}
