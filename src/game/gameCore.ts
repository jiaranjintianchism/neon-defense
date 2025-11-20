import { canvas, ctx, setRenderContext } from './renderContext';
import { TILE_SIZE, COLS, ROWS, TOWER_DATA, MAP_LAYOUTS } from './constants';
import { gameState, resetGameState } from './state';
import { updateHUDFromState } from './uiState';
import { updateSkillsFromState } from './skillUiState';
import { updateBossUiFromEnemies } from './bossUiState';
import { initBgParticles, updateBgParticles } from './bgSystem';
import { updateOrbUIFromState } from './orbUiState';
import { createEnemy, initEnemyTarget, drawEnemy, createTower, drawTower } from './entities';
import { updateEnemy } from './systems/enemySystem';
import { updateTowers } from './systems/towerSystem';
import { updateProjectiles } from './systems/projectileSystem';
import { handleWaveEnd } from './unlockSystem';
import { showMapNotify } from './mapUiState';
import { initPixi, rebuildStaticScene, syncPixiFromState, syncBgParticlesPixi, syncProjectilesPixi, syncEffectsPixi, syncGlobalFxPixi } from './pixiApp';
import { updateEffects, spawnBasePulse } from './effectSystem';
import { updateSkillsRuntime } from './skillSystem';

// 基础 canvas 循环，后续可以逐步把塔防逻辑从旧 HTML 中迁移进来
// 为了先跑通结构，这里暂时关闭 TS 严格检查
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

function drawGrid() {
  if (!ctx || !canvas) return;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= canvas.width; x += TILE_SIZE) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
  }
  for (let y = 0; y <= canvas.height; y += TILE_SIZE) {
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  }
  ctx.stroke();
}

