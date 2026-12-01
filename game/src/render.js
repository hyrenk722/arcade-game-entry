// Emberfall: everything the eye sees — night sky, rooftops, keeper,
// falling light and the HUD. The HUD never moves: score across the
// top, wave at the top left, lantern lives at the top right, combo
// and wave quota just below the score, so a screenshot shrunk small
// still reads as a complete arcade game.

import {
  COLORS,
  FLARE_RADIUS,
  GROUND_Y,
  KEEPER_HEIGHT,
  KEEPER_WIDTH,
  KEEPER_Y,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  waveQuota,
} from './config.js';

function drawBackground(ctx, world) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(0.55, COLORS.skyMid);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const t = world.elapsedMs / 1000;
  for (const star of world.stars) {
    const alpha = 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;

  // Rooftop silhouettes along the bottom, so the ground reads as a town.
  ctx.fillStyle = COLORS.rooftop;
  const roofs = [
    [0, 640, 180, 28], [170, 622, 150, 46], [310, 646, 200, 22],
    [500, 628, 170, 40], [660, 644, 190, 24], [840, 620, 160, 48],
    [990, 642, 150, 26], [1130, 630, 150, 38],
  ];
  for (const [x, y, w, h] of roofs) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w / 2, y - 18);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 2);
}

function drawLanternIcon(ctx, x, y, lit) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
    glow.addColorStop(0, 'rgba(255, 217, 77, 0.9)');
    glow.addColorStop(1, 'rgba(255, 217, 77, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? COLORS.lanternGlass : '#3a3f55';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.lanternFrame;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(7, -10);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Wave, top left.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.calm;
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, 28, 34);
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillStyle = 'rgba(159, 216, 255, 0.8)';
  ctx.fillText(`EMBERS ${world.caughtThisWave}/${waveQuota(world.wave)}`, 28, 62);

  // Score, top centre, big and warm.
  ctx.textAlign = 'center';
  ctx.shadowColor = COLORS.scoreGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.score;
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillText(world.score.toLocaleString('en-US'), VIEW_WIDTH / 2, 36);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 233, 168, 0.75)';
  ctx.fillText('SCORE', VIEW_WIDTH / 2, 66);

  // Combo, under the score, only when it pays.
  if (world.combo > 1) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, VIEW_WIDTH / 2, 96);
  }

  // Lives as lanterns, top right.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.calm;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('LIVES', VIEW_WIDTH - 28, 20);
  for (let i = 0; i < 3; i += 1) {
    drawLanternIcon(ctx, VIEW_WIDTH - 44 - i * 30, 46, i < world.lives);
  }

  // Flare readiness, bottom right, so the player always knows.
  const ready = world.flareCooldownMs <= 0;
  ctx.textAlign = 'right';
  ctx.font = 'bold 16px Arial, sans-serif';
  if (ready) {
    ctx.fillStyle = COLORS.flare;
    ctx.fillText('FLARE READY  [SPACE]', VIEW_WIDTH - 24, VIEW_HEIGHT - 18);
  } else {
    const seconds = Math.ceil(world.flareCooldownMs / 1000);
    ctx.fillStyle = 'rgba(159, 216, 255, 0.6)';
    ctx.fillText(`FLARE ${seconds}s`, VIEW_WIDTH - 24, VIEW_HEIGHT - 18);
  }
  ctx.restore();
}

