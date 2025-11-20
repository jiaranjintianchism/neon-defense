import { TOWER_DATA } from './constants';
import { gameState } from './state';
import { openUnlockOverlay, closeUnlockOverlay } from './unlockUiState';
import { triggerUpgradeChoices } from './upgradeSystem';

export function checkPendingUnlockForWave(): number | null {
  let unlockId: number | null = null;
  Object.entries(TOWER_DATA).forEach(([id, cfg]) => {
    const typed = cfg as any;
    if (!typed.unlocked && typed.unlockWave === gameState.wave) {
      unlockId = Number(id);
    }
  });
  if (unlockId != null) {
    const towerCfg = (TOWER_DATA as any)[unlockId];
    towerCfg.unlocked = true;
    gameState.pendingUnlock = unlockId;
  }
  return unlockId;
}

export function handleWaveEnd() {
  const unlockId = checkPendingUnlockForWave();
  if (unlockId != null) {
    const cfg = (TOWER_DATA as any)[unlockId];
    openUnlockOverlay(unlockId, cfg.name as string, cfg.desc as string);
  } else {
    triggerUpgradeChoices();
  }
}

export function acceptUnlockAndContinue() {
  closeUnlockOverlay();
  triggerUpgradeChoices();
}
