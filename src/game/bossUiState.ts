import { ref } from 'vue';
import type { Enemy } from './entities';

export const bossVisible = ref(false);
export const bossHpRatio = ref(0);

export function updateBossUiFromEnemies(enemies: Enemy[] | any[]) {
  const list = enemies as Enemy[];
  const boss = list.find((e) => e.isBoss);
  if (!boss || boss.hp <= 0) {
    bossVisible.value = false;
    bossHpRatio.value = 0;
    return;
  }
  bossVisible.value = true;
  bossHpRatio.value = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
}
