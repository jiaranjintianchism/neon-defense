import { MAP_LAYOUTS, type PathPoint } from './constants';

export type GameStatus = 'START' | 'PLAYING' | 'UPGRADE' | 'GAMEOVER';

export interface InventoryState {
  orbs: {
    type: string;
    rarity: number;
    id: number;
  }[];
  skills: Record<string, number>;
}

export interface ModifiersState {
  damage: number;
  range: number;
  fireRate: number;
  goldGain: number;
  enemySpeed: number;
  critChance: number;
  splashRadius: number;
  explosiveDamage: number;
}

export interface GameState {
  status: GameStatus;
  paused: boolean;
  lives: number;
  money: number;
  wave: number;
  mapIndex: number;
  path: PathPoint[];

  enemies: any[];
  towers: any[];
  projectiles: any[];
  particles: any[];

  selectedTowerId: number | null;
  selectedPlacedTower: any | null;

  waveActive: boolean;
  enemiesToSpawn: number;
  spawnTimer: number;
  spawnInterval: number;
  bossActive: boolean;

  inventory: InventoryState;

  globalFreezeTimer: number;
  globalOverloadTimer: number;
  globalRageTimer: number;
  globalNukeFlashTimer: number;
  globalMidasFlashTimer: number;

  globalNukeTicksRemaining: number;
  globalNukeTickTimer: number;

  modifiers: ModifiersState;
  pendingUnlock: number | null;
  bgParticles: any[];
}

export function createInitialState(): GameState {
  return {
    status: 'START',
    paused: false,
    lives: 20,
    money: 300,
    wave: 1,
    mapIndex: 0,
    path: MAP_LAYOUTS[0],

    enemies: [],
    towers: [],
    projectiles: [],
    particles: [],

    selectedTowerId: null,
    selectedPlacedTower: null,

    waveActive: false,
    enemiesToSpawn: 0,
    spawnTimer: 0,
    spawnInterval: 1000,
    bossActive: false,

    inventory: {
      orbs: [],
      skills: {},
    },

    globalFreezeTimer: 0,
    globalOverloadTimer: 0,
    globalRageTimer: 0,
    globalNukeFlashTimer: 0,
    globalMidasFlashTimer: 0,

    globalNukeTicksRemaining: 0,
    globalNukeTickTimer: 0,

    modifiers: {
      damage: 1.0,
      range: 1.0,
      fireRate: 1.0,
      goldGain: 1.0,
      enemySpeed: 1.0,
      critChance: 0.05,
      splashRadius: 1.0,
      explosiveDamage: 1.0,
    },

    pendingUnlock: null,
    bgParticles: [],
  };
}

export const gameState: GameState = createInitialState();

export function resetGameState() {
  const fresh = createInitialState();
  Object.assign(gameState, fresh);
}
