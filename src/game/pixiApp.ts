import { Application, Container, Graphics, Text } from 'pixi.js';
import { COLS, ROWS, TILE_SIZE, TOWER_DATA, ORB_TYPES, RARITY } from './constants';
import { gameState } from './state';
import type { Tower, Enemy } from './entities';
import type { Effect } from './effectSystem';

export let pixiApp: Application | null = null;
export let gameStage: Container | null = null;

let bgLayer: Container | null = null;
let bgParticleLayer: Container | null = null;
let enemyLayer: Container | null = null;
let towerLayer: Container | null = null;
let projectileLayer: Container | null = null;
let fxLayer: Container | null = null;
let globalFxLayer: Container | null = null;
let globalOverlay: Graphics | null = null;

const towerGfxMap = new Map<Tower, Graphics>();
const enemyGfxMap = new Map<Enemy, Graphics>();
const projectileGfxMap = new Map<any, Graphics>();
const effectGfxMap = new Map<Effect, Graphics | Text>();

export async function initPixi(container: HTMLElement) {
  if (pixiApp) return pixiApp;

  const app = new Application({
    width: COLS * TILE_SIZE,
    height: ROWS * TILE_SIZE,
    background: '#050510',
    antialias: true,
  });

  const view = app.view as HTMLCanvasElement;
  const firstChild = container.firstChild;
  if (firstChild) {
    container.insertBefore(view, firstChild);
  } else {
    container.appendChild(view);
  }

  pixiApp = app;
  gameStage = app.stage;

  bgLayer = new Container();
  bgParticleLayer = new Container();
  enemyLayer = new Container();
  towerLayer = new Container();
  projectileLayer = new Container();
  fxLayer = new Container();
  globalFxLayer = new Container();

  app.stage.addChild(bgLayer);
  app.stage.addChild(bgParticleLayer);
  app.stage.addChild(enemyLayer);
  app.stage.addChild(towerLayer);
  app.stage.addChild(projectileLayer);
  app.stage.addChild(fxLayer);
  app.stage.addChild(globalFxLayer);

  const overlay = new Graphics();
  overlay.interactive = false;
  globalFxLayer.addChild(overlay);
  globalOverlay = overlay;

  rebuildStaticScene();

  return app;
}

export function rebuildStaticScene() {
  if (!bgLayer) return;

  bgLayer.removeChildren();

  const width = COLS * TILE_SIZE;
  const height = ROWS * TILE_SIZE;

  const grid = new Graphics();
  grid.lineStyle(1, 0x1e293b, 1);
  for (let x = 0; x <= width; x += TILE_SIZE) {
    grid.moveTo(x, 0);
    grid.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += TILE_SIZE) {
    grid.moveTo(0, y);
    grid.lineTo(width, y);
  }
  bgLayer.addChild(grid);

  const path = gameState.path;
  if (!path.length) return;

  const darkTrack = new Graphics();
  darkTrack.lineStyle(TILE_SIZE, 0x0f172a, 1);
  darkTrack.moveTo(path[0].x * TILE_SIZE + TILE_SIZE / 2, path[0].y * TILE_SIZE + TILE_SIZE / 2);
  for (let i = 1; i < path.length; i += 1) {
    darkTrack.lineTo(path[i].x * TILE_SIZE + TILE_SIZE / 2, path[i].y * TILE_SIZE + TILE_SIZE / 2);
  }
  bgLayer.addChild(darkTrack);

  const glowTrack = new Graphics();
  glowTrack.lineStyle(TILE_SIZE * 0.8, 0x3b82f6, 0.15);
  glowTrack.moveTo(path[0].x * TILE_SIZE + TILE_SIZE / 2, path[0].y * TILE_SIZE + TILE_SIZE / 2);
  for (let i = 1; i < path.length; i += 1) {
    glowTrack.lineTo(path[i].x * TILE_SIZE + TILE_SIZE / 2, path[i].y * TILE_SIZE + TILE_SIZE / 2);
  }
  bgLayer.addChild(glowTrack);

  const centerLine = new Graphics();
  centerLine.lineStyle(2, 0x3b82f6, 0.3);
  centerLine.moveTo(path[0].x * TILE_SIZE + TILE_SIZE / 2, path[0].y * TILE_SIZE + TILE_SIZE / 2);
  for (let i = 1; i < path.length; i += 1) {
    centerLine.lineTo(path[i].x * TILE_SIZE + TILE_SIZE / 2, path[i].y * TILE_SIZE + TILE_SIZE / 2);
  }
  bgLayer.addChild(centerLine);

  const end = path[path.length - 1];
  const base = new Graphics();
  base.beginFill(0x3b82f6, 1);
  base.drawCircle(end.x * TILE_SIZE + TILE_SIZE / 2, end.y * TILE_SIZE + TILE_SIZE / 2, 10);
  base.endFill();
  bgLayer.addChild(base);
}

