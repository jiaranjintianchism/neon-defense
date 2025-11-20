<template>
  <div id="viewport-container">
    <!-- Header -->
    <div
      class="w-[1200px] flex justify-between items-center px-8 py-4 glass-panel rounded-t-lg mb-2 z-10"
    >
      <div
        class="flex gap-10 text-2xl font-bold tracking-wide"
        style="font-family: 'Rajdhani', sans-serif;"
      >
        <span
          class="text-red-400 drop-shadow-[0_0_10px_rgba(248,113,113,0.5)] flex items-center gap-2"
        >
          <span class="text-xl">❤</span>
          <span>{{ lives }}</span>
        </span>
        <span
          class="text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)] flex items-center gap-2"
        >
          <span class="text-xl">💠</span>
          <span>{{ money }}</span>
        </span>
        <span
          class="text-blue-400 drop-shadow-[0_0_10px_rgba(96,165,250,0.5)] flex items-center gap-2"
        >
          <span class="text-xl">🌊</span>
          <span>{{ wave }}</span>
        </span>
      </div>

    <!-- Skill Bar -->
    <div
      class="w-[1200px] glass-panel rounded mb-2 px-4 py-2 flex items-center gap-3 text-xs text-slate-300"
    >
      <span class="uppercase tracking-widest text-slate-500 mr-2">Skills</span>
      <button
        v-for="s in skills"
        :key="s.id"
        class="skill-card min-w-[80px] h-16 rounded p-1 flex flex-col items-center justify-between text-white relative shrink-0 border border-slate-600/70 bg-slate-900/60 hover:border-cyan-400 hover:bg-slate-800/80 transition"
        @click="useSkillClick(s.id)"
      >
        <div class="text-lg mt-0.5">{{ s.icon }}</div>
        <div class="text-[10px] font-bold text-center leading-tight h-4 flex items-center justify-center">
          {{ s.name }}
        </div>
        <div class="absolute -top-1 -right-1 bg-cyan-600 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center border border-white/60">
          {{ s.count }}
        </div>
      </button>
      <span v-if="!skills.length" class="text-[11px] text-slate-500 italic">
        暂无战术技能，击杀精英或首领有机会掉落。
      </span>
    </div>
      <div class="flex items-center gap-6">
        <div
          class="text-xs text-blue-300/70flex items-center gap-2 uppercase tracking-widest font-bold"
        >
          <span
            class="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]"
          ></span>
          System Online
        </div>
        <button
          id="pause-btn"
          class="px-6 py-1.5 bg-slate-800/50 hover:bg-slate-700/80 border border-slate-600 rounded text-sm font-bold text-white transition uppercase tracking-wider hover:border-white"
          @click="togglePauseClick"
        >
          {{ showPause ? '▶ Resume' : '⏸ Pause' }}
        </button>
      </div>
    </div>

    <!-- Build Bar -->
    <div
      class="w-[1200px] glass-panel rounded mb-2 px-4 py-2 flex items-center gap-3 text-xs text-slate-300"
    >
      <span class="uppercase tracking-widest text-slate-500 mr-2">Build</span>
      <button
        v-for="tower in towers"
        :key="tower.id"
        class="px-3 py-1 rounded border text-[11px] font-mono flex items-center gap-2 transition"
        :class="tower.id === selectedId
          ? 'border-cyan-400 bg-cyan-900/40 text-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.6)]'
          : 'border-slate-600 bg-slate-900/50 hover:border-cyan-500 hover:text-cyan-200'"
        @click="selectTower(tower.id)"
      >
        <span
          class="w-2 h-2 rounded-full"
          :style="{ background: tower.color, boxShadow: `0 0 6px ${tower.color}` }"
        />
        <span>{{ tower.name }}</span>
        <span class="text-yellow-400">{{ tower.cost }}</span>
      </button>
    </div>

    <!-- Orb Inspector -->
    <div
      v-if="inspectorVisible"
      class="w-[1200px] glass-panel rounded mb-2 px-4 py-3 flex justify-between items-start text-xs text-slate-200"
    >
      <div class="flex flex-col gap-2">
        <div class="text-sm font-bold tracking-widest uppercase text-slate-400">
          Inspector
        </div>
        <div class="text-lg font-bold text-cyan-300">{{ inspectorName }}</div>
        <button
          class="mt-1 inline-flex items-center gap-1 px-3 py-1 rounded border border-red-500/70 text-red-300 text-[11px] hover:bg-red-500/10 transition"
          @click="sellTowerClick"
        >
          <span>Sell</span>
        </button>
        <div class="flex gap-2 mt-2">
          <div
            v-for="(slot, i) in slots"
            :key="i"
            class="w-10 h-10 rounded bg-slate-900 border flex items-center justify-center cursor-pointer hover:border-cyan-400 transition"
            :class="slot ? 'border-cyan-500' : 'border-slate-600'"
            @click="slot ? detachOrbClick(i) : null"
            @dragover.prevent
            @drop="onSlotDrop(i)"
            @mouseenter="slot && showOrbTooltipFromSlot(slot, $event)"
            @mouseleave="hideOrbTooltip"
          >
            <template v-if="slot">
              <div
                class="w-5 h-5 rounded-full"
                :style="{ background: slot.color, boxShadow: `0 0 8px ${slot.color}` }"
              ></div>
            </template>
            <template v-else>
              <span class="text-slate-500 text-lg">+</span>
            </template>
          </div>
        </div>
      </div>

      <div class="flex-1 ml-6">
        <div class="flex items-center justify-between mb-2">
          <span class="uppercase tracking-widest text-slate-500">Orbs</span>
          <span class="text-[11px] text-slate-500">{{ stashCount }}/99</span>
        </div>
        <div class="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
          <button
            v-for="orb in inventoryOrbs"
            :key="orb.index"
            class="orb-item w-8 h-8 rounded bg-slate-900 border flex items-center justify-center shrink-0 hover:border-cyan-400 transition"
            :style="{ borderColor: orb.color }"
            @click="attachOrbClick(orb.index)"
            draggable="true"
            @dragstart="onOrbDragStart(orb.index)"
            @mouseenter="showOrbTooltipFromInv(orb, $event)"
            @mouseleave="hideOrbTooltip"
          >
            <div
              class="w-4 h-4 rounded-full"
              :style="{ background: orb.color, boxShadow: `0 0 6px ${orb.color}` }"
            ></div>
          </button>
          <span v-if="!inventoryOrbs.length" class="text-[11px] text-slate-500 italic">
            暂无宝珠，击杀敌人有几率掉落。
          </span>
        </div>
      </div>
    </div>

    <!-- Tooltip for Orbs -->
    <div
      v-if="orbTooltipVisible"
      class="fixed z-40 px-3 py-2 rounded bg-slate-900/95 border border-slate-700 text-xs pointer-events-none shadow-xl"
      :style="{ left: orbTooltipX + 'px', top: orbTooltipY + 'px' }"
    >
      <div class="font-bold" :style="{ color: orbTooltipColor }">{{ orbTooltipTitle }}</div>
      <div class="text-slate-200 mt-1">{{ orbTooltipText }}</div>
    </div>

    <!-- Boss HP Bar -->
    <div
      v-if="bossVisible"
      class="absolute top-4 left-1/2 -translate-x-1/2 z-30 w-[420px]"
    >
      <div class="text-xs uppercase text-slate-400 tracking-[0.3em] text-center mb-1">
        Boss Integrity
      </div>
      <div class="w-full h-3 rounded-full bg-slate-800/80 border border-slate-600 overflow-hidden">
        <div
          class="h-full bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.7)] transition-[width] duration-150"
          :style="{ width: (bossHpRatio * 100).toFixed(1) + '%' }"
        ></div>
      </div>
    </div>

    <!-- Map Notify -->
    <div
      v-if="mapNotifyVisible"
      class="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-4 py-1 rounded-full bg-slate-900/90 border border-cyan-500/60 text-xs text-cyan-200 tracking-[0.3em] uppercase shadow-[0_0_15px_rgba(34,211,238,0.6)]"
    >
      {{ mapNotifyText }}
    </div>

    <!-- Start Screen -->
    <div
      v-if="showStart"
      class="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 text-center"
    >
      <h1
        class="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-400 mb-4 tracking-tight"
        style="font-family: 'Rajdhani', sans-serif;"
      >
        NEON DEFENSE
      </h1>
      <p class="text-slate-400 text-sm tracking-[0.3em] uppercase mb-8">
        Secure the core. Adapt. Survive.
      </p>
      <button
        class="px-10 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded shadow-lg tracking-[0.3em] uppercase text-xs"
        @click="onStartClick"
      >
        Initiate Defense
      </button>
    </div>

    <!-- Pause Overlay -->
    <div
      v-if="showPause"
      class="absolute inset-0 flex items-center justify-center bg-black/70 z-40"
    >
      <div class="text-5xl font-black text-slate-200 tracking-[0.5em] uppercase" style="font-family: 'Rajdhani', sans-serif;">
        Paused
      </div>
    </div>

    <!-- Game Over -->
    <div
      v-if="lives <= 0 && !showStart"
      class="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 text-center"
    >
      <h2
        class="text-6xl md:text-8xl font-black text-red-500 mb-4 tracking-[0.4em] uppercase drop-shadow-[0_0_30px_rgba(220,38,38,0.8)]"
        style="font-family: 'Rajdhani', sans-serif;"
      >
        Critical Failure
      </h2>
      <p class="text-2xl mb-8 text-slate-300 tracking-widest">
        Max Wave Reached:
        <span class="text-white font-bold">{{ wave }}</span>
      </p>
      <button
        class="px-12 py-3 border border-slate-600 hover:bg-slate-800 hover:border-white text-white font-bold text-sm transition uppercase tracking-[0.3em]"
        @click="reboot"
      >
        Reboot System
      </button>
    </div>

    <!-- Game Area -->
    <div id="game-container" class="w-[1200px] h-[800px]">
      <canvas id="gameCanvas" width="1200" height="800"></canvas>
      <!-- Unlock Overlay -->
      <div
        v-if="isUnlockOpen"
        class="absolute inset-0 flex items-center justify-center bg-black/80 z-30"
      >
        <div class="bg-slate-900 border border-yellow-500/60 rounded-xl px-10 py-8 shadow-2xl max-w-xl w-[560px] text-center relative">
          <div class="text-6xl mb-4">🔓</div>
          <h2 class="text-3xl font-bold text-yellow-300 mb-2 tracking-[0.3em] uppercase">
            Blueprint Found
          </h2>
          <p class="text-yellow-200 text-xl font-bold mb-2">
            解锁：{{ unlockTowerName }}
          </p>
          <p class="text-slate-300 text-xs uppercase tracking-widest mb-6">
            {{ unlockTowerDesc }}
          </p>
          <button
            class="px-10 py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold rounded shadow-lg tracking-[0.3em] uppercase text-xs"
            @click="acceptUnlock()"
          >
            Accept
          </button>
        </div>
      </div>
      <!-- Upgrade Overlay -->
      <div
        v-if="isUpgradeOpen"
        class="absolute inset-0 flex items-center justify-center bg-black/80 z-20"
      >
        <div class="bg-slate-900/90 border border-yellow-400/40 rounded-xl px-10 py-8 shadow-2xl max-w-3xl w-[720px] text-center relative">
          <h2 class="text-3xl font-bold text-yellow-300 mb-2 tracking-[0.3em] uppercase">
            System Upgrade
          </h2>
          <p class="text-xs text-slate-400 mb-6 tracking-[0.2em] uppercase">
            Select one protocol to enhance your defenses
          </p>
          <div class="flex justify-center gap-6">
            <button
              v-for="card in upgradeChoices"
              :key="card.id"
              class="card w-56 h-64 rounded-xl p-5 flex flex-col justify-between cursor-pointer rare-common hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(250,204,21,0.4)] transition"
              @click="pickUpgrade(card.id)"
            >
              <div class="pointer-events-none">
                <div class="text-[10px] uppercase font-bold text-slate-400 mb-3 tracking-widest">
                  {{ card.tier }}
                </div>
                <h3 class="text-xl font-bold text-white mb-2">
                  {{ card.name }}
                </h3>
                <p class="text-slate-300 text-xs leading-relaxed">
                  {{ card.desc }}
                </p>
              </div>
              <div class="w-full py-2 mt-3 bg-yellow-500/20 hover:bg-yellow-400/30 rounded font-bold text-[11px] border border-yellow-400/50 text-yellow-200 tracking-[0.2em] uppercase">
                Select
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { initGame, startWave, startGame } from './game/gameCore';
import { getTowerConfigs, setSelectedTower } from './game/buildApi';
import { lives, money, wave } from './game/uiState';
import { skills } from './game/skillUiState';
import { useSkill } from './game/skillSystem';
import { isUpgradeOpen, upgradeChoices, closeUpgradeOverlay } from './game/upgradeUiState';
import { applyUpgradeById } from './game/upgradeSystem';
import { isUnlockOpen, unlockTowerName, unlockTowerDesc } from './game/unlockUiState';
import { acceptUnlockAndContinue } from './game/unlockSystem';
import { inspectorVisible, inspectorName, slots, inventoryOrbs, stashCount, getOrbTooltip } from './game/orbUiState';
import { bossVisible, bossHpRatio } from './game/bossUiState';
import { mapNotifyVisible, mapNotifyText } from './game/mapUiState';
import { attachOrb, detachOrb, attachOrbToSlot, sellSelectedTower } from './game/orbSystem';
import { gameState } from './game/state';