function drawKeeper(ctx, world) {
  const x = world.keeperX;
  const y = KEEPER_Y;
  const cx = x + KEEPER_WIDTH / 2;
  ctx.save();
  if (world.invulnerableMs > 0 && Math.floor(world.elapsedMs / 120) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }
  // Glow of the lantern basket the keeper carries.
  const glow = ctx.createRadialGradient(cx, y + 26, 6, cx, y + 26, 74);
  glow.addColorStop(0, 'rgba(255, 217, 77, 0.5)');
  glow.addColorStop(1, 'rgba(255, 217, 77, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, y + 26, 74, 0, Math.PI * 2);
  ctx.fill();

  // Cloak.
  ctx.fillStyle = COLORS.keeperCloak;
  ctx.beginPath();
  ctx.moveTo(cx - 34, y + KEEPER_HEIGHT);
  ctx.lineTo(cx - 22, y + 30);
  ctx.quadraticCurveTo(cx, y + 14, cx + 22, y + 30);
  ctx.lineTo(cx + 34, y + KEEPER_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.keeperCloakDark;
  ctx.fillRect(cx - 34, y + KEEPER_HEIGHT - 8, 68, 8);

  // Hooded head.
  ctx.fillStyle = COLORS.keeperCloak;
  ctx.beginPath();
  ctx.arc(cx, y + 22, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.keeperSkin;
  ctx.beginPath();
  ctx.arc(cx, y + 24, 11, 0, Math.PI * 2);
  ctx.fill();

  // The lantern basket, held high: the catch zone.
  ctx.strokeStyle = '#c98f2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 14, y + 6);
  ctx.lineTo(cx - 30, y - 16);
  ctx.moveTo(cx + 14, y + 6);
  ctx.lineTo(cx + 30, y - 16);
  ctx.stroke();
  ctx.fillStyle = COLORS.lanternGlass;
  ctx.beginPath();
  ctx.ellipse(cx, y - 14, 32, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.lanternFrame;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fffbe0';
  ctx.beginPath();
  ctx.ellipse(cx, y - 14, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFalling(ctx, world) {
  for (const ember of world.embers) {
    ctx.save();
    if (ember.kind === 'cinder') {
      const glow = ctx.createRadialGradient(ember.x, ember.y, 2, ember.x, ember.y, 30);
      glow.addColorStop(0, 'rgba(255, 77, 61, 0.55)');
      glow.addColorStop(1, 'rgba(255, 77, 61, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.cinder;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + ember.swayPhase;
        const r = i % 2 === 0 ? ember.radius + 6 : ember.radius - 3;
        const px = ember.x + Math.cos(angle) * r;
        const py = ember.y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COLORS.cinderRim;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const gold = ember.kind === 'gold';
      const outer = gold ? COLORS.gold : COLORS.ember;
      const core = gold ? COLORS.goldCore : COLORS.emberCore;
      const glow = ctx.createRadialGradient(ember.x, ember.y, 2, ember.x, ember.y, 34);
      glow.addColorStop(0, gold ? 'rgba(255, 217, 77, 0.85)' : 'rgba(255, 157, 46, 0.7)');
      glow.addColorStop(1, 'rgba(255, 157, 46, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = outer;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
      if (gold) {
        ctx.strokeStyle = '#fffbe0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ember.x - 22, ember.y);
        ctx.lineTo(ember.x + 22, ember.y);
        ctx.moveTo(ember.x, ember.y - 22);
        ctx.lineTo(ember.x, ember.y + 22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const left = 1 - p.ageMs / p.lifeMs;
    ctx.globalAlpha = Math.max(0, left);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * left + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPanel(ctx, lines) {
  const panelW = 640;
  const panelH = 110 + lines.length * 44;
  const x = (VIEW_WIDTH - panelW) / 2;
  const y = (VIEW_HEIGHT - panelH) / 2;
  ctx.save();
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, panelW, panelH, 16);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let cy = y + 62;
  for (const line of lines) {
    ctx.fillStyle = line.color;
    ctx.font = line.font;
    ctx.fillText(line.text, VIEW_WIDTH / 2, cy);
    cy += 44;
  }
  ctx.restore();
  return { x, y, w: panelW, h: panelH };
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shakeMs > 0) {
    const mag = 7 * (world.shakeMs / 320);
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  drawBackground(ctx, world);
  drawFalling(ctx, world);
  drawKeeper(ctx, world);
  drawParticles(ctx, world);

  if (world.flareFlashMs > 0) {
    const alpha = 0.35 * (world.flareFlashMs / 380);
    ctx.fillStyle = `rgba(255, 233, 168, ${alpha})`;
    ctx.beginPath();
    ctx.arc(world.keeperX + KEEPER_WIDTH / 2, KEEPER_Y + 20, FLARE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHud(ctx, world);

  if (world.phase === 'title') {
    drawPanel(ctx, [
      { text: 'EMBERFALL', color: COLORS.score, font: 'bold 64px Arial, sans-serif' },
      { text: 'Lantern Keeper', color: COLORS.calm, font: 'bold 26px Arial, sans-serif' },
      { text: 'Catch the embers  ·  Dodge the cinders', color: '#ffffff', font: 'bold 20px Arial, sans-serif' },
      { text: 'SPACE flares danger away  ·  Gold pays 50', color: 'rgba(255,255,255,0.8)', font: '18px Arial, sans-serif' },
      { text: 'Arrows / A D / mouse to move', color: 'rgba(255,255,255,0.8)', font: '18px Arial, sans-serif' },
      { text: 'Press ENTER or click to begin', color: COLORS.gold, font: 'bold 22px Arial, sans-serif' },
    ]);
  } else if (world.phase === 'waveclear') {
    drawPanel(ctx, [
      { text: world.bannerText, color: COLORS.score, font: 'bold 52px Arial, sans-serif' },
      { text: world.bannerSub, color: '#ffffff', font: 'bold 21px Arial, sans-serif' },
    ]);
  } else if (world.phase === 'gameover') {
    drawPanel(ctx, [
      { text: 'GAME OVER', color: COLORS.danger, font: 'bold 60px Arial, sans-serif' },
      { text: world.deathReason, color: '#ffffff', font: 'bold 22px Arial, sans-serif' },
      { text: `FINAL SCORE  ${world.finalScore.toLocaleString('en-US')}`, color: COLORS.score, font: 'bold 34px Arial, sans-serif' },
      { text: `Reached wave ${world.finalWave}`, color: COLORS.calm, font: 'bold 22px Arial, sans-serif' },
      { text: 'Press R or click to play again', color: COLORS.gold, font: 'bold 21px Arial, sans-serif' },
    ]);
  }

  if (world.hitFlashMs > 0) {
    ctx.fillStyle = `rgba(255, 60, 40, ${0.22 * (world.hitFlashMs / 420)})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
  ctx.restore();
}
