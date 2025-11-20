import { ref } from 'vue';
import type { GameState } from './state';
import { ORB_TYPES, RARITY, TOWER_DATA } from './constants';

export interface UISlotOrb {
  slotIndex: number;
  type: string;
  rarity: number;
  color: string;
  rarityName: string;
}

export interface UIInventoryOrb {
  index: number;
  type: string;
  rarity: number;
  color: string;
  rarityName: string;
}

export const inspectorVisible = ref(false);
export const inspectorName = ref('');
export const slots = ref<(UISlotOrb | null)[]>([null, null, null]);
export const inventoryOrbs = ref<UIInventoryOrb[]>([]);
export const stashCount = ref(0);

export function updateOrbUIFromState(state: GameState) {
  const t: any = state.selectedPlacedTower;
  if (!t) {
    inspectorVisible.value = false;
  } else {
    inspectorVisible.value = true;
    const base = (TOWER_DATA as any)[t.typeId];
    inspectorName.value = base?.name ?? '塔';
    const newSlots: (UISlotOrb | null)[] = [];
    for (let i = 0; i < 3; i += 1) {
      const orb = t.orbs?.[i];
      if (orb) {
        const r = (RARITY as any)[orb.rarity];
        const ot = (ORB_TYPES as any)[orb.type];
        newSlots[i] = {
          slotIndex: i,
          type: orb.type,
          rarity: orb.rarity,
          color: ot?.color ?? '#fff',
          rarityName: r?.name ?? '',
        };
      } else {
        newSlots[i] = null;
      }
    }
    slots.value = newSlots;
  }

  const invUi: UIInventoryOrb[] = [];
  state.inventory.orbs.forEach((orb, idx) => {
    const r = (RARITY as any)[orb.rarity];
    const ot = (ORB_TYPES as any)[orb.type];
    invUi.push({
      index: idx,
      type: orb.type,
      rarity: orb.rarity,
      color: ot?.color ?? '#fff',
      rarityName: r?.name ?? '',
    });
  });

  invUi.sort((a, b) => b.rarity - a.rarity);
  inventoryOrbs.value = invUi;
  stashCount.value = state.inventory.orbs.length;
}

export function getOrbTooltip(type: string, rarity: number) {
  const r = (RARITY as any)[rarity];
  const t = (ORB_TYPES as any)[type];
  if (!r || !t) {
    return {
      title: '',
      text: '',
      color: '#fff',
    };
  }

  let valText = '';
  if (t.stat === 'special') {
    if (type === 'split') valText = `分裂伤害 ${Math.round(r.vals.split * 100)}%`;
    if (type === 'slow') valText = `减速 ${Math.round(r.vals.slow * 100)}%`;
    if (type === 'crit') valText = `暴击 +${Math.round(r.vals.crit * 100)}%`;
  } else {
    valText = `${t.desc} +${Math.round(r.val * 100)}%`;
  }

  return {
    title: `${r.name} ${t.name}`,
    text: valText,
    color: r.color as string,
  };
}
