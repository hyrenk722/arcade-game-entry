# Emberfall — Lantern Keeper

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/hyrenk722/arcade-game-entry/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/hyrenk722/arcade-game-entry/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game for the [make.fun bounty "Make the best arcade game"](https://make.fun/bounty/best-arcade-game-20261201-2000). It runs offline in a desktop browser from static files — no network, no build step.

## The game

You are the lantern keeper of a night town. Embers rain from the sky; catch them in your lantern basket. Cinders fall with them — one touch costs a lantern. Three lanterns, then the night ends.

- **Catch embers** for 10 points each. Consecutive catches build a combo up to ×5.
- **Gold embers** zigzag fast and pay 50 — worth the risk.
- **A missed ember** only breaks your combo; it never costs a life.
- **Flare (Space or click)** burns every cinder near you into 5 points each — but it spends your whole combo and needs 4 seconds to recharge. Spend it to save a life, or hold it to keep the multiplier.
- **Waves:** catch the wave's ember quota to clear it for a bonus (100 × wave). Each wave falls faster, with more cinders.

## How to play

- **Move:** Arrow keys / A D, or move the mouse (hold to follow the pointer).
- **Flare:** Space or click.
- **Start / restart:** Enter or R, or click. Restart is instant.
- **Mute:** M.

Score sits at the top, the wave number at the top left, your lantern lives at the top right, and the game-over screen shows your final score and the wave you reached.

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server -d game 8080
```

Deterministic screenshot modes (seeded, frozen frames): `?shot=start|play|wave|end&seed=1`.

## Layout

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/index.html` — the page; `game/src/` holds one job per file: `config.js` (tuning), `random.js` (seeded random), `input.js` (keyboard + mouse), `audio.js` (synthesized sounds), `world.js` (rules, scoring, waves), `render.js` (all drawing + HUD), `shots.js` (frozen screenshot states), `main.js` (frame loop).
- `screenshots/` — real renders of this game's own code.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
