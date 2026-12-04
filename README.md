# STARFALL SURVEY

[![Competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/candaraz/starfall-survey-v2/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/candaraz/starfall-survey-v2/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

An original space exploration game that plays offline in a desktop browser from its own files. Pilot a survey ship across a seeded star system of seven planets — EMBERIS, FROSTVEIL, AZURE DEEP, DUNESPAN, PRISMERE, VERDANTA and GALEHOLD — on limited fuel. Fly with thrust and drift, hold position inside scan range to survey each world, and log what you find, stamped with the mission clock: Ice Geysers, a Living Reef, Ancient Ruins, a Buried Ark, Singing Crystals, a Storm Cellar fuel cache and a Signal Beacon. Every discovery pays data; the route you choose decides whether the fuel lasts to the last planet.

## Play

Open `game/index.html` from any static file server in desktop Chrome. No network requests, no build step.

- **A / D or Left / Right** — rotate
- **W or Up** — thrust (burns fuel)
- **S or Down** — brake
- **E (hold)** — scan a planet inside range
- **R** — restart from the end screen

## Layout

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
- `game/` — the playable game (static files): `index.html`, `style.css`, and `src/` modules — `starSystem.js` (the seeded system), `shipFlight.js` (thrust and drift), `scanning.js` (scan range and the single live scan progress), `mission.js` (fuel, clock and mission state), `discoveries.js` (the survey log, stamped with mission time), `renderWorld.js` (the star map), `hud.js` (resource HUD, survey log, minimap, planet data panel), `input.js`, `main.js`
- `screenshots/` — four real renders of the game: cover (under way to DUNESPAN, three finds logged), a scan at 47% on PRISMERE, the Ancient Ruins discovery on EMBERIS, and the completed mission at 7/7

## License

MIT
