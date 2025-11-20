import { ref } from 'vue';

export const mapNotifyVisible = ref(false);
export const mapNotifyText = ref('MAP ROUTE UPDATED');

let hideTimer: number | null = null;

export function showMapNotify(text?: string) {
  if (text) mapNotifyText.value = text;
  mapNotifyVisible.value = true;
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
  }
  hideTimer = window.setTimeout(() => {
    mapNotifyVisible.value = false;
    hideTimer = null;
  }, 3000);
}
