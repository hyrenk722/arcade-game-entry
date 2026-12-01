// Emberfall: the four frozen moments the screenshots are taken from.
// Each builds the same world from seed 1, so a screenshot taken today
// and one taken tomorrow are the same picture. Shot mode freezes the
// world after setup: nothing moves, nothing is left to a player's hands.

import { KEEPER_WIDTH, VIEW_WIDTH } from './config.js';
import { createWorld, startGame } from './world.js';

function placeEmber(world, kind, x, y, vy, vx) {
  world.embers.push({
    kind,
    gold: kind === 'gold',
    x,
    y,
    radius: kind === 'cinder' ? 17 : kind === 'gold' ? 16 : 15,
    vy,
    vx: vx || 0,
    swayPhase: world.random() * Math.PI * 2,
    swaySpeed: 1.8,
  });
}

function buildPlayShot() {
  const world = createWorld(1);
  startGame(world);
  world.wave = 3;
  world.score = 1240;
  world.combo = 3;
  world.caughtThisWave = 7;
  world.keeperX = VIEW_WIDTH / 2 - KEEPER_WIDTH / 2 - 60;
  placeEmber(world, 'ember', 300, 150, 220, 0);
  placeEmber(world, 'ember', 470, 260, 240, 0);
  placeEmber(world, 'ember', 700, 120, 210, 0);
  placeEmber(world, 'gold', 880, 200, 300, -40);
  placeEmber(world, 'ember', 1010, 330, 230, 0);
  placeEmber(world, 'cinder', 560, 180, 260, 0);
  placeEmber(world, 'cinder', 980, 90, 280, 0);
  placeEmber(world, 'cinder', 180, 300, 250, 0);
  placeEmber(world, 'ember', 620, 420, 250, 0);
  world.flareCooldownMs = 0;
  world.elapsedMs = 42000;
  return world;
}

function buildStartShot() {
  const world = createWorld(1);
  world.phase = 'title';
  placeEmber(world, 'ember', 260, 120, 0, 0);
  placeEmber(world, 'gold', 1020, 180, 0, 0);
  placeEmber(world, 'ember', 760, 90, 0, 0);
  placeEmber(world, 'cinder', 420, 210, 0, 0);
  world.elapsedMs = 3000;
  return world;
}

function buildWaveShot() {
  const world = buildPlayShot();
  world.phase = 'waveclear';
  world.wave = 4;
  world.score = 2480;
  world.bannerMs = 2600;
  world.bannerText = 'WAVE 4 CLEARED';
  world.bannerSub = 'Bonus +400  ·  Wave 5 falls faster';
  world.embers = [];
  world.caughtThisWave = 26;
  return world;
}

function buildEndShot() {
  const world = buildPlayShot();
  world.phase = 'gameover';
  world.lives = 0;
  world.score = 2480;
  world.combo = 1;
  world.finalScore = 2480;
  world.finalWave = 5;
  world.wave = 5;
  world.deathReason = 'A cinder struck your lantern!';
  world.embers = [];
  return world;
}

// Returns a world for the shot name, or null for normal play.
// The caller freezes the returned world so the frame never changes.
export function buildShotWorld(shot) {
  if (shot === 'start') return buildStartShot();
  if (shot === 'play') return buildPlayShot();
  if (shot === 'wave') return buildWaveShot();
  if (shot === 'end') return buildEndShot();
  return null;
}
