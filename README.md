# Seed Journey

Seed Journey is a nature-themed 2D platform adventure built with HTML5 Canvas, CSS, and vanilla JavaScript. Travel across five regions, collect seeds, plant them in fertile patches, and help each landscape bloom.

## Run locally

Open `index.html` in a modern browser. No build step, server, or external dependencies are required.

## Features

- Five selectable levels, from the beginner-friendly Seed Awakening to Nature's Final Journey.
- Responsive keyboard and touch movement, jumping, gravity, and solid ground/platform/rock collisions.
- Collectible seeds, planting patches, checkpoints, lives, and level objectives.
- Wind forces and visual effects, moving platforms, shifting platforms, and timed challenges.
- Pause, resume, restart, level-complete, game-over, and victory screens.
- Responsive HUD, animated landscape and player, collection/planting effects, and synthesized music and sound effects with mute and volume controls.

## Controls

- **Left / Right Arrow** or **A / D:** Move.
- **Space:** Jump.
- **E:** Plant a carried seed while standing beside a fertile patch.
- **P** or **Escape:** Pause or resume.
- **Touch screens:** Use the on-screen direction, plant, and jump buttons.
- **Audio controls:** Toggle sound or adjust volume from the top bar.

## Project structure

```text
seed-journey/
├── game.js
├── index.html
├── README.md
└── style.css
```

The scenery, characters, collectibles, and effects are drawn on Canvas and animated with `requestAnimationFrame`. Audio is synthesized with the Web Audio API, so the game does not need external media files. The world camera adapts to the viewport while keeping the player within the level boundaries.

## Play tips

Collect a seed before trying to plant it. Stand near a fertile patch and press **E** (or tap **PLANT**). Plant the required number of seeds, then reach the **BLOOM** marker to complete the level. Planted patches become checkpoints. Use moving platforms to cross gaps, and watch the HUD for wind, shifting terrain, and countdown warnings.
