# Seed Journey

Seed Journey is a colorful 2D nature adventure made with HTML5, CSS, and the Canvas API. The project is planned as five levels across twenty development phases. Phase 4 adds responsive player movement, jumping, gravity, and ground landing to the camera-based landscape.

## Run locally

Open `index.html` in a modern browser. No build step or external JavaScript dependencies are required.

## Controls

- **Start Game button:** Start the adventure.
- **P** or **Escape:** Pause and resume after starting.
- **Left / Right Arrow** or **A / D:** Move.
- **Space:** Jump.
- **Touch controls:** Use the on-screen arrows and jump button on narrow screens.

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

The scenery and player are drawn in Canvas and animated with `requestAnimationFrame`. The fixed-height world uses world-space hills, ground, trees, and fertile planting patches; the camera and player remain within the world bounds as the viewport changes. Movement uses frame-time-based acceleration and gravity. Seed collection, playable levels, and platform collision are planned for later phases.
