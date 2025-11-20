import { ref } from 'vue';

export const isUnlockOpen = ref(false);
export const unlockTowerId = ref<number | null>(null);
export const unlockTowerName = ref('');
export const unlockTowerDesc = ref('');

export function openUnlockOverlay(id: number, name: string, desc: string) {
  unlockTowerId.value = id;
  unlockTowerName.value = name;
  unlockTowerDesc.value = desc;
  isUnlockOpen.value = true;
}

export function closeUnlockOverlay() {
  isUnlockOpen.value = false;
  unlockTowerId.value = null;
  unlockTowerName.value = '';
  unlockTowerDesc.value = '';
}
