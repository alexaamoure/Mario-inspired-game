# Mexican Adventure

A side-scrolling 2D platformer in the Mario style with a Mexican theme and three original animal heroes, each wearing a sombrero.

## Project Overview
- **Name**: Mexican Adventure
- **Goal**: A playable platformer built with a canvas game engine on Cloudflare Pages / Hono
- **Features**:
  - 3 selectable original heroes, each wearing a sombrero, each with a unique ability
    - **Fizz the Fox**: double jump; POWER = vanish (opacity lowered to 0.35, still visible, immune to enemy damage for 5 s, 30 s cooldown)
    - **Rex the Dino** (has a mustache): super jump; FIRE (left click) = chomp, eats nearby scorpions
    - **Pip the Penguin**: glide (hold jump while falling); FIRE (left click) = short-range icicle that freezes an enemy in an ice cube (20 s cooldown). Pip can pick up the frozen cube and throw it at other enemies with FIRE
  - 3 levels: Golden Desert, Red Canyon, Sun Pyramid
  - Stomp scorpions, coin blocks (`?`), and Sun blocks (`★`) that grant 8 seconds of invincibility
  - Clay pots as pipes, cacti, papel picado bunting, a tricolor goal flag
  - Pits, coins with 1UP every 20 coins
  - Lives, score, level-clear and game-over screens
  - Keyboard, mouse, click/tap hero select, and on-screen touch controls (including FIRE and POWER)
  - **Menu and level select**: a LEVELS button on the title screen and a MENU button during play. Choose Level 1, 2 or 3 directly, restart the current level, resume, or go back to hero select
  - Synth sound effects via Web Audio (no asset files)

## URLs
- **Local dev**: http://localhost:3000/
- **GitHub**: https://github.com/alexaamoure/Mario-inspired-game

## Entry Points
- `GET /` - Game page (Hono JSX renderer)
- `GET /static/game.js` - Game engine: levels, physics, enemies, abilities, rendering, input
- `GET /static/style.css` - Page styling

No API endpoints yet.

## Controls
| Action | Keyboard | Mouse | Touch |
|---|---|---|---|
| Move | Arrow keys / A, D | - | ◀ ▶ buttons |
| Jump (hold for higher) | Arrow Up / W / Space | - | JUMP! button |
| Main action (Rex chomp, Pip icicle / throw) | F or J | Left click | FIRE button |
| Power (Fizz vanish) | E or Shift | Right click | POWER button |
| Select hero | Click a card or press 1 / 2 / 3 | Click a card | Tap a card |
| Start / continue | Enter or Space | - | Tap the selected card |
| Open menu / level select | M or Escape | Click the LEVELS or MENU button | MENU button |
| Move in menu | Up / Down or W / S | Click an item | Tap an item |

## Data Architecture
- **Data Models**: Levels are defined as rectangle operations on a tile grid (`LEVELS` in `game.js`). Character stats are in `CHARACTERS`. Ability timers live on the player (`invisTimer`, `invisCD`, `eatCD`, `iceCD`, `holding`); frozen enemies carry `frozen`, `thaw`, `gone`; icicles and thrown cubes live in `icicles` and `cubes`.
- **Storage Services**: None. Progress is kept in memory for the current session only.
- **Data Flow**: Title screen selects a hero, then `loadLevel()` builds the tile grid and entities, then a fixed 60 Hz update loop runs physics, collisions, and ability timers while rendering happens every animation frame.

## User Guide
1. Pick a hero on the title screen and press Enter or Space.
2. Run right and jump over or onto enemies. Land on a scorpion to stomp it.
3. Use FIRE to chomp (Rex) or shoot an icicle (Pip). Pick up a frozen enemy as Pip and FIRE again to throw it.
4. Use POWER to make Fizz vanish for 5 seconds. Fizz is still visible but cannot be hurt by enemies.
5. Press M or Escape (or click MENU) to open the pause menu and jump to any level.
6. Hit `?` blocks from below for coins and `★` blocks for the Sun power.
7. Avoid pits and touching enemies from the side. You have 3 lives.
8. Reach the flag at the end of each level to advance.

## Features Not Yet Implemented
- Sound on/off toggle and mute button
- Save progress between sessions
- Visual verification of the newest sprites (sombreros, Rex's mustache) in a real browser
- Boss fights and secret areas
- Gamepad support

## Recommended Next Steps
1. Playtest each level and tune enemy spacing, jump gaps, and ability timings.
2. Verify the sombreros and mustache render cleanly in a browser and adjust offsets if needed.
3. Add a high-score table in Cloudflare D1.
4. Add more levels and enemy types.
5. Add mobile layout polish and a fullscreen toggle.

## Deployment
- **Platform**: Cloudflare Pages (Hono + Vite build)
- **Status**: Local dev running on port 3000 under PM2; GitHub repo updated. Not deployed to Cloudflare yet.
- **Tech Stack**: Hono, TypeScript/JSX, Vite, Canvas 2D, vanilla JavaScript
- **Last Updated**: 2026-12-04
