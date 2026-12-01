// Emberfall: every tunable number of the game in one place.
// The keeper catches falling embers in a lantern basket, dodges cinders,
// and spends combo on a flare that burns cinders away. Waves get faster,
// denser and meaner; clearing a wave's ember quota pays a bonus.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const GROUND_Y = 668;

export const KEEPER_WIDTH = 116;
export const KEEPER_HEIGHT = 92;
export const KEEPER_SPEED = 620;
export const KEEPER_Y = GROUND_Y - KEEPER_HEIGHT;

export const START_LIVES = 3;
export const MAX_COMBO = 5;
export const FLARE_RADIUS = 270;
export const FLARE_COOLDOWN_MS = 4000;
export const INVULNERABLE_MS = 1400;

export const EMBER_POINTS = 10;
export const GOLD_POINTS = 50;
export const FLARE_CINDER_POINTS = 5;

// Embers to catch before a wave clears: 10 + 4 per wave.
export function waveQuota(wave) {
  return 10 + wave * 4;
}

export function waveBonus(wave) {
  return 100 * wave;
}

// How often things fall, and how often a falling thing is a cinder.
export function spawnIntervalMs(wave) {
  return Math.max(340, 900 - wave * 70);
}

export function cinderChance(wave) {
  return Math.min(0.42, 0.12 + wave * 0.035);
}

export function fallSpeed(wave) {
  return 150 + wave * 26;
}

// A palette the eye reads at a glance: warm light against a cold night.
export const COLORS = {
  skyTop: '#0b1030',
  skyMid: '#14204d',
  skyBottom: '#1d2f5e',
  ground: '#0a0d1f',
  rooftop: '#0d1330',
  score: '#ffe9a8',
  scoreGlow: '#ffb347',
  ember: '#ff9d2e',
  emberCore: '#ffe9a8',
  gold: '#ffd94d',
  goldCore: '#fffbe0',
  cinder: '#2a0e12',
  cinderRim: '#ff4d3d',
  keeperCloak: '#2f6db3',
  keeperCloakDark: '#1d4a80',
  keeperSkin: '#f2c79b',
  lanternGlass: '#ffd94d',
  lanternFrame: '#3a2a12',
  flare: '#ffe9a8',
  danger: '#ff5a4d',
  calm: '#9fd8ff',
  panel: 'rgba(6, 10, 28, 0.82)',
  panelEdge: '#ffb347',
};
