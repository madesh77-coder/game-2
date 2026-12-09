# Seed Journey

Seed Journey is a colorful 2D nature adventure made with HTML5, CSS, and the Canvas API. The project is planned as five levels across twenty development phases. Phase 2 organizes the existing responsive title screen and animation loop into clear configuration, input, rendering, and game-state sections.

## Run locally

Open `index.html` in a modern browser. No build step or external JavaScript dependencies are required.

## Controls

- **Start Game button:** Start the adventure.
- **P** or **Escape:** Pause and resume after starting.
- **Arrow keys** and **WASD:** Reserved for future movement controls.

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

The scenery is drawn in Canvas and animated with `requestAnimationFrame`. The JavaScript keeps configuration, input, rendering, and game-state logic separate. Player behavior, seeds, playable levels, physics, and collision are reserved for later phases; this phase does not add unfinished gameplay systems.
