# Seed Journey

Seed Journey is a nature-themed 2D platform adventure built with HTML5 Canvas, CSS, and vanilla JavaScript. Travel across five regions, collect seeds, plant them in fertile patches, and help each landscape bloom.

## Run locally

Open `index.html` in a modern browser. No build step, server, or external dependencies are required.

## Features

- Five selectable levels, from the beginner-friendly Seed Awakening to Nature's Final Journey.
- Responsive keyboard and touch movement, jumping with coyote time and jump buffering, gravity, one-way bridge platforms, and solid ground/rock collisions.
- Collectible and droppable seeds, fertile planting patches with proximity cues, checkpoints, lives, score tracking, and level objectives.
- Wind forces and visual effects, moving platforms, shifting platforms, and timed challenges.
- Pause, resume, restart, level-complete, game-over, and victory screens.
- Responsive HUD with score, timer, and mobile pause button, animated landscape and player, collection/planting effects, and synthesized music and sound effects with mute and volume controls.

## Controls

- **Left / Right Arrow** or **A / D:** Move.
- **Space / Up Arrow / W:** Jump.
- **E:** Plant a carried seed while standing beside a fertile patch.
- **Q:** Drop a carried seed onto solid ground along the trail.
- **P**, **Escape**, or **PAUSE** button: Pause or resume.
- **Touch screens:** Use the on-screen direction, plant, and jump buttons.
- **Audio controls:** Toggle sound or adjust volume from the top bar.

## Project structure

```text
seed-journey/
├── assets/
│   ├── audio/
│   └── images/
├── game.js
├── index.html
├── README.md
└── style.css
```

The scenery, characters, collectibles, and effects are drawn on Canvas and animated with `requestAnimationFrame`. Audio is synthesized with the Web Audio API, so the game does not need external media files. The world camera adapts to the viewport while keeping the player within the level boundaries.

## Development Phases

Seed Journey was initially built across 5 baseline commits (`ac14d82` through `5b9ac17`) and is organized into the following 20 logical development phases for structured refinement, testing, and documentation:

| Phase | Title | Focus Area |
| --- | --- | --- |
| 1 | Project Initialization and Environment Setup | Repository, `.gitignore`, `assets/`, HTML/CSS/JS entry points |
| 2 | Game Concept and Nature Theme Design | Nature G0484 seed-planting concept, color palettes, atmosphere |
| 3 | HTML5 Canvas Game Architecture | Config, state machine, game loop, world camera, module layout |
| 4 | Player Movement System | Acceleration, jumping, coyote time, jump buffer, animations |
| 5 | Seed Carrying Mechanics | Seed collection, backpack indicator, carried count tracking |
| 6 | Seed Pickup and Drop System | Pickup hitbox, planting & dropping interactions, visual cues |
| 7 | Wind Physics Implementation | Directional gusts, airborne drift, wind streaks, reversal alerts |
| 8 | Terrain and Ground Collision | Sloped ground snapping, gaps, solid rocks, moving platforms |
| 9 | Fertile Location Detection | Proximity detection, patch highlights, checkpoint activation |
| 10 | Level 1 – Basic Gameplay | *Seed Awakening* onboarding flow and goal clarity |
| 11 | Level 2 – Moving Terrain and Timer | *Windy Meadows* platform routing and elevated collectibles |
| 12 | Level 3 – Advanced Obstacles | *Rocky Forest* boulders, ravines, and forest bridges |
| 13 | Level 4 – Wind and Environmental Challenges | *Shifting Valley* vertical terrain shifts and countdown pressure |
| 14 | Level 5 – Final Challenge and Victory | *Nature's Final Journey* combined hazards and bloom finale |
| 15 | Collision Detection and Physics Improvements | Platform-push edge cases and gap ledge stability |
| 16 | Score and Timer HUD | Score calculation, HUD readouts, countdown display |
| 17 | Sound Effects and Audio Controls | Web Audio synth effects, mute toggle, volume control |
| 18 | Pause, Restart and Game Over Systems | Pause/resume flow, mobile pause access, restart & retry states |
| 19 | UI Design and Responsive Optimization | Glassmorphic overlays, touch controls, mobile layout tuning |
| 20 | Final Testing, Bug Fixing and Documentation | Cross-level validation, console checks, final README polish |

## Play tips

Collect a seed before trying to plant it. Stand near a fertile patch until the **E · PLANT** cue appears and press **E** (or tap **PLANT**). Plant the required number of seeds, then reach the **BLOOM** marker to complete the level. Planted patches become checkpoints. Use moving and shifting platforms to cross gaps, and watch the HUD for wind, shifting terrain, and countdown warnings.

## Validation

Verified locally in headless Chrome across desktop (`1280x800`) and mobile (`375x667` touch) viewports with zero console errors or uncaught exceptions:

- All 5 levels (`Seed Awakening`, `Windy Meadows`, `Rocky Forest`, `Shifting Valley`, and `Nature's Final Journey`) playable through completion and victory.
- Movement, jumping, seed pickup, trail seed dropping (`Q`), fertile patch planting (`E`), rock collision, one-way platform landing, wind physics, score, and countdown timers verified.
- Pause, resume, restart, game-over, level-complete, victory, audio controls, and responsive mobile touch layout verified.
