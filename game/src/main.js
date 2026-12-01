// Emberfall: the frame loop and the state machine. It owns the canvas,
// the clock, and the handoff between title, play, wave-clear and
// game-over; the world owns the rules and render.js owns the picture.
// In shot mode the world is frozen after setup, so screenshots are
// exact repeats. A debug handle on window lets a test drive the game.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createWorld, fireFlare, startGame, updateWorld } from './world.js';
import { renderWorld } from './render.js';
import { buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '7') || 7;

const input = createInput(canvas);
const audio = createAudio();

let world = shotName ? buildShotWorld(shotName) : createWorld(seed);
if (!world) world = createWorld(seed);
const frozenShot = shotName !== null;

const status = document.getElementById('status');

function announceStatus() {
  if (!status) return;
  if (world.phase === 'playing') {
    status.textContent = `Score ${world.score}, wave ${world.wave}, ${world.lives} lives, combo times ${world.combo}.`;
  } else if (world.phase === 'gameover') {
    status.textContent = `Game over. Final score ${world.finalScore}, reached wave ${world.finalWave}.`;
  } else if (world.phase === 'title') {
    status.textContent = 'Emberfall. Catch the embers, dodge the cinders. Press Enter to begin.';
  }
}

// A handle for automated play tests: state, and the actions a test
// performs, without touching the real input path.
window.__emberfall = {
  world,
  start: () => startGame(world),
  flare: () => fireFlare(world, audio),
  state: () => ({
    phase: world.phase,
    score: world.score,
    lives: world.lives,
    wave: world.wave,
    combo: world.combo,
    caughtThisWave: world.caughtThisWave,
    embers: world.embers.length,
    keeperX: Math.round(world.keeperX),
  }),
};

let lastTime = performance.now();
let statusTimer = 0;

function frame(now) {
  const deltaMs = now - lastTime;
  lastTime = now;
  audio.muted = input.muted;
  const spent = input.consume();

  if (!frozenShot) {
    if (spent.start || spent.restart) audio.unlock();
    if (world.phase === 'title' && spent.start) {
      startGame(world);
      announceStatus();
    } else if (world.phase === 'gameover' && (spent.start || spent.restart)) {
      startGame(world);
      announceStatus();
    } else if (world.phase === 'playing' && spent.flare) {
      fireFlare(world, audio);
    }
    updateWorld(world, input, audio, deltaMs);
  }

  renderWorld(ctx, world);
  statusTimer += deltaMs;
  if (statusTimer > 500) {
    statusTimer = 0;
    announceStatus();
  }
  requestAnimationFrame(frame);
}

announceStatus();
requestAnimationFrame(frame);
