# Seed Journey

Seed Journey is a colorful 2D nature adventure made with HTML5, CSS, and the Canvas API. The project is planned as five levels across twenty development phases. This initial phase sets up the responsive animated title screen and the foundation for future gameplay.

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

The scenery is drawn in Canvas and animated with `requestAnimationFrame`. The JavaScript defines menu, playing, paused, game-over, and level-complete states without creating levels or adding gameplay before those phases are developed.
