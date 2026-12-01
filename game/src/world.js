// Emberfall: the world — keeper, falling embers, cinders, combo,
// waves, lives and score. Nothing here draws; render.js does that.
// One rule: catch the light, dodge the cinders. A missed ember only
// breaks the combo; only a cinder costs a life, and the flare burns
// cinders away at the price of the combo.

import {
  COLORS,
  EMBER_POINTS,
  FLARE_CINDER_POINTS,
  FLARE_COOLDOWN_MS,
  FLARE_RADIUS,
  GOLD_POINTS,
  GROUND_Y,
  INVULNERABLE_MS,
  KEEPER_HEIGHT,
  KEEPER_SPEED,
  KEEPER_WIDTH,
  KEEPER_Y,
  MAX_COMBO,
  START_LIVES,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  cinderChance,
  fallSpeed,
  spawnIntervalMs,
  waveBonus,
  waveQuota,
} from './config.js';
import { mulberry32, rangeBetween } from './random.js';

export function createWorld(seed) {
  const random = mulberry32(seed);
  return {
    seed,
    random,
    phase: 'title',
    score: 0,
    lives: START_LIVES,
    wave: 1,
    combo: 1,
    caughtThisWave: 0,
    keeperX: VIEW_WIDTH / 2 - KEEPER_WIDTH / 2,
    keeperTargetX: null,
    embers: [],
    particles: [],
    stars: buildStars(random),
    spawnTimerMs: 500,
    flareCooldownMs: 0,
    flareFlashMs: 0,
    invulnerableMs: 0,
    hitFlashMs: 0,
    bannerMs: 0,
    bannerText: '',
    bannerSub: '',
    deathReason: '',
    finalScore: 0,
    finalWave: 1,
    elapsedMs: 0,
    shakeMs: 0,
  };
}

function buildStars(random) {
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({
      x: random() * VIEW_WIDTH,
      y: random() * 420,
      size: 0.6 + random() * 1.7,
      twinkle: random() * Math.PI * 2,
    });
  }
  return stars;
}

export function startGame(world) {
  world.phase = 'playing';
  world.score = 0;
  world.lives = START_LIVES;
  world.wave = 1;
  world.combo = 1;
  world.caughtThisWave = 0;
  world.embers = [];
  world.particles = [];
  world.keeperX = VIEW_WIDTH / 2 - KEEPER_WIDTH / 2;
  world.keeperTargetX = null;
  world.spawnTimerMs = 600;
  world.flareCooldownMs = 0;
  world.flareFlashMs = 0;
  world.invulnerableMs = 0;
  world.hitFlashMs = 0;
  world.bannerMs = 0;
  world.deathReason = '';
  world.elapsedMs = 0;
}

export function spawnFalling(world) {
  const wave = world.wave;
  const roll = world.random();
  const kind = roll < cinderChance(wave) ? 'cinder' : 'ember';
  const ember = {
    kind,
    x: rangeBetween(world.random, 40, VIEW_WIDTH - 40),
    y: -24,
    radius: kind === 'cinder' ? 17 : 15,
    vy: fallSpeed(wave) * rangeBetween(world.random, 0.85, 1.25),
    vx: 0,
    swayPhase: world.random() * Math.PI * 2,
    swaySpeed: rangeBetween(world.random, 1.2, 2.4),
    gold: false,
  };
  if (kind === 'ember' && world.random() < 0.12) {
    ember.gold = true;
    ember.kind = 'gold';
    ember.radius = 16;
    ember.vy *= 1.45;
    ember.vx = rangeBetween(world.random, -90, 90);
  }
  world.embers.push(ember);
}

export function burstParticles(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.random() * Math.PI * 2;
    const speed = 60 + world.random() * 220;
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      lifeMs: 380 + world.random() * 320,
      ageMs: 0,
      size: 2 + world.random() * 3.5,
      color,
    });
  }
}

function keeperHitBox(world) {
  return {
    left: world.keeperX + 8,
    right: world.keeperX + KEEPER_WIDTH - 8,
    top: KEEPER_Y + 6,
    bottom: KEEPER_Y + KEEPER_HEIGHT,
  };
}

function catchEmber(world, ember, audio) {
  const points = (ember.kind === 'gold' ? GOLD_POINTS : EMBER_POINTS) * world.combo;
  world.score += points;
  world.caughtThisWave += 1;
  if (ember.kind === 'gold') {
    audio.catchGold();
    burstParticles(world, ember.x, ember.y, COLORS.gold, 22);
    world.combo = Math.min(MAX_COMBO, world.combo + 1);
  } else {
    audio.catchEmber();
    burstParticles(world, ember.x, ember.y, COLORS.ember, 12);
    world.combo = Math.min(MAX_COMBO, world.combo + 1);
  }
  if (world.caughtThisWave >= waveQuota(world.wave)) {
    clearWave(world, audio);
  }
}

function clearWave(world, audio) {
  const bonus = waveBonus(world.wave);
  world.score += bonus;
  world.phase = 'waveclear';
  world.bannerMs = 2600;
  world.bannerText = `WAVE ${world.wave} CLEARED`;
  world.bannerSub = `Bonus +${bonus}  ·  Wave ${world.wave + 1} falls faster`;
  world.embers = [];
  audio.waveClear();
}

