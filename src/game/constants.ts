// 基础常量与地图配置（从原 HTML 迁移，略去具体战斗数据，后续可扩展）

export const TILE_SIZE = 40;
export const COLS = 30;
export const ROWS = 20;

export const COLORS = {
  bg: '#050510',
  grid: '#1e293b',
  path: '#0f172a',
  pathGlow: 'rgba(59, 130, 246, 0.15)',
  text: '#e2e8f0',
  neonBlue: '#00f3ff',
  neonPink: '#ff00ff',
  neonGreen: '#0aff0a',
} as const;

export interface PathPoint {
  x: number;
  y: number;
}

export const MAP_LAYOUTS: PathPoint[][] = [
  [
    { x: 0, y: 3 },
    { x: 6, y: 3 },
    { x: 6, y: 10 },
    { x: 3, y: 10 },
    { x: 3, y: 16 },
    { x: 12, y: 16 },
    { x: 12, y: 6 },
    { x: 18, y: 6 },
    { x: 18, y: 14 },
    { x: 24, y: 14 },
    { x: 24, y: 2 },
    { x: 29, y: 2 },
  ],
  [
    { x: 0, y: 2 },
    { x: 26, y: 2 },
    { x: 26, y: 6 },
    { x: 4, y: 6 },
    { x: 4, y: 10 },
    { x: 26, y: 10 },
    { x: 26, y: 14 },
    { x: 4, y: 14 },
    { x: 4, y: 18 },
    { x: 29, y: 18 },
  ],
  [
    { x: 0, y: 2 },
    { x: 2, y: 2 },
    { x: 2, y: 16 },
    { x: 10, y: 16 },
    { x: 10, y: 4 },
    { x: 20, y: 4 },
    { x: 20, y: 16 },
    { x: 26, y: 16 },
    { x: 26, y: 8 },
    { x: 29, y: 8 },
  ],
];

// 宝珠与稀有度配置
export const ORB_TYPES = {
  dmg: { name: '红莲', color: '#ef4444', stat: 'damage', desc: '伤害' },
  spd: { name: '迅捷', color: '#10b981', stat: 'fireRate', desc: '攻速' },
  rng: { name: '虚空', color: '#8b5cf6', stat: 'range', desc: '射程' },
  split: { name: '飓风', color: '#3b82f6', stat: 'special', desc: '分裂' },
  slow: { name: '极寒', color: '#22d3ee', stat: 'special', desc: '冰冻' },
  crit: { name: '鹰眼', color: '#f59e0b', stat: 'special', desc: '暴击' },
} as const;

export const RARITY = {
  0: {
    name: '普通',
    color: '#94a3b8',
    val: 0.15,
    vals: { split: 0.4, slow: 0.2, crit: 0.1 },
  },
  1: {
    name: '稀有',
    color: '#3b82f6',
    val: 0.3,
    vals: { split: 0.7, slow: 0.4, crit: 0.2 },
  },
  2: {
    name: '传说',
    color: '#f59e0b',
    val: 0.5,
    vals: { split: 1.0, slow: 0.6, crit: 0.3 },
  },
} as const;

export const TOWER_DATA = {
  1: {
    name: '速射塔',
    cost: 60,
    range: 160,
    damage: 20,
    cooldown: 0.5,
    color: '#3b82f6',
    type: 'basic',
    desc: '均衡输出',
    unlocked: true,
  },
  2: {
    name: '狙击塔',
    cost: 150,
    range: 400,
    damage: 120,
    cooldown: 2.2,
    color: '#8b5cf6',
    type: 'sniper',
    desc: '远程点杀',
    unlocked: true,
  },
  3: {
    name: '加农炮',
    cost: 250,
    range: 140,
    damage: 80,
    cooldown: 1.8,
    color: '#ef4444',
    type: 'splash',
    desc: '爆炸群伤',
    unlocked: true,
  },
  4: {
    name: '电磁塔',
    cost: 400,
    range: 200,
    damage: 50,
    cooldown: 1.1,
    color: '#f59e0b',
    type: 'chain',
    desc: '连锁攻击',
    unlocked: false,
    unlockWave: 5,
  },
  5: {
    name: '光棱塔',
    cost: 750,
    range: 240,
    damage: 15,
    cooldown: 0.1,
    color: '#14b8a6',
    type: 'laser',
    desc: '持续激光',
    unlocked: false,
    unlockWave: 10,
  },
  6: {
    name: '剧毒塔',
    cost: 300,
    range: 180,
    damage: 5,
    cooldown: 0.3,
    color: '#84cc16',
    type: 'poison',
    desc: '生化毒素',
    unlocked: false,
    unlockWave: 8,
  },
};

export type UpgradeTier = 'common' | 'rare' | 'legendary';

export interface UpgradeConfig {
  id: string;
  name: string;
  desc: string;
  tier: UpgradeTier;
}

export const UPGRADES: UpgradeConfig[] = [
  { id: 'dmg', name: '武器超频', desc: '伤害 +12%', tier: 'common' },
  { id: 'spd', name: '自动装填', desc: '攻速 +10%', tier: 'common' },
  { id: 'rng', name: '全域雷达', desc: '射程 +15%', tier: 'rare' },
  { id: 'eco', name: '战争债券', desc: '金币 +30%', tier: 'common' },
  { id: 'boom', name: '爆破艺术', desc: '爆炸范围/伤 +25%', tier: 'rare' },
  { id: 'crit', name: '致命弱点', desc: '暴击 +10%', tier: 'legendary' },
  { id: 'hp', name: '基地护盾', desc: '生命 +10', tier: 'common' },
];

export interface SkillCardConfig {
  id: string;
  name: string;
  icon: string;
  desc: string;
  color: string;
}

export const SKILL_CARDS: Record<string, SkillCardConfig> = {
  nuke: { id: 'nuke', name: '天降正义', icon: '🚀', desc: '全屏 800 伤害', color: '#ef4444' },
  freeze: { id: 'freeze', name: '绝对零度', icon: '❄️', desc: '冻结 6秒', color: '#3b82f6' },
  overload: { id: 'overload', name: '过载指令', icon: '⚡', desc: '攻速+100% 10秒', color: '#f59e0b' },
  midas: { id: 'midas', name: '点金术', icon: '💰', desc: '获得 波次x50 金币', color: '#eab308' },
  rage: { id: 'rage', name: '狂暴图腾', icon: '😡', desc: '全塔伤害翻倍 8秒', color: '#dc2626' },
};
