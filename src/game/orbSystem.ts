import { gameState } from './state';
import { TOWER_DATA } from './constants';

export function selectTowerAt(c: number, r: number): boolean {
  const towers = gameState.towers as any[];
  const found = towers.find((t) => t.c === c && t.r === r);
  if (found) {
    gameState.selectedPlacedTower = found;
    return true;
  }
  return false;
}

export function clearSelection() {
  gameState.selectedPlacedTower = null;
}

export function attachOrb(inventoryIndex: number) {
  const t: any = gameState.selectedPlacedTower;
  if (!t) return;
  const inv = gameState.inventory.orbs;
  if (!inv[inventoryIndex]) return;
  for (let i = 0; i < 3; i += 1) {
    if (!t.orbs[i]) {
      const orb = inv.splice(inventoryIndex, 1)[0];
      t.orbs[i] = orb;
      return;
    }
  }
}

export function attachOrbToSlot(inventoryIndex: number, slotIndex: number) {
  const t: any = gameState.selectedPlacedTower;
  if (!t) return;
  const inv = gameState.inventory.orbs;
  if (!inv[inventoryIndex]) return;
  if (slotIndex < 0 || slotIndex >= 3) return;
  if (t.orbs[slotIndex]) return;
  const orb = inv.splice(inventoryIndex, 1)[0];
  t.orbs[slotIndex] = orb;
}

export function detachOrb(slotIndex: number) {
  const t: any = gameState.selectedPlacedTower;
  if (!t) return;
  const orb = t.orbs[slotIndex];
  if (!orb) return;
  t.orbs.splice(slotIndex, 1);
  gameState.inventory.orbs.push(orb);
}

export function sellSelectedTower() {
  const t: any = gameState.selectedPlacedTower;
  if (!t) return;

  // 宝珠全部退回背包
  (t.orbs || []).forEach((o: any) => gameState.inventory.orbs.push(o));

  // 按 50% 造价返还金币
  const base = TOWER_DATA[t.typeId as keyof typeof TOWER_DATA] as any;
  if (base?.cost) {
    gameState.money += Math.floor(base.cost * 0.5);
  }

  // 从塔列表中移除该塔，并清空选中
  gameState.towers = (gameState.towers as any[]).filter((x: any) => x !== t);
  gameState.selectedPlacedTower = null;
}