function loseLife(world, reason, audio) {
  world.lives -= 1;
  world.combo = 1;
  world.invulnerableMs = INVULNERABLE_MS;
  world.hitFlashMs = 420;
  world.shakeMs = 320;
  world.deathReason = reason;
  audio.hitCinder();
  burstParticles(world, world.keeperX + KEEPER_WIDTH / 2, KEEPER_Y + 30, COLORS.cinderRim, 26);
  if (world.lives <= 0) {
    world.phase = 'gameover';
    world.finalScore = world.score;
    world.finalWave = world.wave;
    audio.gameOver();
  }
}

export function fireFlare(world, audio) {
  if (world.phase !== 'playing' || world.flareCooldownMs > 0) return false;
  world.flareCooldownMs = FLARE_COOLDOWN_MS;
  world.flareFlashMs = 380;
  world.combo = 1;
  const centerX = world.keeperX + KEEPER_WIDTH / 2;
  const centerY = KEEPER_Y + 20;
  let burned = 0;
  world.embers = world.embers.filter((ember) => {
    const dx = ember.x - centerX;
    const dy = ember.y - centerY;
    if (ember.kind === 'cinder' && dx * dx + dy * dy < FLARE_RADIUS * FLARE_RADIUS) {
      burned += 1;
      burstParticles(world, ember.x, ember.y, COLORS.flare, 10);
      return false;
    }
    return true;
  });
  world.score += burned * FLARE_CINDER_POINTS;
  audio.flare();
  return true;
}

export function updateWorld(world, input, audio, deltaMs) {
  const dt = Math.min(deltaMs, 50) / 1000;
  world.elapsedMs += deltaMs;
  if (world.hitFlashMs > 0) world.hitFlashMs -= deltaMs;
  if (world.shakeMs > 0) world.shakeMs -= deltaMs;
  if (world.flareFlashMs > 0) world.flareFlashMs -= deltaMs;
  if (world.flareCooldownMs > 0) world.flareCooldownMs -= deltaMs;
  if (world.invulnerableMs > 0) world.invulnerableMs -= deltaMs;

  for (const particle of world.particles) {
    particle.ageMs += deltaMs;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 260 * dt;
  }
  world.particles = world.particles.filter((p) => p.ageMs < p.lifeMs);

  if (world.phase === 'waveclear') {
    world.bannerMs -= deltaMs;
    if (world.bannerMs <= 0) {
      world.wave += 1;
      world.caughtThisWave = 0;
      world.phase = 'playing';
      world.spawnTimerMs = 700;
    }
    return;
  }

  if (world.phase !== 'playing') return;

  // The keeper answers in the same frame: keys slide it, the mouse
  // pulls it straight to the pointer — but only while the pointer is
  // moving or held. A stale mouse position must never fight the keys:
  // after 300 ms without a move, the keys own the keeper alone.
  const mouseFresh = input.mouseDown || (performance.now() - input.mouseMoveAt < 300);
  if (mouseFresh && input.mouseX !== null) {
    const centre = world.keeperX + KEEPER_WIDTH / 2;
    if (Math.abs(input.mouseX - centre) > 4) {
      world.keeperTargetX = input.mouseX - KEEPER_WIDTH / 2;
    }
  }
  if (input.left) {
    world.keeperX -= KEEPER_SPEED * dt;
    world.keeperTargetX = null;
  }
  if (input.right) {
    world.keeperX += KEEPER_SPEED * dt;
    world.keeperTargetX = null;
  }
  if (world.keeperTargetX !== null) {
    const diff = world.keeperTargetX - world.keeperX;
    const step = KEEPER_SPEED * 1.6 * dt;
    world.keeperX += Math.abs(diff) <= step ? diff : Math.sign(diff) * step;
    if (Math.abs(diff) <= step) world.keeperTargetX = null;
  }
  world.keeperX = Math.max(0, Math.min(VIEW_WIDTH - KEEPER_WIDTH, world.keeperX));

  world.spawnTimerMs -= deltaMs;
  if (world.spawnTimerMs <= 0) {
    spawnFalling(world);
    world.spawnTimerMs = spawnIntervalMs(world.wave) * rangeBetween(world.random, 0.75, 1.25);
  }

  const box = keeperHitBox(world);
  const kept = [];
  for (const ember of world.embers) {
    ember.y += ember.vy * dt;
    ember.x += ember.vx * dt;
    if (ember.kind === 'gold') {
      ember.x += Math.sin(world.elapsedMs / 1000 * ember.swaySpeed + ember.swayPhase) * 55 * dt;
    }
    if (ember.x < ember.radius) {
      ember.x = ember.radius;
      ember.vx = Math.abs(ember.vx);
    }
    if (ember.x > VIEW_WIDTH - ember.radius) {
      ember.x = VIEW_WIDTH - ember.radius;
      ember.vx = -Math.abs(ember.vx);
    }
    const inBasket = ember.y + ember.radius >= box.top
      && ember.y - ember.radius <= box.bottom
      && ember.x >= box.left && ember.x <= box.right;
    if (inBasket) {
      if (ember.kind === 'cinder') {
        if (world.invulnerableMs <= 0) loseLife(world, 'A cinder struck your lantern!', audio);
      } else {
        catchEmber(world, ember, audio);
      }
      if (world.phase !== 'playing') return;
      continue;
    }
    if (ember.y - ember.radius > GROUND_Y) {
      // A missed ember only breaks the combo: it never costs a life.
      if (ember.kind !== 'cinder') world.combo = 1;
      continue;
    }
    kept.push(ember);
  }
  world.embers = kept;
}