function drawPath() {
  if (!ctx || !canvas) return;
  const p = gameState.path;
  if (!p.length) return;

  // 主路径
  ctx.lineWidth = TILE_SIZE;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(p[0].x * TILE_SIZE + TILE_SIZE / 2, p[0].y * TILE_SIZE + TILE_SIZE / 2);
  for (let i = 1; i < p.length; i += 1) {
    ctx.lineTo(p[i].x * TILE_SIZE + TILE_SIZE / 2, p[i].y * TILE_SIZE + TILE_SIZE / 2);
  }
  ctx.stroke();

  // 光晕层
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
  ctx.lineWidth = TILE_SIZE * 0.8;
  ctx.stroke();

  // 中心亮线
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 终点基地
  const end = p[p.length - 1];
  ctx.fillStyle = '#3b82f6';
  ctx.shadowBlur = 0;
  ctx.shadowColor = '#3b82f6';
  ctx.beginPath();
  ctx.arc(end.x * TILE_SIZE + TILE_SIZE / 2, end.y * TILE_SIZE + TILE_SIZE / 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

let mouseX = 0;
let mouseY = 0;

function updateMouseFromEvent(e: PointerEvent, target: HTMLElement) {
  const rect = target.getBoundingClientRect();
  const scaleX = (COLS * TILE_SIZE) / rect.width;
  const scaleY = (ROWS * TILE_SIZE) / rect.height;
  mouseX = (e.clientX - rect.left) * scaleX;
  mouseY = (e.clientY - rect.top) * scaleY;
}

function canPlace(c: number, r: number): boolean {
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
  // 已有塔占用
  if (gameState.towers.some((t) => t.c === c && t.r === r)) return false;

  // 不允许占用路径
  const p = gameState.path;
  for (let i = 0; i < p.length - 1; i += 1) {
    const p1 = p[i];
    const p2 = p[i + 1];
    const minX = Math.min(p1.x, p2.x);
    const maxX = Math.max(p1.x, p2.x);
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    if (c >= minX && c <= maxX && r >= minY && r <= maxY) return false;
  }
  return true;
}

function drawPlacement() {
  if (!ctx || !canvas) return;
  const c = Math.floor(mouseX / TILE_SIZE);
  const r = Math.floor(mouseY / TILE_SIZE);
  const typeId = gameState.selectedTowerId;
  if (!typeId) return;
  const towerCfg = TOWER_DATA[typeId as keyof typeof TOWER_DATA];
  const x = c * TILE_SIZE + TILE_SIZE / 2;
  const y = r * TILE_SIZE + TILE_SIZE / 2;
  const range = towerCfg.range * gameState.modifiers.range;
  const ok = canPlace(c, r);

  ctx.beginPath();
  ctx.arc(x, y, range, 0, Math.PI * 2);
  ctx.fillStyle = ok ? 'rgba(0, 243, 255, 0.1)' : 'rgba(239, 68, 68, 0.1)';
  ctx.fill();
  ctx.strokeStyle = ok ? '#00f3ff' : '#ef4444';
  ctx.stroke();

  ctx.fillStyle = ok ? 'rgba(0, 243, 255, 0.2)' : 'rgba(239, 68, 68, 0.2)';
  ctx.fillRect(c * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE);
}

export function startWave() {
  gameState.waveActive = true;
  gameState.bossActive = gameState.wave % 5 === 0;
  const baseCount = 10 + Math.floor(gameState.wave * 2);
  gameState.enemiesToSpawn = gameState.bossActive ? 1 : baseCount;
  gameState.spawnInterval = Math.max(350, 1300 - gameState.wave * 20);
  gameState.spawnTimer = 0;
}

export function startGame() {
  if (gameState.status === 'PLAYING') return;
  gameState.status = 'PLAYING';
  gameState.paused = false;
  startWave();
}

function nextMap() {
  gameState.mapIndex = (gameState.mapIndex + 1) % MAP_LAYOUTS.length;
  gameState.path = MAP_LAYOUTS[gameState.mapIndex];

  // 回收当前地图上的塔：宝珠回到背包，返还部分造价
  (gameState.towers as any[]).forEach((t: any) => {
    (t.orbs || []).forEach((o: any) => gameState.inventory.orbs.push(o));
    const base = TOWER_DATA[t.typeId as keyof typeof TOWER_DATA] as any;
    if (base?.cost) {
      gameState.money += Math.floor(base.cost * 0.8);
    }
  });

  gameState.towers = [];
  gameState.projectiles = [];
  gameState.selectedPlacedTower = null;

  showMapNotify('MAP ROUTE UPDATED');

  rebuildStaticScene();
}

function animate() {
  if (!ctx || !canvas) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  updateBgParticles();
  syncBgParticlesPixi();

  const isActive = gameState.status === 'PLAYING' && !gameState.paused;

  // 简化版刷怪与更新逻辑（后续会替换为完整波次系统）
  if (isActive && gameState.waveActive && gameState.enemiesToSpawn > 0) {
    gameState.spawnTimer += 16;
    if (gameState.spawnTimer > gameState.spawnInterval) {
      const enemy = createEnemy(gameState.wave, gameState.bossActive, gameState.path);
      initEnemyTarget(enemy, gameState.path);
      gameState.enemies.push(enemy);
      gameState.enemiesToSpawn -= 1;
      gameState.spawnTimer = 0;
    }
  }

  if (isActive) {
    for (let i = gameState.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = gameState.enemies[i];
      const reachedEnd = updateEnemy(enemy, gameState.path);
      if (reachedEnd) {
        gameState.enemies.splice(i, 1);
        gameState.lives -= enemy.isBoss ? 20 : 1;

        // 基地受击：在基地位置触发红色脉冲环
        const p = gameState.path;
        if (p.length > 0) {
          const end = p[p.length - 1];
          const baseX = end.x * TILE_SIZE + TILE_SIZE / 2;
          const baseY = end.y * TILE_SIZE + TILE_SIZE / 2;
          spawnBasePulse(baseX, baseY);
        }

        const cont = document.getElementById('game-container');
        if (cont) {
          cont.classList.remove('shake');
          void cont.clientWidth;
          cont.classList.add('shake');
        }

        if (gameState.lives <= 0) {
          gameState.status = 'GAMEOVER';
          gameState.waveActive = false;
        }
      }
    }

    // 波次结束：无敌人且不再刷怪时，先处理 Boss 轮换地图，再检查解锁与升级
    if (gameState.waveActive && gameState.enemiesToSpawn === 0 && gameState.enemies.length === 0) {
      gameState.waveActive = false;
      if (gameState.bossActive) {
        nextMap();
        gameState.bossActive = false;
      }
      handleWaveEnd();
    }

    // 全局技能计时器衰减（冻结/过载/狂暴 + 一次性闪光）
    if (gameState.globalFreezeTimer > 0) gameState.globalFreezeTimer -= 1;
    if (gameState.globalOverloadTimer > 0) gameState.globalOverloadTimer -= 1;
    if (gameState.globalRageTimer > 0) gameState.globalRageTimer -= 1;
    if (gameState.globalNukeFlashTimer > 0) gameState.globalNukeFlashTimer -= 1;
    if (gameState.globalMidasFlashTimer > 0) gameState.globalMidasFlashTimer -= 1;

    updateSkillsRuntime();

    const now = performance.now();
    updateTowers(now);
    updateProjectiles();
  }

  updateEffects();

  syncPixiFromState();
  syncProjectilesPixi();
  syncEffectsPixi();
  syncGlobalFxPixi();

  drawPlacement();

  updateHUDFromState(gameState);
  updateSkillsFromState(gameState);
  updateOrbUIFromState(gameState);
  updateBossUiFromEnemies(gameState.enemies as any[]);

  requestAnimationFrame(animate);
}

export function initGame() {
  const canvasEl = document.getElementById('gameCanvas') as HTMLCanvasElement | null;
  if (!canvasEl) {
    console.warn('gameCanvas not found');
    return;
  }
  const context = canvasEl.getContext('2d');
  if (!context) {
    console.warn('2D context not available');
    return;
  }
  setRenderContext(canvasEl, context);

  resetGameState();

  const container = document.getElementById('game-container') as HTMLElement | null;
  if (container) {
    void initPixi(container).then((app) => {
      const view = app.view as HTMLCanvasElement;

      view.addEventListener('pointermove', (e: PointerEvent) => {
        updateMouseFromEvent(e, view);
      });

      view.addEventListener('pointerdown', (e: PointerEvent) => {
        if (e.button !== 0 && e.button !== 2) return;
        updateMouseFromEvent(e, view);

        const c = Math.floor(mouseX / TILE_SIZE);
        const r = Math.floor(mouseY / TILE_SIZE);

        if (e.button === 2) {
          e.preventDefault();
          gameState.selectedPlacedTower = null;
          gameState.selectedTowerId = null;
          return;
        }

        const existing = (gameState.towers as any[]).find((t: any) => t.c === c && t.r === r);
        if (existing) {
          gameState.selectedPlacedTower = existing;
          gameState.selectedTowerId = null;
          return;
        }

        gameState.selectedPlacedTower = null;

        const typeId = gameState.selectedTowerId;
        if (!typeId) return;
        const cfg = TOWER_DATA[typeId as keyof typeof TOWER_DATA];
        if (!canPlace(c, r)) return;
        if (gameState.money < cfg.cost) return;
        gameState.money -= cfg.cost;
        gameState.towers.push(createTower(c, r, typeId));
        // 放置一座塔后，退出建造模式
        gameState.selectedTowerId = null;
      });

      view.addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
    });
  }

  // 默认选中速射塔，后续可以接入建造菜单切换塔型
  gameState.selectedTowerId = 1;

  // 初始化背景粒子
  initBgParticles();

  animate();
}
