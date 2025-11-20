import { gameState } from './state';
import { updateHUDFromState } from './uiState';

export function useSkill(id: string) {
  if (gameState.paused) return;
  const skills = gameState.inventory.skills;
  if (!skills[id]) return;
  skills[id] -= 1;

  switch (id) {
    case 'nuke': {
      (gameState.enemies as any[]).forEach((e: any) => {
        e.hp -= 800;
        if (e.hp <= 0) {
          gameState.money += Math.floor(e.bounty * gameState.modifiers.goldGain);
        }
      });
      gameState.enemies = (gameState.enemies as any[]).filter((e: any) => e.hp > 0);
      break;
    }
    case 'freeze':
      gameState.globalFreezeTimer = 360;
      break;
    case 'overload':
      gameState.globalOverloadTimer = 600;
      break;
    case 'midas':
      gameState.money += gameState.wave * 50;
      break;
    case 'rage':
      gameState.globalRageTimer = 480;
      break;
    default:
      break;
  }

  updateHUDFromState(gameState);
}
