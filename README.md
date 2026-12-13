# ♱ Tidebound Reliquary

![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Static game](https://img.shields.io/badge/static-no_build_step-teal)
![Offline](https://img.shields.io/badge/offline-zero_network_requests-green)

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mardanyxyz/tidebound-reliquary/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Mardanyxyz/tidebound-reliquary/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about diving a bathysphere chapel down an ocean
trench to ring a sunken bell. Built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

## The twist: Pressure

Pressure rises every turn. It powers your strongest cards (Crush Depth deals
Pressure × 2; Rivet Punch hits harder at 6+), but at 10+ the hull groans for
damage each turn — so every fight is a vent-or-burst decision, not just an
energy spend.

## What's inside

- 20 original cards (attacks, skills, powers) with Leak, Block, Steam,
  ballast-sinking and echo synergies
- 8 hand-drawn SVG trench foes with telegraphed intents, elites, and the
  Bell Leviathan boss
- A 12-room branching descent chart: fights, elites, air pockets, a salvage
  market, strange signals, and the boss at 2,580 m
- Relics, gold, card rewards, deck thinning, win/lose screens, restart
- Deterministic seed via `?seed=`; screenshot staging via `?shot=`

## Play

Serve the `game/` folder with any static server and open `index.html`
(desktop Chrome, keyboard + mouse). No build step, no network requests,
no external assets — all art is hand-authored SVG/CSS in this repo.

## Layout

- `game/index.html`, `game/style.css` — shell and styling
- `game/src/main.js` — engine (map, combat, rewards, rendering)
- `game/src/cards.js` — card pool and relics
- `game/src/enemies.js` — trench fauna and intent patterns
- `game/src/art.js` — hand-drawn SVG creatures and backdrop
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (dossier)
- `screenshots/` — 1280×480 renders of the game itself

MIT licensed.
