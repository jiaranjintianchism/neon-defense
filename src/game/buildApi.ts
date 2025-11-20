import { TOWER_DATA } from './constants';
import { gameState } from './state';

export interface UITowerConfig {
  id: number;
  name: string;
  cost: number;
  color: string;
  unlocked: boolean;
}

export function getTowerConfigs(): UITowerConfig[] {
  return Object.entries(TOWER_DATA).map(([id, cfg]) => ({
    id: Number(id),
    name: (cfg as any).name as string,
    cost: (cfg as any).cost as number,
    color: (cfg as any).color as string,
    unlocked: Boolean((cfg as any).unlocked),
  })).filter((t) => t.unlocked);
}

export function setSelectedTower(id: number | null) {
  gameState.selectedTowerId = id;
}
