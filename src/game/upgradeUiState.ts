import { ref } from 'vue';
import type { UpgradeConfig } from './constants';

export const isUpgradeOpen = ref(false);
export const upgradeChoices = ref<UpgradeConfig[]>([]);

export function openUpgradeOverlay(options: UpgradeConfig[]) {
  if (!options.length) return;
  upgradeChoices.value = options;
  isUpgradeOpen.value = true;
}

export function closeUpgradeOverlay() {
  isUpgradeOpen.value = false;
  upgradeChoices.value = [];
}
