import { ref } from 'vue';
import type { GameState } from './state';

export const lives = ref(20);
export const money = ref(300);
export const wave = ref(1);

export function updateHUDFromState(state: GameState) {
  lives.value = state.lives;
  money.value = Math.floor(state.money);
  wave.value = state.wave;
}
