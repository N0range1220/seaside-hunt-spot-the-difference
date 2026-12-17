# Seaside Hunt — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/N0range1220/seaside-hunt-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/N0range1220/seaside-hunt-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game that runs fully offline in a desktop
browser. Two near-identical pictures sit side by side; click what changed
in either one. Green rings mark every find, and the counter at the top
always shows how many differences are still hiding.

Entry for the make.fun bounty **"Make the best spot the difference game"**
(`best-spot-the-difference-game-20261216-0400`).

## How to play

- **Mouse / touch:** click a difference in Picture A or Picture B.
- **Keyboard:** arrow keys move the crosshair (Shift = bigger steps),
  **Enter** or **Space** marks it, **H** uses a hint, **R** restarts the
  level, **1–3** switch levels.
- A correct click rings the difference on both pictures, adds 100 points
  and pops a "+100". Finds chained within 8 seconds build a **combo**:
  each extra link adds +25 (up to +100) and the pop shows "Combo ×N".
  A wrong click breaks the combo, flashes a red ✕, costs 25 points and
  **3 seconds** off the clock.
- Each level is a countdown. The time bar turns amber, then red and
  pulsing, as the clock runs low. Finishing early pays a time bonus of
  5 points per second left; stars reward a clean run.
- You get **3 hints per level**; a hint pulses a dashed ring around one
  difference that is still unfound.
- Sound effects are generated with WebAudio (no audio files); the
  **Sound** button mutes them.

## Levels

| Level | Scene | Differences | Time |
|-------|-------|-------------|------|
| 1 | Lantern Night Market | 8 | 2:40 |
| 2 | Seaside Morning | 10 | 3:00 |
| 3 | Sunset Harbor | 12 | 3:30 |

Each scene is painted in layers — gradient skies with sun/moon glow,
silhouetted rooftops and headlands, midground strings of bunting and
lanterns or boats and a lighthouse, and foreground stalls or beach props
with soft shadows. Differences mix missing items, extra items, color
swaps, shape changes (a full moon turns crescent; the setting sun
shrinks and starts sparkling on the water) and count changes
(two string lights go dark), hidden among identical decoys — spare
clouds, shells, waves, jars and starfields — so a quick glance is never
enough. Difference circles never overlap, so every click is unambiguous.

## Screenshots

`screenshots/` holds four real renders of the game in a browser:

1. `01-cover.jpg` — Level 1, the lantern night market mid-hunt: the moon,
   the hero lantern and the stall awning ringed, five still to find,
   counter and clock in frame.
2. `02-seaside.jpg` — Level 2 with a hint ring showing around the extra
   bird.
3. `03-sunset.jpg` — Level 3 under time pressure: lighthouse beam, sun
   reflection on the water, five found, seven to go.
4. `04-clear.jpg` — the Level Clear screen with stars and score.

## Repository layout

```
main.ts                  entry program: copies game/ + screenshots/ to the
                         output dir and writes dossier.json (Node 22)
vendor/makefun-game.ts   the kit's dossier library, unchanged
game/
  index.html             page structure and boot script
  style.css              layout, HUD, overlays, time bar
  js/levels.js           level data, difference circles, hit testing
  js/scene.js            all scene painting and marker drawing
  js/audio.js            WebAudio sound effects
  js/game.js             game state, input, timer, scoring, HUD
screenshots/             four screenshots of the game
LICENSE                  MIT
```

## Run it locally

The game is static files with no build step and no network requests.
Serve `game/` with any static server and open it in a desktop browser:

```
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

To hand the entry in locally (writes `out/game`, `out/screenshots` and
`out/dossier.json`):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Staged screenshot states are built in for reproducible captures:
`?shot=cover`, `?shot=seaside`, `?shot=sunset`, `?shot=win`, `?shot=start`.
