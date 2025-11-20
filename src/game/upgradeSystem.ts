import { UPGRADES, type UpgradeConfig } from './constants';
import { gameState } from './state';
import { updateHUDFromState } from './uiState';
import { openUpgradeOverlay } from './upgradeUiState';

export function getRandomUpgrades(count = 3): UpgradeConfig[] {
  const pool = [...UPGRADES];
  const result: UpgradeConfig[] = [];
  for (let i = 0; i < count && pool.length > 0; i += 1) {
    const idx = Math.floor(Math.random() * pool.length);
    const [picked] = pool.splice(idx, 1);
    result.push(picked);
  }
  return result;
}

export function triggerUpgradeChoices() {
  const options = getRandomUpgrades(3);
  openUpgradeOverlay(options);
}

export function applyUpgradeById(id: string) {
  switch (id) {
    case 'dmg':
      gameState.modifiers.damage += 0.12;
      break;
    case 'spd':
      gameState.modifiers.fireRate += 0.1;
      break;
    case 'rng':
      gameState.modifiers.range += 0.15;
      break;
    case 'eco':
      gameState.money = Math.floor(gameState.money * 1.3);
      break;
    case 'boom':
      gameState.modifiers.splashRadius += 0.25;
      gameState.modifiers.explosiveDamage += 0.25;
      break;
    case 'crit':
      gameState.modifiers.critChance += 0.1;
      break;
    case 'hp':
      gameState.lives += 10;
      break;
    default:
      break;
  }
  updateHUDFromState(gameState);
}
