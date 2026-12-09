(() => {
  "use strict";

  // Game configuration
  const GAME_CONFIG = Object.freeze({
    canvasSelector: "#landscape",
    reducedMotionQuery: "(prefers-reduced-motion: reduce)",
    maxPixelRatio: 2,
    maxFrameDelta: 50,
  });

  // Game state
  const GAME_STATE = Object.freeze({
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
  });

  // Shared UI and runtime state
  const canvas = document.querySelector(GAME_CONFIG.canvasSelector);
  const context = canvas.getContext("2d");
  const welcomeCard = document.querySelector("#welcome-card");
  const gameMessage = document.querySelector("#game-message");
  const messageKicker = document.querySelector("#message-kicker");
  const messageTitle = document.querySelector("#message-title");
  const messageCopy = document.querySelector("#message-copy");
  const controlsHint = document.querySelector("#controls-hint");
  const menuButton = document.querySelector("#menu-button");
  const reducedMotion = window.matchMedia(GAME_CONFIG.reducedMotionQuery);
  const pressedKeys = new Set();

  let gameState = GAME_STATE.MENU;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastFrameTime = 0;
  let elapsedTime = 0;

  // Level and world scenery data
  const clouds = [
    { x: 0.13, y: 0.2, size: 0.92, speed: 0.012 },
    { x: 0.52, y: 0.12, size: 0.68, speed: 0.008 },
    { x: 0.83, y: 0.25, size: 0.8, speed: 0.01 },
  ];

  // Rendering and canvas sizing
  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.maxPixelRatio);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawLandscape(elapsedTime);
  }

  function drawCloud(x, y, scale) {
    context.beginPath();
    context.ellipse(x, y, 34 * scale, 13 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x - 20 * scale, y + 2 * scale, 19 * scale, 10 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x + 18 * scale, y + 1 * scale, 23 * scale, 12 * scale, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawMountain(points, color) {
    context.beginPath();
    context.moveTo(points[0][0] * width, height);
    points.forEach(([x, y]) => context.lineTo(x * width, y * height));
    context.lineTo(width, height);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }

  function drawPineTree(x, ground, scale, color) {
    const trunkWidth = 6 * scale;
    const trunkHeight = 28 * scale;
    context.fillStyle = "#795c3f";
    context.fillRect(x - trunkWidth / 2, ground - trunkHeight, trunkWidth, trunkHeight);
    context.fillStyle = color;

    for (let layer = 0; layer < 3; layer += 1) {
      const top = ground - trunkHeight - (layer + 1) * 17 * scale;
      const spread = (22 - layer * 3) * scale;
      context.beginPath();
      context.moveTo(x, top - 8 * scale);
      context.lineTo(x - spread, top + 16 * scale);
      context.lineTo(x + spread, top + 16 * scale);
      context.closePath();
      context.fill();
    }
  }

  function drawBroadTree(x, ground, scale, sway) {
    context.save();
    context.translate(x, ground);
    context.rotate(sway);
    context.fillStyle = "#795c3f";
    context.fillRect(-6 * scale, -53 * scale, 12 * scale, 53 * scale);

    [
      [-17, -58, 24, "#4f8653"],
      [12, -68, 23, "#61945a"],
      [-2, -88, 24, "#73a260"],
      [19, -47, 19, "#80aa64"],
    ].forEach(([dx, dy, radius, color]) => {
      context.beginPath();
      context.arc(dx * scale, dy * scale, radius * scale, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    });
    context.restore();
  }

  function drawFlower(x, y, size, phase) {
    const bob = Math.sin(elapsedTime * 2 + phase) * 2;
    context.strokeStyle = "#58824a";
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(x, y + 3);
    context.lineTo(x, y + size * 2.7);
    context.stroke();
    context.fillStyle = "#f6df91";
    context.beginPath();
    context.arc(x, y + bob, size, 0, Math.PI * 2);
    context.arc(x - size, y + bob, size * 0.7, 0, Math.PI * 2);
    context.arc(x + size, y + bob, size * 0.7, 0, Math.PI * 2);
    context.arc(x, y - size + bob, size * 0.7, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x, y + bob, size * 0.38, 0, Math.PI * 2);
    context.fillStyle = "#e6a94f";
    context.fill();
  }

  function drawLandscape(time) {
    if (!context || width === 0 || height === 0) return;

    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#b8dfe8");
    sky.addColorStop(0.53, "#e5efd9");
    sky.addColorStop(1, "#c7dda5");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    const sunX = width * 0.78;
    const sunY = height * 0.24;
    const sunGlow = context.createRadialGradient(sunX, sunY, 8, sunX, sunY, Math.min(width, height) * 0.2);
    sunGlow.addColorStop(0, "rgb(255 239 174 / 58%)");
    sunGlow.addColorStop(1, "rgb(255 239 174 / 0%)");
    context.fillStyle = sunGlow;
    context.fillRect(0, 0, width, height);
    context.beginPath();
    context.arc(sunX, sunY, Math.min(width, height) * 0.04, 0, Math.PI * 2);
    context.fillStyle = "rgb(255 239 181 / 79%)";
    context.fill();

    context.fillStyle = "rgb(255 255 245 / 48%)";
    clouds.forEach((cloud) => {
      const drift = ((cloud.x * width + time * cloud.speed) % (width + 130)) - 55;
      drawCloud(drift, cloud.y * height, cloud.size);
    });

    drawMountain(
      [[0, 0.56], [0.1, 0.39], [0.2, 0.51], [0.34, 0.32], [0.47, 0.53], [0.61, 0.37], [0.78, 0.53], [0.91, 0.35], [1, 0.49]],
      "#a6c7b1",
    );
    drawMountain(
      [[0, 0.62], [0.13, 0.48], [0.27, 0.59], [0.43, 0.43], [0.58, 0.58], [0.75, 0.45], [0.88, 0.58], [1, 0.47]],
      "#83b28a",
    );

    context.beginPath();
    context.moveTo(0, height * 0.64);
    context.bezierCurveTo(width * 0.26, height * 0.53, width * 0.43, height * 0.74, width * 0.7, height * 0.62);
    context.bezierCurveTo(width * 0.84, height * 0.55, width * 0.93, height * 0.59, width, height * 0.55);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    const farMeadow = context.createLinearGradient(0, height * 0.58, 0, height);
    farMeadow.addColorStop(0, "#83b36e");
    farMeadow.addColorStop(1, "#9ec875");
    context.fillStyle = farMeadow;
    context.fill();

    const treeScale = Math.max(0.64, Math.min(1.05, width / 1000));
    [
      [0.07, 0.69, 0.78, "#477a50"],
      [0.18, 0.65, 0.58, "#548456"],
      [0.76, 0.66, 0.65, "#477a50"],
      [0.91, 0.63, 0.84, "#548456"],
      [0.98, 0.69, 0.58, "#477a50"],
    ].forEach(([x, y, scale, color]) => {
      drawPineTree(x * width, y * height, treeScale * scale, color);
    });

    context.beginPath();
    context.moveTo(0, height * 0.79);
    context.bezierCurveTo(width * 0.19, height * 0.71, width * 0.31, height * 0.82, width * 0.52, height * 0.76);
    context.bezierCurveTo(width * 0.74, height * 0.7, width * 0.85, height * 0.83, width, height * 0.72);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    const nearMeadow = context.createLinearGradient(0, height * 0.72, 0, height);
    nearMeadow.addColorStop(0, "#8fbc63");
    nearMeadow.addColorStop(1, "#a9cf72");
    context.fillStyle = nearMeadow;
    context.fill();

    drawBroadTree(width * 0.85, height * 0.77, treeScale * 0.9, Math.sin(time * 1.1) * 0.025);
    drawBroadTree(width * 0.96, height * 0.74, treeScale * 0.69, Math.sin(time * 1.1 + 1) * 0.03);
    drawBroadTree(width * 0.04, height * 0.78, treeScale * 0.72, Math.sin(time * 1.1 + 2) * 0.02);

    [
      [0.07, 0.87, 4, 0.5],
      [0.16, 0.94, 3, 1.2],
      [0.31, 0.86, 3.5, 2],
      [0.58, 0.93, 4, 0.9],
      [0.71, 0.84, 3, 2.8],
      [0.91, 0.91, 3.5, 1.6],
    ].forEach(([x, y, size, phase]) => {
      drawFlower(x * width, y * height, size * treeScale, phase);
    });
  }

  function updateGameState(nextState) {
    gameState = nextState;
    welcomeCard.hidden = nextState !== GAME_STATE.MENU;
    gameMessage.hidden = nextState === GAME_STATE.MENU;
    menuButton.hidden = nextState !== GAME_STATE.GAME_OVER && nextState !== GAME_STATE.LEVEL_COMPLETE;

    const messages = {
      [GAME_STATE.PLAYING]: {
        kicker: "ADVENTURE INITIALIZED",
        title: "A world to grow into.",
        copy: "Your nature adventure is ready. The journey continues in the next development phase.",
        hint: "PRESS P OR ESC TO PAUSE",
      },
      [GAME_STATE.PAUSED]: {
        kicker: "TAKE YOUR TIME",
        title: "Journey paused.",
        copy: "Press P or Escape whenever you are ready to continue.",
        hint: "PRESS P OR ESC TO RESUME",
      },
      [GAME_STATE.GAME_OVER]: {
        kicker: "EVERY ENDING IS A BEGINNING",
        title: "The trail goes on.",
        copy: "Return to the welcome screen to begin again.",
        hint: "ADVENTURE COMPLETE",
      },
      [GAME_STATE.LEVEL_COMPLETE]: {
        kicker: "A NEW BEGINNING",
        title: "This patch is blooming.",
        copy: "Return to the welcome screen whenever you are ready.",
        hint: "ADVENTURE COMPLETE",
      },
    };

    const message = messages[nextState];
    if (message) {
      messageKicker.textContent = message.kicker;
      messageTitle.textContent = message.title;
      messageCopy.textContent = message.copy;
      controlsHint.textContent = message.hint;
    } else {
      controlsHint.textContent = "A CALM LITTLE WORLD TO EXPLORE";
    }
  }

  function frame(timestamp) {
    if (lastFrameTime !== 0 && !reducedMotion.matches) {
      elapsedTime += Math.min(timestamp - lastFrameTime, GAME_CONFIG.maxFrameDelta) / 1000;
    }
    lastFrameTime = timestamp;
    drawLandscape(elapsedTime);
    window.requestAnimationFrame(frame);
  }

  // Input
  function bindInput() {
    document.querySelector("#start-button").addEventListener("click", () => {
      updateGameState(GAME_STATE.PLAYING);
    });

    menuButton.addEventListener("click", () => {
      updateGameState(GAME_STATE.MENU);
    });

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      pressedKeys.add(key);

      if (key === "escape" || key === "p") {
        if (gameState === GAME_STATE.PLAYING) {
          updateGameState(GAME_STATE.PAUSED);
        } else if (gameState === GAME_STATE.PAUSED) {
          updateGameState(GAME_STATE.PLAYING);
        }
      }

      if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
        event.preventDefault();
      }
    });

    window.addEventListener("keyup", (event) => {
      pressedKeys.delete(event.key.toLowerCase());
    });

    window.addEventListener("blur", () => pressedKeys.clear());
    window.addEventListener("resize", resizeCanvas);
  }

  // Initialization
  bindInput();
  resizeCanvas();
  updateGameState(GAME_STATE.MENU);
  window.requestAnimationFrame(frame);
})();