function hexToNumber(col: string): number {
  if (col.startsWith('#')) {
    return Number.parseInt(col.slice(1), 16);
  }
  return 0xffffff;
}

function createTowerGraphics(tower: Tower): Graphics {
  const g = new Graphics();
  updateTowerGraphicsShape(g, tower);
  return g;
}

function updateTowerGraphicsShape(g: Graphics, tower: Tower) {
  const baseStats = TOWER_DATA[tower.typeId as keyof typeof TOWER_DATA] as any;
  const type = baseStats.type;

  g.clear();

  const baseRadius = 18;
  const basePoints: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i;
    basePoints.push(Math.cos(angle) * baseRadius, Math.sin(angle) * baseRadius);
  }
  g.lineStyle(1, 0x334155, 1);
  g.beginFill(0x020617, 1);
  g.drawPolygon(basePoints);
  g.endFill();

  if (type === 'basic') {
    g.lineStyle(1, 0x60a5fa, 1);
    g.beginFill(0x0f172a, 1);
    g.drawCircle(0, 0, 10);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0x3b82f6, 1);
    g.drawRoundedRect(2, -3, 16, 6, 3);
    g.endFill();
  } else if (type === 'sniper') {
    g.lineStyle(1, 0x8b5cf6, 1);
    g.beginFill(0x020617, 1);
    g.drawRoundedRect(-6, -8, 14, 16, 3);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0x8b5cf6, 1);
    g.drawRect(0, -2, 28, 4);
    g.endFill();

    g.beginFill(0x22d3ee, 1);
    g.drawCircle(12, 0, 3);
    g.endFill();
  } else if (type === 'splash') {
    g.lineStyle(1, 0xef4444, 1);
    g.beginFill(0x111827, 1);
    g.drawRoundedRect(-9, -11, 18, 22, 4);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0xef4444, 1);
    g.drawRect(4, -6, 16, 12);
    g.endFill();
  } else if (type === 'chain') {
    g.lineStyle(1, 0xf59e0b, 1);
    g.beginFill(0x020617, 1);
    g.drawRoundedRect(-4, -10, 8, 20, 3);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0xf59e0b, 1);
    g.drawCircle(0, -10, 4);
    g.drawCircle(0, 10, 4);
    g.endFill();

    g.lineStyle(2, 0xfacc15, 0.8);
    g.moveTo(0, -6);
    g.lineTo(0, 6);
  } else if (type === 'laser') {
    g.lineStyle(1, 0x0ea5e9, 1);
    g.beginFill(0x020617, 1);
    g.drawCircle(0, 0, 9);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0x14b8a6, 1);
    g.moveTo(10, 0);
    g.lineTo(-8, 6);
    g.lineTo(-8, -6);
    g.closePath();
    g.endFill();

    g.lineStyle(2, 0x5eead4, 1);
    g.moveTo(10, 0);
    g.lineTo(14, 0);
  } else if (type === 'poison') {
    g.lineStyle(1, 0x22c55e, 1);
    g.beginFill(0x022c22, 1);
    g.drawCircle(0, 2, 9);
    g.endFill();

    g.lineStyle(0);
    g.beginFill(0x84cc16, 1);
    g.drawCircle(0, 3, 7);
    g.endFill();

    g.beginFill(0x16a34a, 1);
    g.drawRect(-4, -10, 8, 6);
    g.endFill();

    g.lineStyle(1, 0x4ade80, 1);
    g.moveTo(0, -10);
    g.lineTo(0, -14);
  } else {
    g.lineStyle(1, 0xffffff, 0.8);
    g.beginFill(0x1e293b, 1);
    g.drawCircle(0, 0, 10);
    g.endFill();
  }

  const orbs = (tower as any).orbs || [];
  const maxLights = 4;
  const count = Math.min(orbs.length, maxLights);
  if (count > 0) {
    const spacing = 8;
    const startX = -((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i += 1) {
      const o = orbs[i];
      if (!o) continue;
      const orbType = (ORB_TYPES as any)[o.type];
      const rarityCfg = (RARITY as any)[o.rarity];
      if (!orbType) continue;
      const innerCol = orbType.color as string;
      const outerCol = (rarityCfg?.color as string) || innerCol;
      const scale = 1 + ((o.rarity ?? 0) as number) * 0.2;
      const cx = startX + i * spacing;
      const cy = -14;
      const outerR = 3 * scale;
      const innerR = 1.8 * scale;

      g.lineStyle(0, 0, 0);
      g.beginFill(0x000000, 0.8);
      g.drawCircle(cx, cy, outerR + 1);
      g.endFill();

      const oc = typeof outerCol === 'string' && outerCol.startsWith('#')
        ? Number.parseInt(outerCol.slice(1), 16)
        : 0xffffff;
      const ic = typeof innerCol === 'string' && innerCol.startsWith('#')
        ? Number.parseInt(innerCol.slice(1), 16)
        : 0xffffff;

      g.beginFill(oc, 0.9);
      g.drawCircle(cx, cy, outerR);
      g.endFill();

      g.beginFill(ic, 1);
      g.drawCircle(cx, cy, innerR);
      g.endFill();
    }
  }
}

