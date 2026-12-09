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

  const PLAYER_CONFIG = Object.freeze({
    width: 30,
    height: 52,
    moveSpeed: 260,
    groundAcceleration: 1650,
    airAcceleration: 950,
    gravity: 1550,
    jumpSpeed: 620,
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
  const gameShell = document.querySelector(".game-shell");
  const welcomeCard = document.querySelector("#welcome-card");
  const gameMessage = document.querySelector("#game-message");
  const messageKicker = document.querySelector("#message-kicker");
  const messageTitle = document.querySelector("#message-title");
  const messageCopy = document.querySelector("#message-copy");
  const controlsHint = document.querySelector("#controls-hint");
  const menuButton = document.querySelector("#menu-button");
  const touchControlButtons = [...document.querySelectorAll(".touch-control")];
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
  const player = {
    x: WORLD_CONFIG.minimumWidth / 2,
    y: WORLD_CONFIG.groundY - PLAYER_CONFIG.height,
    velocityX: 0,
    velocityY: 0,
    facing: 1,
    onGround: true,
    jumpRequested: false,
    animationTime: 0,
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
    player.x = clamp(player.x, PLAYER_CONFIG.width / 2, camera.worldWidth - PLAYER_CONFIG.width / 2);
    if (player.onGround) {
      player.y = groundYAt(player.x) - PLAYER_CONFIG.height;
    }
    positionCamera(gameState === GAME_STATE.MENU ? camera.worldWidth / 2 : player.x);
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

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    return Math.max(value - amount, target);
  }

  function updatePlayer(deltaSeconds) {
    const movingLeft = pressedKeys.has("arrowleft") || pressedKeys.has("a") || pressedKeys.has("left");
    const movingRight = pressedKeys.has("arrowright") || pressedKeys.has("d") || pressedKeys.has("right");
    const direction = Number(movingRight) - Number(movingLeft);
    const targetVelocity = direction * PLAYER_CONFIG.moveSpeed;
    const acceleration = player.onGround
      ? PLAYER_CONFIG.groundAcceleration
      : PLAYER_CONFIG.airAcceleration;

    player.velocityX = approach(player.velocityX, targetVelocity, acceleration * deltaSeconds);
    if (direction !== 0) player.facing = direction;

    if (player.jumpRequested && player.onGround) {
      player.velocityY = -PLAYER_CONFIG.jumpSpeed;
      player.onGround = false;
    }
    player.jumpRequested = false;

    player.velocityY += PLAYER_CONFIG.gravity * deltaSeconds;
    player.x += player.velocityX * deltaSeconds;
    player.x = clamp(
      player.x,
      PLAYER_CONFIG.width / 2,
      camera.worldWidth - PLAYER_CONFIG.width / 2,
    );
    player.y += player.velocityY * deltaSeconds;

    const groundY = groundYAt(player.x);
    if (player.y + PLAYER_CONFIG.height >= groundY && player.velocityY >= 0) {
      player.y = groundY - PLAYER_CONFIG.height;
      player.velocityY = 0;
      player.onGround = true;
    } else {
      player.onGround = false;
    }

    if (player.onGround && Math.abs(player.velocityX) > 5) {
      player.animationTime += deltaSeconds * (9 + Math.abs(player.velocityX) * 0.02);
    }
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

  function drawPlayer(time) {
    if (gameState === GAME_STATE.MENU) return;

    const feetY = player.y + PLAYER_CONFIG.height;
    const walking = player.onGround && Math.abs(player.velocityX) > 8;
    const stride = walking ? Math.sin(player.animationTime) * 4 : 0;
    const bob = walking ? Math.abs(Math.sin(player.animationTime)) * 1.5 : Math.sin(time * 2) * 0.6;

    context.beginPath();
    context.ellipse(player.x, feetY + 2, 17, 5, 0, 0, Math.PI * 2);
    context.fillStyle = "rgb(43 75 43 / 24%)";
    context.fill();

    context.save();
    context.translate(player.x, feetY + bob);
    context.scale(player.facing, 1);

    context.strokeStyle = "#5b4938";
    context.lineWidth = 5;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(-5, -14);
    context.lineTo(-6 - stride, -3);
    context.moveTo(5, -14);
    context.lineTo(6 + stride, -3);
    context.stroke();
    context.fillStyle = "#4a5a3d";
    context.beginPath();
    context.ellipse(-7 - stride, -2, 5, 2.5, 0, 0, Math.PI * 2);
    context.ellipse(7 + stride, -2, 5, 2.5, 0, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#a5794e";
    context.beginPath();
    context.roundRect(-15, -38, 9, 20, 4);
    context.fill();
    context.fillStyle = "#d1a76c";
    context.beginPath();
    context.arc(-10.5, -29, 1.4, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#477a4a";
    context.beginPath();
    context.roundRect(-11, -38, 22, 25, 8);
    context.fill();
    context.fillStyle = "#719b54";
    context.fillRect(-2, -34, 4, 3);

    context.strokeStyle = "#e5bd91";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(8, -32);
    context.lineTo(13, -23 + (walking ? stride * 0.4 : 0));
    context.stroke();

    context.fillStyle = "#e7bb91";
    context.beginPath();
    context.arc(0, -46, 9, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#4a633d";
    context.beginPath();
    context.arc(-1, -51, 9, Math.PI, Math.PI * 2);
    context.lineTo(8, -46);
    context.quadraticCurveTo(0, -50, -8, -45);
    context.closePath();
    context.fill();
    context.fillStyle = "#344333";
    context.beginPath();
    context.arc(4, -46, 1, 0, Math.PI * 2);
    context.fill();

    context.restore();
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

    drawPlayer(time);
  }

  function updateGameState(nextState) {
    gameState = nextState;
    gameShell.dataset.state = nextState.toLowerCase();
    gameMessage.dataset.state = nextState.toLowerCase();
    welcomeCard.hidden = nextState !== GAME_STATE.MENU;
    gameMessage.hidden = nextState === GAME_STATE.MENU;
    menuButton.hidden = nextState !== GAME_STATE.GAME_OVER && nextState !== GAME_STATE.LEVEL_COMPLETE;

    if (nextState !== GAME_STATE.PLAYING) {
      pressedKeys.clear();
      player.jumpRequested = false;
      touchControlButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    }

    const messages = {
      [GAME_STATE.PLAYING]: {
        kicker: "ADVENTURE INITIALIZED",
        title: "A world to grow into.",
        copy: "Move with A/D or the arrow keys. Press Space to jump.",
        hint: "ARROWS / A D MOVE · SPACE JUMP · P / ESC PAUSE",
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

  function startGame() {
    player.x = camera.worldWidth / 2;
    player.y = groundYAt(player.x) - PLAYER_CONFIG.height;
    player.velocityX = 0;
    player.velocityY = 0;
    player.facing = 1;
    player.onGround = true;
    player.jumpRequested = false;
    player.animationTime = 0;
    positionCamera(player.x);
    updateGameState(GAME_STATE.PLAYING);
  }

  function frame(timestamp) {
    let deltaSeconds = 0;
    if (lastFrameTime !== 0) {
      const deltaMilliseconds = Math.min(timestamp - lastFrameTime, GAME_CONFIG.maxFrameDelta);
      deltaSeconds = deltaMilliseconds / 1000;
      if (!reducedMotion.matches) elapsedTime += deltaSeconds;
    }
    lastFrameTime = timestamp;

    if (gameState === GAME_STATE.PLAYING) {
      updatePlayer(deltaSeconds);
      positionCamera(player.x);
    }

    drawLandscape(elapsedTime);
    window.requestAnimationFrame(frame);
  }

  // Input
  function bindInput() {
    document.querySelector("#start-button").addEventListener("click", () => {
      startGame();
    });

    menuButton.addEventListener("click", () => {
      updateGameState(GAME_STATE.MENU);
    });

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      pressedKeys.add(key);

      if (key === " " && !event.repeat && gameState === GAME_STATE.PLAYING) {
        player.jumpRequested = true;
      }

      if (!event.repeat && (key === "escape" || key === "p")) {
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

    window.addEventListener("blur", () => {
      pressedKeys.clear();
      touchControlButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    });
    window.addEventListener("resize", resizeCanvas);
  }

  function bindTouchControls() {
    touchControlButtons.forEach((button) => {
      const action = button.dataset.control;
      const release = () => {
        if (action !== "jump") pressedKeys.delete(action);
        button.setAttribute("aria-pressed", "false");
      };

      button.addEventListener("pointerdown", (event) => {
        if (gameState !== GAME_STATE.PLAYING) return;
        event.preventDefault();
        if (action === "jump") {
          player.jumpRequested = true;
        } else {
          pressedKeys.add(action);
        }
        button.setAttribute("aria-pressed", "true");
        if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      });

      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("click", (event) => {
        if (event.detail !== 0 || gameState !== GAME_STATE.PLAYING) return;
        if (action === "jump") {
          player.jumpRequested = true;
        } else {
          pressedKeys.add(action);
          window.setTimeout(() => pressedKeys.delete(action), 140);
        }
      });
    });
  }

  // Initialization
  bindInput();
  bindTouchControls();
  resizeCanvas();
  updateGameState(GAME_STATE.MENU);
  window.requestAnimationFrame(frame);
})();