const towers = ref(getTowerConfigs());
const selectedId = ref<number | null>(1);
const showStart = ref(true);
const showPause = ref(false);
const draggingOrbIndex = ref<number | null>(null);

const orbTooltipVisible = ref(false);
const orbTooltipX = ref(0);
const orbTooltipY = ref(0);
const orbTooltipTitle = ref('');
const orbTooltipText = ref('');
const orbTooltipColor = ref('');

// 保持 Build Bar 高亮与核心状态一致
watch(
  () => gameState.selectedTowerId,
  (val) => {
    selectedId.value = val;
  },
);

// 当宝珠面板整体关闭时，确保 tooltip 一并隐藏
watch(
  () => inspectorVisible.value,
  (visible) => {
    if (!visible) orbTooltipVisible.value = false;
  },
);

function selectTower(id: number) {
  if (selectedId.value === id) {
    // 再次点击同一塔型，取消放置选择
    selectedId.value = null;
    setSelectedTower(null);
  } else {
    selectedId.value = id;
    setSelectedTower(id);
  }
}

function pickUpgrade(id: string) {
  applyUpgradeById(id);
  gameState.wave += 1;
  closeUpgradeOverlay();
  startWave();
}

function useSkillClick(id: string) {
  useSkill(id);
}

function acceptUnlock() {
  acceptUnlockAndContinue();
  // 解锁新塔后刷新建造列表
  towers.value = getTowerConfigs();
}

