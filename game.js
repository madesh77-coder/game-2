(() => {
  "use strict";

  // Game configuration
  const GAME_CONFIG = Object.freeze({
    canvasSelector: "#landscape",
    reducedMotionQuery: "(prefers-reduced-motion: reduce)",
    maxPixelRatio: 2,
    maxFrameDelta: 50,
  });

  const WORLD_CONFIG = Object.freeze({
    height: 720,
    minimumWidth: 3200,
    groundY: 514,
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
  const camera = {
    x: 0,
    zoom: 1,
    viewportWidth: 0,
    worldWidth: WORLD_CONFIG.minimumWidth,
  };

  // Level and world scenery data
  const clouds = [
    { x: 0.12, y: 130, size: 1.1, speed: 7 },
    { x: 0.49, y: 92, size: 0.78, speed: 4.5 },
    { x: 0.82, y: 175, size: 0.92, speed: 5.5 },
  ];

  // Rendering and canvas sizing
  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.maxPixelRatio);
    width = bounds.width;
    height = bounds.height;
    camera.zoom = height / WORLD_CONFIG.height;
    camera.viewportWidth = width / camera.zoom;
    camera.worldWidth = Math.max(WORLD_CONFIG.minimumWidth, camera.viewportWidth);
    positionCamera(camera.worldWidth / 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawLandscape(elapsedTime);
  }

  function positionCamera(targetX) {
    camera.x = clamp(
      targetX - camera.viewportWidth / 2,
      0,
      camera.worldWidth - camera.viewportWidth,
    );
  }

  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function drawCloud(x, y, scale) {
    context.beginPath();
    context.ellipse(x, y, 46 * scale, 16 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x - 27 * scale, y + 3 * scale, 25 * scale, 12 * scale, 0, 0, Math.PI * 2);
    context.ellipse(x + 25 * scale, y + 1 * scale, 31 * scale, 14 * scale, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawRidge(baseY, amplitude, wavelength, phase, color) {
    context.beginPath();
    context.moveTo(0, WORLD_CONFIG.height);

    for (let x = 0; x <= camera.worldWidth; x += 70) {
      const rolling = Math.sin((x / wavelength) * Math.PI * 2 + phase) * amplitude;
      const secondary = Math.sin((x / (wavelength * 0.47)) * Math.PI * 2 + phase * 0.7) * amplitude * 0.22;
      context.lineTo(x, baseY + rolling + secondary);
    }

    context.lineTo(camera.worldWidth, WORLD_CONFIG.height);
    context.closePath();
    context.fillStyle = color;
    context.fill();
  }

  function groundYAt(x) {
    return WORLD_CONFIG.groundY + Math.sin(x * 0.0022) * 3 + Math.sin(x * 0.006) * 1.2;
  }

  function drawGround() {
    context.beginPath();
    context.moveTo(0, groundYAt(0));
    for (let x = 40; x <= camera.worldWidth; x += 40) {
      context.lineTo(x, groundYAt(x));
    }
    context.lineTo(camera.worldWidth, WORLD_CONFIG.height);
    context.lineTo(0, WORLD_CONFIG.height);
    context.closePath();

    const ground = context.createLinearGradient(0, WORLD_CONFIG.groundY, 0, WORLD_CONFIG.height);
    ground.addColorStop(0, "#91bd67");
    ground.addColorStop(0.28, "#79a950");
    ground.addColorStop(1, "#527d43");
    context.fillStyle = ground;
    context.fill();

    context.beginPath();
    context.moveTo(0, groundYAt(0));
    for (let x = 40; x <= camera.worldWidth; x += 40) {
      context.lineTo(x, groundYAt(x));
    }
    context.strokeStyle = "#b0cf79";
    context.lineWidth = 3;
    context.stroke();
  }

  function drawPineTree(x, ground, scale, color) {
    const trunkWidth = 7 * scale;
    const trunkHeight = 34 * scale;
    context.fillStyle = "#795c3f";
    context.fillRect(x - trunkWidth / 2, ground - trunkHeight, trunkWidth, trunkHeight);
    context.fillStyle = color;

    for (let layer = 0; layer < 3; layer += 1) {
      const top = ground - trunkHeight - (layer + 1) * 21 * scale;
      const spread = (26 - layer * 3) * scale;
      context.beginPath();
      context.moveTo(x, top - 8 * scale);
      context.lineTo(x - spread, top + 18 * scale);
      context.lineTo(x + spread, top + 18 * scale);
      context.closePath();
      context.fill();
    }
  }

  function drawBroadTree(x, ground, scale, sway) {
    context.save();
    context.translate(x, ground);
    context.rotate(sway);
    context.fillStyle = "#795c3f";
    context.fillRect(-7 * scale, -68 * scale, 14 * scale, 68 * scale);

    [
      [-20, -72, 29, "#4f8653"],
      [15, -83, 28, "#61945a"],
      [-2, -108, 30, "#73a260"],
      [23, -58, 23, "#80aa64"],
    ].forEach(([dx, dy, radius, color]) => {
      context.beginPath();
      context.arc(dx * scale, dy * scale, radius * scale, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();
    });
    context.restore();
  }

  function drawFlower(x, y, size, phase) {
    const bob = Math.sin(elapsedTime * 2 + phase) * 1.5;
    context.strokeStyle = "#58824a";
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(x, y + 2);
    context.lineTo(x, y + size * 3);
    context.stroke();
    context.fillStyle = phase % 2 < 1 ? "#f6df91" : "#f2c5d6";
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

  function drawFertileArea(x, phase) {
    const groundY = groundYAt(x);
    context.beginPath();
    context.ellipse(x, groundY + 2, 78, 16, 0, 0, Math.PI * 2);
    context.fillStyle = "rgb(63 104 53 / 24%)";
    context.fill();

    context.beginPath();
    context.ellipse(x, groundY - 1, 68, 12, 0, 0, Math.PI * 2);
    context.fillStyle = "#a88758";
    context.fill();
    context.beginPath();
    context.ellipse(x, groundY - 4, 59, 8, 0, 0, Math.PI * 2);
    context.fillStyle = "#c4a36a";
    context.fill();

    for (let index = -2; index <= 2; index += 1) {
      const sproutX = x + index * 21;
      const sproutY = groundY - 7 + Math.sin(phase + index) * 1.5;
      context.strokeStyle = "#527b40";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(sproutX, sproutY);
      context.lineTo(sproutX, sproutY - 12);
      context.stroke();
      context.fillStyle = "#7faa55";
      context.beginPath();
      context.ellipse(sproutX - 4, sproutY - 9, 5, 2.5, -0.5, 0, Math.PI * 2);
      context.ellipse(sproutX + 4, sproutY - 12, 5, 2.5, 0.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawLandscape(time) {
    if (!context || width === 0 || height === 0) return;

    context.setTransform(
      pixelRatio * camera.zoom,
      0,
      0,
      pixelRatio * camera.zoom,
      -camera.x * pixelRatio * camera.zoom,
      0,
    );

    const sky = context.createLinearGradient(0, 0, 0, WORLD_CONFIG.height);
    sky.addColorStop(0, "#a9d8e6");
    sky.addColorStop(0.58, "#dcefdc");
    sky.addColorStop(1, "#f5e9bb");
    context.fillStyle = sky;
    context.fillRect(camera.x, 0, camera.viewportWidth, WORLD_CONFIG.height);

    const sunX = camera.worldWidth * 0.68;
    const sunY = 135;
    const sunGlow = context.createRadialGradient(sunX, sunY, 8, sunX, sunY, 165);
    sunGlow.addColorStop(0, "rgb(255 231 161 / 54%)");
    sunGlow.addColorStop(1, "rgb(255 231 161 / 0%)");
    context.fillStyle = sunGlow;
    context.fillRect(camera.x, 0, camera.viewportWidth, WORLD_CONFIG.height);
    context.beginPath();
    context.arc(sunX, sunY, 38, 0, Math.PI * 2);
    context.fillStyle = "rgb(255 239 181 / 88%)";
    context.fill();

    context.fillStyle = "rgb(255 255 245 / 48%)";
    clouds.forEach((cloud) => {
      const drift = ((cloud.x * camera.worldWidth + time * cloud.speed) % (camera.worldWidth + 180)) - 90;
      drawCloud(drift, cloud.y, cloud.size);
    });

    drawRidge(377, 40, 510, 0.1, "#a8c9b0");
    drawRidge(432, 31, 380, 1.7, "#81b28a");

    for (let x = Math.floor(camera.x / 210) * 210 - 100; x < camera.x + camera.viewportWidth + 120; x += 210) {
      drawPineTree(x, 500 + Math.sin(x * 0.01) * 6, 0.55 + ((Math.floor(x / 210) % 3) * 0.08), "#4f8658");
    }

    drawGround();

    for (let x = Math.floor(camera.x / 620) * 620 - 250; x < camera.x + camera.viewportWidth + 260; x += 620) {
      drawBroadTree(x, groundYAt(x), 0.72 + (Math.sin(x) + 1) * 0.06, Math.sin(time + x * 0.01) * 0.018);
    }

    [0.22, 0.5, 0.78].forEach((position, index) => {
      drawFertileArea(camera.worldWidth * position, time + index);
    });

    for (let x = Math.floor(camera.x / 120) * 120; x < camera.x + camera.viewportWidth + 80; x += 120) {
      const phase = Math.abs(Math.sin(x * 0.13)) * 3;
      drawFlower(x + 28, groundYAt(x + 28) - 5, 3.5, phase);
      drawFlower(x + 62, groundYAt(x + 62) - 4, 2.7, phase + 1.4);
    }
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
