import { gameState } from './state';
import { TILE_SIZE } from './constants';
import { spawnExplosion, spawnShards, spawnDamageText } from './effectSystem';
import { updateHUDFromState } from './uiState';

const NUKE_TOTAL_DAMAGE = 800;
const NUKE_TICKS = 5;
const NUKE_TICK_INTERVAL_FRAMES = 12;
const NUKE_DAMAGE_PER_TICK = NUKE_TOTAL_DAMAGE / NUKE_TICKS;

export function useSkill(id: string) {
  if (gameState.paused) return;
  const skills = gameState.inventory.skills;
  if (!skills[id]) return;
  skills[id] -= 1;

  switch (id) {
    case 'nuke': {
      gameState.globalNukeTicksRemaining = NUKE_TICKS;
      gameState.globalNukeTickTimer = 0;
      gameState.globalNukeFlashTimer = 24;
      break;
    }
    case 'freeze':
      gameState.globalFreezeTimer = 360;
      break;
    case 'overload':
      gameState.globalOverloadTimer = 600;
      break;
    case 'midas': {
      const gain = gameState.wave * 50;
      gameState.money += gain;

      const path = gameState.path;
      if (path.length > 0) {
        const end = path[path.length - 1];
        const bx = end.x * TILE_SIZE + TILE_SIZE / 2;
        const by = end.y * TILE_SIZE + TILE_SIZE / 2;
        spawnShards(bx, by, '#eab308', 18);
        spawnDamageText(bx, by - 10, gain, false, '#eab308');
      }

      gameState.globalMidasFlashTimer = 18;
      break;
    }
    case 'rage':
      gameState.globalRageTimer = 480;
      break;
    default:
      break;
  }

  updateHUDFromState(gameState);
}

export function updateSkillsRuntime() {
  if (gameState.globalNukeTicksRemaining > 0) {
    gameState.globalNukeTickTimer += 1;
    if (gameState.globalNukeTickTimer >= NUKE_TICK_INTERVAL_FRAMES) {
      gameState.globalNukeTickTimer = 0;
      gameState.globalNukeTicksRemaining -= 1;

      const enemies = gameState.enemies as any[];
      enemies.forEach((e: any) => {
        e.hp -= NUKE_DAMAGE_PER_TICK;
        spawnExplosion(e.x, e.y, 42, e.color || '#f97316');
        if (e.hp <= 0) {
          gameState.money += Math.floor(e.bounty * gameState.modifiers.goldGain);
        }
      });
      gameState.enemies = (gameState.enemies as any[]).filter((e: any) => e.hp > 0);
    }
  }
}