function attachOrbClick(index: number) {
  attachOrb(index);
}

function detachOrbClick(slotIndex: number) {
  detachOrb(slotIndex);
}

function onOrbDragStart(index: number) {
  draggingOrbIndex.value = index;
}

function onSlotDrop(slotIndex: number) {
  if (draggingOrbIndex.value == null) return;
  attachOrbToSlot(draggingOrbIndex.value, slotIndex);
  draggingOrbIndex.value = null;
}

function showOrbTooltipFromInv(orb: any, e: MouseEvent) {
  const info = getOrbTooltip(orb.type, orb.rarity);
  orbTooltipTitle.value = info.title;
  orbTooltipText.value = info.text;
  orbTooltipColor.value = info.color;
  orbTooltipX.value = e.clientX + 10;
  orbTooltipY.value = e.clientY - 50;
  orbTooltipVisible.value = true;
}

function showOrbTooltipFromSlot(slot: any, e: MouseEvent) {
  const info = getOrbTooltip(slot.type, slot.rarity);
  orbTooltipTitle.value = info.title;
  orbTooltipText.value = info.text;
  orbTooltipColor.value = info.color;
  orbTooltipX.value = e.clientX + 10;
  orbTooltipY.value = e.clientY - 50;
  orbTooltipVisible.value = true;
}

function hideOrbTooltip() {
  orbTooltipVisible.value = false;
}

function sellTowerClick() {
  sellSelectedTower();
}

function onStartClick() {
  showStart.value = false;
  startGame();
}

function togglePauseClick() {
  showPause.value = !showPause.value;
  gameState.paused = showPause.value;
}

function reboot() {
  window.location.reload();
}

function onKeydown(e: KeyboardEvent) {
  if (e.code === 'Space') {
    e.preventDefault();
    if (showStart.value || lives.value <= 0) return;
    showPause.value = !showPause.value;
    gameState.paused = showPause.value;
  }
}

onMounted(() => {
  initGame();
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<style>
#game-container.shake {
  animation: shake 0.3s;
}
@keyframes shake {
  0% {
    transform: translate(0, 0);
  }
  20% {
    transform: translate(-4px, 0);
  }
  40% {
    transform: translate(4px, 0);
  }
  60% {
    transform: translate(-3px, 0);
  }
  80% {
    transform: translate(3px, 0);
  }
  100% {
    transform: translate(0, 0);
  }
}
</style>