function updateEnemyGraphicsShape(g: Graphics, enemy: Enemy) {
  let col = hexToNumber(enemy.color);
  if (gameState.globalFreezeTimer > 0) col = 0x67e8f9;
  else if (enemy.slowTimer > 0) col = 0x3b82f6;
  else if (enemy.poisonStacks > 0) col = 0x84cc16;

  const r = enemy.radius;

  g.clear();

  if ((enemy as any).isBoss) {
    g.lineStyle(2, 0xf97316, 1);
    g.beginFill(col, 0.85);
    g.drawCircle(0, 0, r + 2);
    g.endFill();

    g.lineStyle(2, 0xfb923c, 0.8);
    g.drawCircle(0, 0, r + 8);

    g.lineStyle(3, 0xfb923c, 0.9);
    g.moveTo(r + 10, 0);
    g.lineTo(r + 2, 0);
    g.moveTo(-r - 2, 0);
    g.lineTo(-r - 8, 0);

    const crackInner = r - 2;
    const crackOuter = r + 8;
    g.lineStyle(1, 0xfef2f2, 0.9);
    for (let i = 0; i < 5; i += 1) {
      const baseAngle = ((Math.PI * 2) * i) / 5 + 0.4;
      const a1 = baseAngle - 0.2;
      const a2 = baseAngle + 0.15;
      g.moveTo(Math.cos(a1) * crackInner, Math.sin(a1) * crackInner);
      g.lineTo(Math.cos(a2) * crackOuter, Math.sin(a2) * crackOuter);
    }
  } else if (enemy.kind === 'sprinter') {
    g.lineStyle(1, col, 1);
    g.beginFill(col, 0.85);
    g.moveTo(r, 0);
    g.lineTo(-r * 0.6, -r * 0.7);
    g.lineTo(-r * 0.6, r * 0.7);
    g.closePath();
    g.endFill();
  } else if (enemy.kind === 'tank') {
    g.lineStyle(1, col, 1);
    g.beginFill(col, 0.9);
    g.drawRoundedRect(-r, -r, r * 2, r * 2, 4);
    g.endFill();
  } else if (enemy.kind === 'regen') {
    g.lineStyle(2, col, 0.9);
    g.beginFill(col, 0.3);
    g.drawCircle(0, 0, r);
    g.endFill();

    g.beginFill(col, 0.9);
    g.drawCircle(0, 0, r * 0.45);
    g.endFill();
  } else {
    g.lineStyle(1, col, 1);
    g.beginFill(col, 0.9);
    g.moveTo(0, -r);
    g.lineTo(r, 0);
    g.lineTo(0, r);
    g.lineTo(-r, 0);
    g.closePath();
    g.endFill();
  }

  if ((enemy as any).isBoss) {
    g.lineStyle(3, 0xf97316, 0.9);
    g.drawCircle(0, 0, r + 10);
  } else if ((enemy as any).isElite) {
    g.lineStyle(2, 0x6366f1, 0.9);
    g.drawCircle(0, 0, r + 4);
  }
}

