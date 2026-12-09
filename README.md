# Seed Journey

Seed Journey is a colorful 2D nature adventure made with HTML5, CSS, and the Canvas API. The project is planned as five levels across twenty development phases. Phase 3 builds on the organized title screen with a responsive, camera-based landscape.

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

The scenery is drawn in Canvas and animated with `requestAnimationFrame`. Its fixed-height world uses world-space hills, ground, trees, and fertile planting patches; the camera scales to the canvas height and stays within the world bounds when the viewport changes. Configuration, input, rendering, and game-state logic remain separate. Player behavior, seeds, playable levels, physics, and collision are reserved for later phases.
