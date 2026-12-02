# Mexican Adventure

A side-scrolling 2D platformer in the Mario style with a Mexican theme and three original animal heroes, each wearing a sombrero.

## Project Overview
- **Name**: Mexican Adventure
- **Goal**: A playable platformer built with a canvas game engine on Cloudflare Pages / Hono
- **Features**:
  - 3 selectable original heroes, each with a unique ability and a sombrero
    - Lupita the Axolotl: double jump
    - Pancho the Armadillo: super jump
    - Quetzi the Quetzal: glide (hold jump while falling)
  - 3 levels: Golden Desert, Red Canyon, Sun Pyramid
  - Stomp scorpions, coin blocks (`?`), and Sun blocks (`★`) that grant 8 seconds of invincibility
  - Clay pots as pipes, cacti, papel picado bunting, a tricolor goal flag
  - Pits, coins with 1UP every 20 coins
  - Lives, score, level-clear and game-over screens
  - Keyboard, click/tap hero select, and on-screen touch controls
  - Synth sound effects via Web Audio (no asset files)

## URLs
- **Local dev**: http://localhost:3000/
- **GitHub**: https://github.com/alexaamoure/Mario-inspired-game

## Entry Points
- `GET /` - Game page (Hono JSX renderer)
- `GET /static/game.js` - Game engine: levels, physics, enemies, rendering, input
- `GET /static/style.css` - Page styling

No API endpoints yet.

## Controls
| Action | Keyboard | Touch |
|---|---|---|
| Move | Arrow keys / A, D | ◀ ▶ buttons |
| Jump (hold for higher) | Arrow Up / W / Space | JUMP! button |
| Select hero | Click a card or press 1 / 2 / 3 | Tap a card |
| Start / continue | Enter or Space | Tap the selected card |

## Data Architecture
- **Data Models**: Levels are defined as rectangle operations on a tile grid (`LEVELS` in `game.js`). Character stats are in `CHARACTERS`.
- **Storage Services**: None. Progress is kept in memory for the current session only.
- **Data Flow**: Title screen selects a hero, then `loadLevel()` builds the tile grid and entities, then a fixed 60 Hz update loop runs physics and collisions while rendering happens every animation frame.

## User Guide
1. Pick a hero on the title screen and press Enter or Space.
2. Run right and jump over or onto enemies. Land on a scorpion to stomp it.
3. Hit `?` blocks from below for coins and `★` blocks for the Sun power.
4. Avoid pits and touching enemies from the side. You have 3 lives.
5. Reach the flag at the end of each level to advance.

## Features Not Yet Implemented
- Sound on/off toggle and mute button
- Save progress between sessions
- Power-ups beyond the Sun
- Boss fights and secret areas
- Gamepad support

## Recommended Next Steps
1. Playtest each level and tune enemy spacing and jump gaps.
2. Add a high-score table in Cloudflare D1.
3. Add more levels and enemy types.
4. Add mobile layout polish and a fullscreen toggle.

## Deployment
- **Platform**: Cloudflare Pages (Hono + Vite build)
- **Status**: Local dev running on port 3000; GitHub repo updated
- **Tech Stack**: Hono, TypeScript/JSX, Vite, Canvas 2D, vanilla JavaScript
- **Last Updated**: 2026-12-02