function createEnemyGraphics(enemy: Enemy): Graphics {
  const g = new Graphics();
  updateEnemyGraphicsShape(g, enemy);
  return g;
}

export function syncPixiFromState() {
  if (!pixiApp || !enemyLayer || !towerLayer) return;

  const towers = gameState.towers as Tower[];
  const enemies = gameState.enemies as Enemy[];

  towers.forEach((tower) => {
    let g = towerGfxMap.get(tower);
    if (!g) {
      g = createTowerGraphics(tower);
      towerLayer!.addChild(g);
      towerGfxMap.set(tower, g);
    } else {
      updateTowerGraphicsShape(g, tower);
    }
    g.x = tower.x;
    g.y = tower.y;
    g.rotation = tower.angle;
  });

  Array.from(towerGfxMap.entries()).forEach(([tower, g]) => {
    if (!towers.includes(tower)) {
      towerLayer!.removeChild(g);
      towerGfxMap.delete(tower);
    }
  });

  enemies.forEach((enemy) => {
    let g = enemyGfxMap.get(enemy);
    if (!g) {
      g = createEnemyGraphics(enemy);
      enemyLayer!.addChild(g);
      enemyGfxMap.set(enemy, g);
    } else {
      updateEnemyGraphicsShape(g, enemy);
    }
    g.x = enemy.x;
    g.y = enemy.y;
    g.rotation = enemy.angle;
  });

  Array.from(enemyGfxMap.entries()).forEach(([enemy, g]) => {
    if (!enemies.includes(enemy)) {
      enemyLayer!.removeChild(g);
      enemyGfxMap.delete(enemy);
    }
  });
}

export function syncBgParticlesPixi() {
  const layer = bgParticleLayer;
  if (!layer) return;

  layer.removeChildren();

  const arr = gameState.bgParticles as any[];
  arr.forEach((p) => {
    const g = new Graphics();
    const alpha = p.alpha ?? 0.4;
    const size = p.size ?? 2;
    g.beginFill(0x0f172a, alpha);
    g.drawCircle(p.x, p.y, size);
    g.endFill();
    layer.addChild(g);
  });
}

export function syncProjectilesPixi() {
  const layer = projectileLayer;
  if (!layer) return;

  const arr = gameState.projectiles as any[];

  arr.forEach((p) => {
    let g = projectileGfxMap.get(p);
    if (!g) {
      g = new Graphics();
      layer.addChild(g);
      projectileGfxMap.set(p, g);
    }

    g.clear();

    const col = typeof p.color === 'string' && p.color.startsWith('#')
      ? Number.parseInt(p.color.slice(1), 16)
      : 0xffffff;

    const t = p.type;
    const trailWidth = t === 'laser' ? 4 : t === 'sniper' ? 3 : 2;

    // 轨迹
    if (p.trail && p.trail.length > 1) {
      g.lineStyle(trailWidth, col, 0.5);
      g.moveTo(p.trail[0].x, p.trail[0].y);
      for (let i = 1; i < p.trail.length; i += 1) {
        g.lineTo(p.trail[i].x, p.trail[i].y);
      }
    }

    // 子弹本体
    g.beginFill(col, 1);
    g.drawCircle(p.x, p.y, p.radius ?? 3);
    g.endFill();
  });

  Array.from(projectileGfxMap.entries()).forEach(([p, g]) => {
    if (!arr.includes(p)) {
      layer.removeChild(g);
      projectileGfxMap.delete(p);
    }
  });
}

export function syncEffectsPixi() {
  const layer = fxLayer;
  if (!layer) return;

  const arr = gameState.particles as Effect[];

  arr.forEach((eff) => {
    let view = effectGfxMap.get(eff);
    if (!view) {
      if (eff.kind === 'damage') {
        view = new Text(String(eff.value ?? ''), {
          fontFamily: 'Rajdhani',
          fontSize: eff.crit ? 20 : 14,
          fontWeight: eff.crit ? '700' : '500',
          fill: eff.color ?? '#ffffff',
          align: 'center',
        });
      } else {
        view = new Graphics();
      }
      layer.addChild(view);
      effectGfxMap.set(eff, view);
    }

    const t = eff.maxLife > 0 ? eff.life / eff.maxLife : 0;
    const colorNum = eff.color && eff.color.startsWith('#')
      ? Number.parseInt(eff.color.slice(1), 16)
      : 0xffffff;

    if (eff.kind === 'damage') {
      const txt = view as Text;
      txt.text = String(eff.value ?? '');
      txt.style.fill = eff.color ?? '#ffffff';
      txt.style.fontSize = eff.crit ? 20 : 14;
      txt.x = (eff.x ?? 0) - txt.width / 2;
      txt.y = (eff.y ?? 0) - (1 - t) * 24 - 8;
      txt.alpha = t;
      return;
    }

    const g = view as Graphics;
    g.clear();

    if (eff.kind === 'explosion' && eff.x != null && eff.y != null && eff.radius != null) {
      const r = eff.radius * (0.7 + 0.5 * (1 - t));
      g.lineStyle(3, colorNum, 0.9 * t);
      g.beginFill(colorNum, 0.25 * t);
      g.drawCircle(eff.x, eff.y, r);
      g.endFill();
    } else if (eff.kind === 'poisonCloud' && eff.x != null && eff.y != null && eff.radius != null) {
      const r = eff.radius * (0.9 + 0.4 * (1 - t));
      g.beginFill(colorNum, 0.16 * t);
      g.drawCircle(eff.x, eff.y, r);
      g.endFill();
    } else if (eff.kind === 'chain' && eff.fromX != null && eff.fromY != null && eff.toX != null && eff.toY != null) {
      const width = 4 * t;
      g.lineStyle(width, colorNum, 0.9 * t);

      const segments = 5;
      const dx = (eff.toX - eff.fromX) / segments;
      const dy = (eff.toY - eff.fromY) / segments;

      let x = eff.fromX;
      let y = eff.fromY;
      g.moveTo(x, y);

      for (let i = 1; i < segments; i += 1) {
        x += dx;
        y += dy;
        const jitter = 6 * t;
        const jx = x + (Math.random() - 0.5) * jitter;
        const jy = y + (Math.random() - 0.5) * jitter;
        g.lineTo(jx, jy);
      }

      g.lineTo(eff.toX, eff.toY);
    } else if (eff.kind === 'shotTrail' && eff.fromX != null && eff.fromY != null && eff.toX != null && eff.toY != null) {
      const width = 3 * t;
      g.lineStyle(width, colorNum, 0.9 * t);
      g.moveTo(eff.fromX, eff.fromY);
      g.lineTo(eff.toX, eff.toY);
    } else if (eff.kind === 'hitRing' && eff.x != null && eff.y != null && eff.radius != null) {
      const r = eff.radius * (1 + 0.2 * (1 - t));
      g.lineStyle(3, colorNum, 0.9 * t);
      g.drawCircle(eff.x, eff.y, r);
    } else if (eff.kind === 'basePulse' && eff.x != null && eff.y != null && eff.radius != null) {
      const r = eff.radius * (1 + 0.3 * (1 - t));
      g.lineStyle(6, colorNum, 0.6 * t);
      g.drawCircle(eff.x, eff.y, r);
    } else if (eff.kind === 'shard' && eff.x != null && eff.y != null) {
      g.beginFill(colorNum, t);
      g.drawCircle(eff.x, eff.y, 3);
      g.endFill();
    }
  });

  Array.from(effectGfxMap.entries()).forEach(([eff, g]) => {
    if (!arr.includes(eff)) {
      layer.removeChild(g);
      effectGfxMap.delete(eff);
    }
  });
}

export function syncGlobalFxPixi() {
  if (!pixiApp || !globalOverlay) return;

  const g = globalOverlay;
  g.clear();

  const w = COLS * TILE_SIZE;
  const h = ROWS * TILE_SIZE;

  const {
    globalFreezeTimer,
    globalOverloadTimer,
    globalRageTimer,
    globalNukeFlashTimer,
    globalMidasFlashTimer,
  } = gameState as any;

  // 没有任何全局技能在生效/闪光时，直接返回
  if (
    globalFreezeTimer <= 0
    && globalOverloadTimer <= 0
    && globalRageTimer <= 0
    && globalNukeFlashTimer <= 0
    && globalMidasFlashTimer <= 0
  ) {
    return;
  }

  // 为了防止特效冲突，同一时间只显示一种主色调
  // 优先级：核弹白闪 > 点金金闪 > 冻结蓝 > 过载金 > 狂暴红

  // 1) 核弹：短暂强烈白闪
  if (globalNukeFlashTimer > 0) {
    const t = globalNukeFlashTimer / 24;
    const alpha = 0.65 * t;
    g.beginFill(0xffffff, alpha);
    g.drawRect(0, 0, w, h);
    g.endFill();
    return;
  }

  // 2) 点金术：短暂金色闪光
  if (globalMidasFlashTimer > 0) {
    const t = globalMidasFlashTimer / 18;
    const alpha = 0.4 * t;
    g.beginFill(0xeab308, alpha);
    g.drawRect(0, 0, w, h);
    g.endFill();
    return;
  }

  // 3) 冻结：持续的冷蓝色调 + 轻微呼吸
  if (globalFreezeTimer > 0) {
    const t = globalFreezeTimer / 360;
    const pulse = 0.6 + 0.4 * Math.sin((1 - t) * Math.PI * 4);
    const alpha = 0.18 * pulse;
    g.beginFill(0x0ea5e9, alpha);
    g.drawRect(0, 0, w, h);
    g.endFill();
    return;
  }

  // 4) 过载：偏金色的快速闪动
  if (globalOverloadTimer > 0) {
    const t = globalOverloadTimer / 600;
    const pulse = 0.5 + 0.5 * Math.sin((1 - t) * Math.PI * 8);
    const alpha = 0.14 * pulse;
    g.beginFill(0xfacc15, alpha);
    g.drawRect(0, 0, w, h);
    g.endFill();
    return;
  }

  // 5) 狂暴：红色节奏脉动
  if (globalRageTimer > 0) {
    const t = globalRageTimer / 480;
    const pulse = 0.5 + 0.5 * Math.sin((1 - t) * Math.PI * 6);
    const alpha = 0.18 * pulse;
    g.beginFill(0xef4444, alpha);
    g.drawRect(0, 0, w, h);
    g.endFill();
  }
}
