(() => {
  "use strict";

  // =========================================================================
  // 1. Configuration & Level Definitions
  // =========================================================================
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
    plantRadius: 82,
  });

  const PLAYER_CONFIG = Object.freeze({
    width: 30,
    height: 52,
    moveSpeed: 260,
    groundAcceleration: 1650,
    airAcceleration: 950,
    gravity: 1550,
    jumpSpeed: 620,
    coyoteTime: 0.1,
    jumpBufferTime: 0.12,
  });

  const LEVELS = [
    {
      name: "Seed Awakening",
      worldWidth: 3200,
      startX: 120,
      goalX: 3070,
      requiredPlants: 3,
      seedPositions: [450, 1120, 1870, { x: 2130, y: 392 }, 2640],
      plantingPositions: [820, 1620, 2440],
      gaps: [],
      rocks: [],
      platforms: [
        { id: "awakening-perch", x: 2050, y: 446, width: 160, height: 14 },
      ],
      wind: null,
      timeLimit: null,
      shiftPeriod: null,
      introHint: "Collect golden seeds and plant 3 in fertile patches.",
      theme: { sky: ["#a9d8e6", "#dcefdc", "#f5e9bb"], ground: ["#91bd67", "#79a950", "#527d43"] },
    },
    {
      name: "Windy Meadows",
      worldWidth: 3500,
      startX: 120,
      goalX: 3370,
      requiredPlants: 3,
      seedPositions: [440, 1120, { x: 1405, y: 360 }, 1940, { x: 2320, y: 298 }, 2760],
      plantingPositions: [840, 1720, 2690],
      gaps: [[1330, 1470]],
      rocks: [],
      platforms: [
        { id: "breeze-step", x: 1320, y: 420, width: 170, height: 18, motion: { axis: "x", range: 135, speed: 0.65, phase: 0 } },
        { id: "meadow-lift", x: 2230, y: 390, width: 180, height: 18, motion: { axis: "y", range: 46, speed: 0.58, phase: 1.4 } },
      ],
      wind: { direction: 1, intensity: 46 },
      timeLimit: 180,
      shiftPeriod: null,
      introHint: "Use moving platforms in the breeze and watch the countdown.",
      theme: { sky: ["#a7dce5", "#e0f0d7", "#f8eab9"], ground: ["#9ac66c", "#78ad55", "#547d43"] },
    },
    {
      name: "Rocky Forest",
      worldWidth: 3700,
      startX: 120,
      goalX: 3560,
      requiredPlants: 3,
      seedPositions: [480, 1430, { x: 1550, y: 342 }, 2040, 2740, 3220],
      plantingPositions: [820, 1740, 2810],
      gaps: [[1080, 1250], [2140, 2320]],
      rocks: [
        { x: 640, width: 68, height: 44 },
        { x: 1510, width: 76, height: 48 },
        { x: 2910, width: 92, height: 62 },
      ],
      platforms: [
        { id: "forest-bridge-a", x: 1060, y: 436, width: 230, height: 14 },
        { id: "forest-canopy", x: 1475, y: 392, width: 150, height: 14 },
        { id: "forest-bridge-b", x: 2120, y: 430, width: 245, height: 14 },
      ],
      wind: null,
      timeLimit: null,
      shiftPeriod: null,
      introHint: "Leap over mossy boulders and cross the forest bridges.",
      theme: { sky: ["#a9cbd0", "#d5e2c7", "#e9d8a8"], ground: ["#789a61", "#5f8150", "#405f3f"] },
    },
    {
      name: "Shifting Valley",
      worldWidth: 4000,
      startX: 120,
      goalX: 3860,
      requiredPlants: 3,
      seedPositions: [460, { x: 1255, y: 342 }, 1510, 2260, 2930, 3600],
      plantingPositions: [830, 1800, 2900],
      gaps: [[1160, 1340], [2390, 2550], [3200, 3370]],
      rocks: [],
      platforms: [
        { id: "valley-shift-a", x: 1130, y: 454, width: 250, height: 16, shift: { lowY: 454, highY: 396 } },
        { id: "valley-shift-b", x: 2360, y: 448, width: 270, height: 16, shift: { lowY: 448, highY: 396 } },
        { id: "valley-bridge-c", x: 3170, y: 438, width: 235, height: 16, motion: { axis: "x", range: 55, speed: 0.48, phase: 2 } },
      ],
      wind: { direction: -1, intensity: 28 },
      timeLimit: 200,
      shiftPeriod: 12,
      introHint: "Watch the shift warning and time your crossings against the valley wind.",
      theme: { sky: ["#b2d8d9", "#e4e6cc", "#f1d8a3"], ground: ["#a6b766", "#8b9954", "#626d45"] },
    },
    {
      name: "Nature's Final Journey",
      worldWidth: 4550,
      startX: 120,
      goalX: 4410,
      requiredPlants: 4,
      seedPositions: [430, 1320, 2020, 2820, { x: 3395, y: 334 }, 3610, 4040],
      plantingPositions: [820, 1710, 2710, 3750],
      gaps: [[1030, 1190], [2150, 2310], [3290, 3450]],
      rocks: [{ x: 1510, width: 82, height: 56 }, { x: 3020, width: 96, height: 68 }],
      platforms: [
        { id: "final-bridge-a", x: 1000, y: 436, width: 250, height: 16, motion: { axis: "x", range: 46, speed: 0.48, phase: 0.4 } },
        { id: "final-bridge-b", x: 2120, y: 446, width: 265, height: 16, shift: { lowY: 446, highY: 396 } },
        { id: "final-bridge-c", x: 3260, y: 436, width: 270, height: 16, motion: { axis: "y", range: 42, speed: 0.54, phase: 1.2 } },
      ],
      wind: { direction: 1, intensity: 38, changesEvery: 22 },
      timeLimit: 260,
      shiftPeriod: 16,
      introHint: "Plant 4 patches through shifting terrain and changing winds.",
      theme: { sky: ["#9bcbd5", "#d9e8cf", "#f4d18e"], ground: ["#91b462", "#6f914e", "#425f3c"] },
    },
  ];

  // =========================================================================
  // 2. Game State & Runtime References
  // =========================================================================
  const GAME_STATE = Object.freeze({
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    GAME_OVER: "GAME_OVER",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    VICTORY: "VICTORY",
  });

  // Shared UI and runtime state
  const canvas = document.querySelector(GAME_CONFIG.canvasSelector);
  const context = canvas.getContext("2d");
  const gameShell = document.querySelector(".game-shell");
  const levelSelect = document.querySelector("#level-select");
  const welcomeCard = document.querySelector("#welcome-card");
  const gameMessage = document.querySelector("#game-message");
  const messageKicker = document.querySelector("#message-kicker");
  const messageTitle = document.querySelector("#message-title");
  const messageCopy = document.querySelector("#message-copy");
  const controlsHint = document.querySelector("#controls-hint");
  const menuButton = document.querySelector("#menu-button");
  const resumeButton = document.querySelector("#resume-button");
  const restartButton = document.querySelector("#restart-button");
  const nextLevelButton = document.querySelector("#next-level-button");
  const gameHud = document.querySelector("#game-hud");
  const hudLevel = document.querySelector("#hud-level");
  const hudSeeds = document.querySelector("#hud-seeds");
  const hudPlanted = document.querySelector("#hud-planted");
  const hudLives = document.querySelector("#hud-lives");
  const hudScore = document.querySelector("#hud-score");
  const hudTimer = document.querySelector("#hud-timer");
  const pauseButton = document.querySelector("#pause-button");
  const hudObjective = document.querySelector("#hud-objective");
  const hudWind = document.querySelector("#hud-wind");
  const hudShift = document.querySelector("#hud-shift");
  const hudFeedback = document.querySelector("#hud-feedback");
  const plantButton = document.querySelector("#plant-button");
  const audioToggle = document.querySelector("#audio-toggle");
  const volumeControl = document.querySelector("#volume-control");
  const touchControlButtons = [...document.querySelectorAll(".touch-control")];
  const reducedMotion = window.matchMedia(GAME_CONFIG.reducedMotionQuery);
  const pressedKeys = new Set();

  let gameState = GAME_STATE.MENU;
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let lastFrameTime = 0;
  let elapsedTime = 0;
  let levelTime = 0;
  let timeRemaining = null;
  let levelIndex = 0;
  let activeLevel = LEVELS[levelIndex];
  let carriedSeeds = 0;
  let seedsCollected = 0;
  let plantedSeeds = 0;
  let lives = 3;
  let score = 0;
  let checkpointX = activeLevel.startX;
  let feedbackText = "";
  let feedbackTime = 0;
  let audioContext = null;
  let masterGain = null;
  let audioMuted = false;
  let musicTimer = null;
  let musicBeat = 0;
  let audioVolume = 0.14;
  const seedItems = [];
  const seedDrops = [];
  const plantingSpots = [];
  const platformItems = [];
  const particles = [];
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
    jumpBufferTimer: 0,
    coyoteTimer: 0,
    plantRequested: false,
    dropRequested: false,
    ridingPlatformId: null,
    animationTime: 0,
  };

  // Level and world scenery data
  const clouds = [
    { x: 0.12, y: 130, size: 1.1, speed: 7 },
    { x: 0.49, y: 92, size: 0.78, speed: 4.5 },
    { x: 0.82, y: 175, size: 0.92, speed: 5.5 },
  ];

  // =========================================================================
  // 3. Math, Geometry & World Helpers
  // =========================================================================
  function clamp(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
  }

  function approach(value, target, amount) {
    if (value < target) return Math.min(value + amount, target);
    return Math.max(value - amount, target);
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.width
      && a.x + a.width > b.x
      && a.y < b.y + b.height
      && a.y + a.height > b.y;
  }

  function getPlayerRect(x = player.x, y = player.y) {
    return {
      x: x - PLAYER_CONFIG.width / 2,
      y,
      width: PLAYER_CONFIG.width,
      height: PLAYER_CONFIG.height,
    };
  }

  function resetPlayerState(x, facing = 1) {
    player.x = x;
    player.y = groundYAt(x) - PLAYER_CONFIG.height;
    player.velocityX = 0;
    player.velocityY = 0;
    player.facing = facing;
    player.onGround = true;
    player.jumpRequested = false;
    player.jumpBufferTimer = 0;
    player.coyoteTimer = PLAYER_CONFIG.coyoteTime;
    player.plantRequested = false;
    player.dropRequested = false;
    player.ridingPlatformId = null;
    player.animationTime = 0;
  }

  function getSeedY(seed, time) {
    const baseY = seed.y !== undefined ? seed.y : groundYAt(seed.x) - 43;
    return baseY + Math.sin(time * 3 + seed.phase) * 4;
  }

  function getWindDirection() {
    if (!activeLevel.wind) return 0;
    if (!activeLevel.wind.changesEvery) return activeLevel.wind.direction;
    return Math.floor(levelTime / activeLevel.wind.changesEvery) % 2 === 0
      ? activeLevel.wind.direction
      : -activeLevel.wind.direction;
  }

  function positionCamera(targetX) {
    camera.x = clamp(
      targetX - camera.viewportWidth / 2,
      0,
      camera.worldWidth - camera.viewportWidth,
    );
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.maxPixelRatio);
    width = bounds.width;
    height = bounds.height;
    camera.zoom = height / WORLD_CONFIG.height;
    camera.viewportWidth = width / camera.zoom;
    camera.worldWidth = Math.max(activeLevel.worldWidth, camera.viewportWidth);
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

  function getGroundSegments() {
    const segments = [];
    let start = 0;
    activeLevel.gaps.forEach(([gapStart, gapEnd]) => {
      if (gapStart > start) segments.push([start, gapStart]);
      start = gapEnd;
    });
    if (start < camera.worldWidth) segments.push([start, camera.worldWidth]);
    return segments;
  }

  function groundSegmentAt(x, tolerance = 0) {
    return getGroundSegments().find(([start, end]) => x + tolerance >= start && x - tolerance <= end) || null;
  }

  function getRockRects() {
    return activeLevel.rocks.map((rock) => ({
      id: `rock-${rock.x}`,
      x: rock.x,
      y: groundYAt(rock.x + rock.width / 2) - rock.height,
      width: rock.width,
      height: rock.height,
      type: "rock",
      deltaX: 0,
      deltaY: 0,
    }));
  }

  function getSolidObjects() {
    return [...platformItems.filter((platform) => platform.active), ...getRockRects()];
  }

  // =========================================================================
  // 4. Physics & Entity Updates
  // =========================================================================
  function updatePlatforms() {
    const shiftPhase = activeLevel.shiftPeriod ? levelTime % activeLevel.shiftPeriod : 0;
    platformItems.forEach((platform) => {
      platform.previousX = platform.x;
      platform.previousY = platform.y;
      platform.active = true;

      if (platform.motion) {
        const offset = Math.sin(levelTime * platform.motion.speed + platform.motion.phase) * platform.motion.range;
        if (platform.motion.axis === "x") platform.x = platform.baseX + offset;
        else platform.y = platform.baseY + offset;
      }

      if (platform.shift && activeLevel.shiftPeriod) {
        const shiftNumber = Math.floor(levelTime / activeLevel.shiftPeriod);
        const shiftingUp = shiftNumber % 2 === 0;
        const fromY = shiftingUp ? platform.shift.lowY : platform.shift.highY;
        const toY = shiftingUp ? platform.shift.highY : platform.shift.lowY;
        const transition = Math.min(shiftPhase, 1);
        const eased = transition * transition * (3 - 2 * transition);
        platform.y = fromY + (toY - fromY) * eased;
      }

      platform.deltaX = platform.x - platform.previousX;
      platform.deltaY = platform.y - platform.previousY;
    });
  }

  function updatePlayer(deltaSeconds) {
    const wasOnGround = player.onGround;
    const preRideX = player.x;
    if (player.ridingPlatformId) {
      const riddenPlatform = platformItems.find((platform) => platform.id === player.ridingPlatformId && platform.active);
      if (riddenPlatform) {
        player.x += riddenPlatform.deltaX;
        player.y += riddenPlatform.deltaY;
      } else {
        player.ridingPlatformId = null;
      }
    }

    const movingLeft = pressedKeys.has("arrowleft") || pressedKeys.has("a") || pressedKeys.has("left");
    const movingRight = pressedKeys.has("arrowright") || pressedKeys.has("d") || pressedKeys.has("right");
    const direction = Number(movingRight) - Number(movingLeft);
    const windDirection = getWindDirection();
    const windBias = activeLevel.wind
      ? windDirection * activeLevel.wind.intensity * (player.onGround ? 0.22 : 1.35)
      : 0;
    const targetVelocity = clamp(
      direction * PLAYER_CONFIG.moveSpeed + windBias,
      -PLAYER_CONFIG.moveSpeed * 1.15,
      PLAYER_CONFIG.moveSpeed * 1.15,
    );
    const acceleration = player.onGround
      ? PLAYER_CONFIG.groundAcceleration
      : PLAYER_CONFIG.airAcceleration;

    player.velocityX = approach(player.velocityX, targetVelocity, acceleration * deltaSeconds);
    if (direction !== 0) player.facing = direction;

    if (player.onGround) {
      player.coyoteTimer = PLAYER_CONFIG.coyoteTime;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - deltaSeconds);
    }

    if (player.jumpRequested) {
      player.jumpBufferTimer = PLAYER_CONFIG.jumpBufferTime;
      player.jumpRequested = false;
    } else {
      player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - deltaSeconds);
    }

    if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
      player.velocityY = -PLAYER_CONFIG.jumpSpeed;
      player.onGround = false;
      player.coyoteTimer = 0;
      player.jumpBufferTimer = 0;
      player.ridingPlatformId = null;
      spawnParticles(player.x, player.y + PLAYER_CONFIG.height, 5, "#dce8bf", "spark");
      playTone(415, 0.1, "sine", 0.08);
    }

    player.velocityY += PLAYER_CONFIG.gravity * deltaSeconds;
    const previousX = player.x;
    const previousY = player.y;
    const previousBottom = previousY + PLAYER_CONFIG.height;
    const horizontalDelta = player.velocityX * deltaSeconds;
    player.x = clamp(player.x + horizontalDelta, PLAYER_CONFIG.width / 2, camera.worldWidth - PLAYER_CONFIG.width / 2);

    const halfWidth = PLAYER_CONFIG.width / 2;
    const horizontalRect = getPlayerRect();
    getRockRects().forEach((solid) => {
      if (!rectsOverlap(horizontalRect, solid)) return;
      if (preRideX + halfWidth <= solid.x || (horizontalDelta > 0 && previousX + halfWidth <= solid.x)) {
        player.x = solid.x - halfWidth;
        player.velocityX = 0;
      } else if (preRideX - halfWidth >= solid.x + solid.width || (horizontalDelta < 0 && previousX - halfWidth >= solid.x + solid.width)) {
        player.x = solid.x + solid.width + halfWidth;
        player.velocityX = 0;
      } else {
        const pushLeft = (player.x + halfWidth) - solid.x;
        const pushRight = (solid.x + solid.width) - (player.x - halfWidth);
        player.x = pushLeft <= pushRight ? solid.x - halfWidth : solid.x + solid.width + halfWidth;
        player.velocityX = 0;
      }
      horizontalRect.x = player.x - halfWidth;
    });

    player.y += player.velocityY * deltaSeconds;
    let landed = false;
    const verticalRect = getPlayerRect();

    getRockRects().forEach((solid) => {
      if (verticalRect.x >= solid.x + solid.width || verticalRect.x + verticalRect.width <= solid.x) return;
      const nextBottom = player.y + PLAYER_CONFIG.height;
      const topTolerance = solid.type === "platform" ? Math.max(5, Math.abs(solid.deltaY) + 3) : 2;
      if (player.velocityY >= 0 && previousBottom <= solid.y + topTolerance && nextBottom >= solid.y) {
        player.y = solid.y - PLAYER_CONFIG.height;
        player.velocityY = 0;
        player.ridingPlatformId = solid.type === "platform" ? solid.id : null;
        landed = true;
      } else if (solid.type === "rock" && player.velocityY < 0 && previousY >= solid.y + solid.height && player.y <= solid.y + solid.height) {
        player.y = solid.y + solid.height;
        player.velocityY = 0;
      }
      verticalRect.y = player.y;
    });

    const ground = groundSegmentAt(player.x, 5);
    if (!landed && ground && player.velocityY >= 0) {
      const surfaceY = groundYAt(player.x);
      const nextBottom = player.y + PLAYER_CONFIG.height;
      const slopeSnap = wasOnGround && !player.ridingPlatformId && Math.abs(nextBottom - surfaceY) <= 6;
      if (slopeSnap || (previousBottom <= surfaceY + 3 && nextBottom >= surfaceY)) {
        player.y = surfaceY - PLAYER_CONFIG.height;
        player.velocityY = 0;
        player.ridingPlatformId = null;
        landed = true;
      }
    }
    if (!landed) player.ridingPlatformId = null;
    player.onGround = landed;

    if (player.onGround && Math.abs(player.velocityX) > 5) {
      player.animationTime += deltaSeconds * (9 + Math.abs(player.velocityX) * 0.02);
    }

    checkSeedCollection(deltaSeconds);
    checkSeedDrop();
    checkPlanting();
    checkLevelGoal();
    if (player.y > WORLD_CONFIG.height + 110) loseLife();
  }

  // =========================================================================
  // 5. Canvas Rendering
  // =========================================================================
  function drawGround() {
    const ground = context.createLinearGradient(0, WORLD_CONFIG.groundY, 0, WORLD_CONFIG.height);
    ground.addColorStop(0, activeLevel.theme.ground[0]);
    ground.addColorStop(0.28, activeLevel.theme.ground[1]);
    ground.addColorStop(1, activeLevel.theme.ground[2]);

    getGroundSegments().forEach(([start, end]) => {
      context.beginPath();
      context.moveTo(start, groundYAt(start));
      for (let x = start + 40; x < end; x += 40) {
        context.lineTo(x, groundYAt(x));
      }
      context.lineTo(end, groundYAt(end));
      context.lineTo(end, WORLD_CONFIG.height);
      context.lineTo(start, WORLD_CONFIG.height);
      context.closePath();
      context.fillStyle = ground;
      context.fill();

      context.beginPath();
      context.moveTo(start, groundYAt(start));
      for (let x = start + 40; x < end; x += 40) {
        context.lineTo(x, groundYAt(x));
      }
      context.lineTo(end, groundYAt(end));
      context.strokeStyle = activeLevel.theme.ground[0];
      context.lineWidth = 3;
      context.stroke();
    });

    activeLevel.gaps.forEach(([start, end]) => {
      const gap = context.createLinearGradient(0, WORLD_CONFIG.groundY, 0, WORLD_CONFIG.height);
      gap.addColorStop(0, "#493e39");
      gap.addColorStop(0.25, "#2c3430");
      gap.addColorStop(1, "#202b2a");
      context.beginPath();
      context.moveTo(start, groundYAt(start));
      context.lineTo(end, groundYAt(end));
      context.lineTo(end + 18, WORLD_CONFIG.height);
      context.lineTo(start - 18, WORLD_CONFIG.height);
      context.closePath();
      context.fillStyle = gap;
      context.fill();
    });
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
    const windOffset = activeLevel.wind ? getWindDirection() * (activeLevel.wind.intensity * 0.04) : 0;
    const bob = Math.sin(elapsedTime * 2 + phase) * 1.5;
    context.strokeStyle = "#58824a";
    context.lineWidth = 1.6;
    context.beginPath();
    context.moveTo(x, y + size * 3);
    context.quadraticCurveTo(x + windOffset * 0.5, y + size * 1.5, x + windOffset, y + 2);
    context.stroke();
    const headX = x + windOffset;
    context.fillStyle = phase % 2 < 1 ? "#f6df91" : "#f2c5d6";
    context.beginPath();
    context.arc(headX, y + bob, size, 0, Math.PI * 2);
    context.arc(headX - size, y + bob, size * 0.7, 0, Math.PI * 2);
    context.arc(headX + size, y + bob, size * 0.7, 0, Math.PI * 2);
    context.arc(headX, y - size + bob, size * 0.7, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(headX, y + bob, size * 0.38, 0, Math.PI * 2);
    context.fillStyle = "#e6a94f";
    context.fill();
  }

  function drawPlayer(time) {
    if (gameState === GAME_STATE.MENU) return;

    const feetY = player.y + PLAYER_CONFIG.height;
    const walking = player.onGround && Math.abs(player.velocityX) > 8;
    const airborne = !player.onGround;
    const stride = walking
      ? Math.sin(player.animationTime) * 4
      : airborne
        ? clamp(player.velocityY * 0.008, -3.5, 3.5)
        : 0;
    const bob = walking ? Math.abs(Math.sin(player.animationTime)) * 1.5 : airborne ? 0 : Math.sin(time * 2) * 0.6;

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
    if (carriedSeeds > 0) {
      const visibleCount = Math.min(carriedSeeds, 3);
      for (let i = 0; i < visibleCount; i += 1) {
        context.fillStyle = i % 2 === 0 ? "#f0c55e" : "#ffe08a";
        context.beginPath();
        context.ellipse(-11.5 + i * 2.1, -33 - i * 1.8, 2.4, 3.8, -0.4 + i * 0.15, 0, Math.PI * 2);
        context.fill();
      }
    }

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
    const armOffset = airborne ? clamp(player.velocityY * 0.015, -7, 4) : (walking ? stride * 0.4 : 0);
    context.lineTo(13, -23 + armOffset);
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
    const spot = plantingSpots.find((item) => item.x === x);
    const isPlanted = Boolean(spot && spot.planted);
    const inRange = gameState === GAME_STATE.PLAYING && !isPlanted && Math.abs(x - player.x) <= WORLD_CONFIG.plantRadius;

    context.beginPath();
    context.ellipse(x, groundY + 2, isPlanted ? 84 : 78, 16, 0, 0, Math.PI * 2);
    context.fillStyle = isPlanted ? "rgb(93 140 64 / 35%)" : "rgb(63 104 53 / 24%)";
    context.fill();

    if (inRange) {
      const pulse = 1 + Math.sin(elapsedTime * 5) * 0.04;
      context.beginPath();
      context.ellipse(x, groundY + 1, 82 * pulse, 18 * pulse, 0, 0, Math.PI * 2);
      context.strokeStyle = carriedSeeds > 0 ? "rgb(245 210 116 / 90%)" : "rgb(255 255 240 / 65%)";
      context.lineWidth = 2;
      context.stroke();
    }

    context.beginPath();
    context.ellipse(x, groundY - 1, 68, 12, 0, 0, Math.PI * 2);
    context.fillStyle = isPlanted ? "#819f55" : "#a88758";
    context.fill();
    context.beginPath();
    context.ellipse(x, groundY - 4, 59, 8, 0, 0, Math.PI * 2);
    context.fillStyle = isPlanted ? "#9dbd67" : "#c4a36a";
    context.fill();

    for (let index = -2; index <= (isPlanted ? 3 : 2); index += 1) {
      const sproutX = x + index * 21;
      const sproutY = groundY - 7 + Math.sin(phase + index) * 1.5;
      context.strokeStyle = "#527b40";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(sproutX, sproutY);
      context.lineTo(sproutX, sproutY - (isPlanted ? 22 : 12));
      context.stroke();
      context.fillStyle = "#7faa55";
      context.beginPath();
      context.ellipse(sproutX - 4, sproutY - 9, 5, 2.5, -0.5, 0, Math.PI * 2);
      context.ellipse(sproutX + 4, sproutY - 12, 5, 2.5, 0.5, 0, Math.PI * 2);
      context.fill();

      if (isPlanted) {
        context.fillStyle = index % 2 === 0 ? "#f8df89" : "#fff4cf";
        context.beginPath();
        context.arc(sproutX, sproutY - 23, 3.2, 0, Math.PI * 2);
        context.fill();
      }
    }

    if (inRange) {
      const label = carriedSeeds > 0 ? "E · PLANT" : "NEED SEED";
      context.save();
      context.font = "700 10px sans-serif";
      const labelWidth = context.measureText(label).width + 16;
      const boxY = groundY - 62 + Math.sin(elapsedTime * 4) * 2;
      context.fillStyle = carriedSeeds > 0 ? "rgb(49 93 61 / 92%)" : "rgb(90 80 58 / 88%)";
      context.beginPath();
      context.roundRect(x - labelWidth / 2, boxY, labelWidth, 20, 10);
      context.fill();
      context.fillStyle = "#fffef4";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(label, x, boxY + 10.5);
      context.restore();
    }
  }

  function drawSeedItems(time) {
    seedItems.forEach((seed) => {
      if (seed.collected && seed.effectTime > 0.3) return;
      const x = seed.x;
      const y = getSeedY(seed, time);
      const scale = seed.collected ? Math.max(0, 1 - seed.effectTime / 0.3) : 1;
      const pulse = 1 + Math.sin(time * 3.6 + seed.phase) * 0.14;
      context.save();
      context.translate(x, y);
      context.rotate(Math.sin(time * 2 + seed.phase) * 0.08);
      context.globalAlpha = scale;
      context.beginPath();
      context.arc(0, 0, 16 * pulse, 0, Math.PI * 2);
      context.fillStyle = "rgb(255 227 142 / 28%)";
      context.fill();
      context.beginPath();
      context.ellipse(0, 0, 6 * scale, 9 * scale, -0.5, 0, Math.PI * 2);
      context.fillStyle = "#e4ad4e";
      context.fill();
      context.beginPath();
      context.ellipse(-1.5, -2, 2 * scale, 4 * scale, -0.5, 0, Math.PI * 2);
      context.fillStyle = "#fff1bd";
      context.fill();
      context.restore();
    });
  }

  function drawSeedDrops() {
    seedDrops.forEach((drop) => {
      const progress = clamp(drop.elapsed / drop.duration, 0, 1);
      const x = drop.startX + (drop.targetX - drop.startX) * progress;
      const arc = Math.sin(progress * Math.PI) * 18;
      const y = drop.startY + (drop.targetY - drop.startY) * progress - arc;
      context.save();
      context.translate(x, y);
      context.rotate(progress * 2.2);
      context.fillStyle = "#e4ad4e";
      context.beginPath();
      context.ellipse(0, 0, 4.5, 7, -0.4, 0, Math.PI * 2);
      context.fill();
      context.restore();
    });
  }

  function drawPlatforms() {
    const shiftPhase = activeLevel.shiftPeriod ? levelTime % activeLevel.shiftPeriod : 0;
    const shiftWarning = Boolean(activeLevel.shiftPeriod && levelTime > 0 && (shiftPhase < 1 || activeLevel.shiftPeriod - shiftPhase <= 4));
    platformItems.forEach((platform) => {
      if (!platform.active) return;
      context.beginPath();
      context.roundRect(platform.x, platform.y, platform.width, platform.height, 7);
      context.fillStyle = "rgb(47 73 47 / 22%)";
      context.fill();
      context.beginPath();
      context.roundRect(platform.x, platform.y - 5, platform.width, platform.height, 7);
      context.fillStyle = "#795f3e";
      context.fill();
      context.beginPath();
      context.roundRect(platform.x + 3, platform.y - 5, platform.width - 6, 6, 4);
      context.fillStyle = platform.shift && shiftWarning ? "#e4b85e" : "#9dc66b";
      context.fill();
      context.strokeStyle = "rgb(255 255 255 / 25%)";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(platform.x + 12, platform.y + 2);
      context.lineTo(platform.x + platform.width - 12, platform.y + 2);
      context.stroke();
    });
  }

  function drawRocks() {
    getRockRects().forEach((rock, index) => {
      const radius = Math.min(rock.width * 0.18, rock.height * 0.32);
      context.beginPath();
      context.roundRect(rock.x, rock.y, rock.width, rock.height, radius);
      context.fillStyle = index % 2 === 0 ? "#77796d" : "#686d64";
      context.fill();
      context.beginPath();
      context.ellipse(rock.x + rock.width * 0.36, rock.y + rock.height * 0.28, rock.width * 0.23, rock.height * 0.12, -0.4, 0, Math.PI * 2);
      context.fillStyle = "rgb(255 255 255 / 18%)";
      context.fill();
      context.beginPath();
      context.roundRect(rock.x + 6, rock.y, rock.width - 12, 6, 4);
      context.fillStyle = "rgb(118 156 84 / 70%)";
      context.fill();
      context.strokeStyle = "rgb(41 55 42 / 40%)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(rock.x + rock.width * 0.68, rock.y + rock.height * 0.3);
      context.lineTo(rock.x + rock.width * 0.55, rock.y + rock.height * 0.62);
      context.lineTo(rock.x + rock.width * 0.76, rock.y + rock.height * 0.78);
      context.stroke();
    });
  }

  function drawGoal() {
    const x = activeLevel.goalX;
    const y = groundYAt(x);
    const goalReady = plantedSeeds >= activeLevel.requiredPlants;
    const wave = goalReady ? Math.sin(elapsedTime * 5) * 3 : 0;

    if (goalReady) {
      const glow = context.createRadialGradient(x + 12, y - 78, 4, x + 12, y - 78, 52);
      glow.addColorStop(0, "rgb(255 233 145 / 55%)");
      glow.addColorStop(1, "rgb(255 233 145 / 0%)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(x + 12, y - 78, 52, 0, Math.PI * 2);
      context.fill();
    }

    context.fillStyle = "#785d3d";
    context.fillRect(x - 2, y - 94, 4, 94);
    context.beginPath();
    context.moveTo(x + 2, y - 92);
    context.lineTo(x + 48, y - 80 + wave);
    context.lineTo(x + 2, y - 66);
    context.closePath();
    context.fillStyle = goalReady ? "#e9c66e" : "#b9b498";
    context.fill();
    context.fillStyle = "#fff4d6";
    context.font = "700 10px sans-serif";
    context.fillText(goalReady ? "BLOOM" : `${plantedSeeds}/${activeLevel.requiredPlants}`, x + 7, y - 77 + wave * 0.4);
  }

  function drawWind(time) {
    if (!activeLevel.wind) return;
    const direction = getWindDirection();
    context.strokeStyle = "rgb(255 255 255 / 55%)";
    context.lineWidth = 2;
    for (let index = 0; index < 8; index += 1) {
      const cycle = camera.viewportWidth + 180;
      const offset = (index * 137 + time * direction * 72 + cycle) % cycle;
      const x = camera.x + offset - 90;
      const y = 175 + (index % 4) * 52 + Math.sin(time * 2 + index) * 9;
      context.beginPath();
      context.moveTo(x, y);
      context.quadraticCurveTo(x + direction * 12, y - 4, x + direction * 25, y);
      context.stroke();
      context.beginPath();
      context.ellipse(x + direction * 25, y, 4, 2, direction * 0.4, 0, Math.PI * 2);
      context.fillStyle = "#b5ce78";
      context.fill();
    }
  }

  function drawParticles() {
    particles.forEach((particle) => {
      const opacity = Math.max(0, particle.life / particle.maxLife);
      context.globalAlpha = opacity;
      context.fillStyle = particle.color;
      context.beginPath();
      if (particle.type === "leaf") {
        context.ellipse(particle.x, particle.y, particle.size, particle.size * 0.55, particle.rotation, 0, Math.PI * 2);
      } else {
        context.arc(particle.x, particle.y, particle.size * opacity, 0, Math.PI * 2);
      }
      context.fill();
    });
    context.globalAlpha = 1;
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
    sky.addColorStop(0, activeLevel.theme.sky[0]);
    sky.addColorStop(0.58, activeLevel.theme.sky[1]);
    sky.addColorStop(1, activeLevel.theme.sky[2]);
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
    drawRocks();
    drawPlatforms();

    const windLean = activeLevel.wind ? getWindDirection() * activeLevel.wind.intensity * 0.0008 : 0;
    for (let x = Math.floor(camera.x / 620) * 620 - 250; x < camera.x + camera.viewportWidth + 260; x += 620) {
      drawBroadTree(x, groundYAt(x), 0.72 + (Math.sin(x) + 1) * 0.06, windLean + Math.sin(time * (activeLevel.wind ? 1.8 : 1) + x * 0.01) * 0.018);
    }

    const visiblePlantingSpots = plantingSpots.length
      ? plantingSpots
      : activeLevel.plantingPositions.map((x) => ({ x, planted: false }));
    visiblePlantingSpots.forEach((spot, index) => {
      drawFertileArea(spot.x, time + index);
    });

    for (let x = Math.floor(camera.x / 120) * 120; x < camera.x + camera.viewportWidth + 80; x += 120) {
      const phase = Math.abs(Math.sin(x * 0.13)) * 3;
      drawFlower(x + 28, groundYAt(x + 28) - 5, 3.5, phase);
      drawFlower(x + 62, groundYAt(x + 62) - 4, 2.7, phase + 1.4);
    }

    drawSeedItems(time);
    drawSeedDrops();
    if (gameState !== GAME_STATE.MENU) drawGoal();
    drawWind(time);
    drawPlayer(time);
    drawParticles();
  }

  // =========================================================================
  // 6. HUD, Particles & Audio
  // =========================================================================
  function updateHud() {
    hudLevel.textContent = `LEVEL ${levelIndex + 1} · ${activeLevel.name}`;
    hudSeeds.textContent = `${carriedSeeds} carried · ${seedsCollected} found`;
    hudPlanted.textContent = `${plantedSeeds}/${activeLevel.requiredPlants}`;
    hudLives.textContent = String(lives);
    hudScore.textContent = String(score);
    hudTimer.hidden = timeRemaining === null;
    if (timeRemaining !== null) {
      hudTimer.textContent = `${Math.ceil(timeRemaining)}s`;
      hudTimer.dataset.urgent = String(timeRemaining <= 20);
    } else {
      hudTimer.dataset.urgent = "false";
    }
    pauseButton.textContent = gameState === GAME_STATE.PAUSED ? "RESUME" : "PAUSE";

    const objective = plantedSeeds >= activeLevel.requiredPlants
      ? "All patches planted — reach the BLOOM marker."
      : `Collect seeds and plant ${activeLevel.requiredPlants} in the marked patches.`;
    hudObjective.textContent = objective;

    hudWind.hidden = !activeLevel.wind;
    if (activeLevel.wind) {
      const arrow = getWindDirection() < 0 ? "←" : "→";
      const force = activeLevel.wind.intensity > 45 ? "strong" : "gentle";
      let windText = `Wind ${arrow} · ${force}`;
      if (activeLevel.wind.changesEvery && levelTime > 0) {
        const windUntilFlip = activeLevel.wind.changesEvery - (levelTime % activeLevel.wind.changesEvery);
        if (windUntilFlip <= 4) {
          windText += ` · shifts in ${Math.ceil(windUntilFlip)}s`;
        }
      }
      hudWind.textContent = windText;
    }

    hudShift.hidden = true;
    if (activeLevel.shiftPeriod) {
      const phase = levelTime % activeLevel.shiftPeriod;
      const untilShift = activeLevel.shiftPeriod - phase;
      if (levelTime > 0 && (phase < 1 || untilShift <= 4)) {
        hudShift.hidden = false;
        hudShift.textContent = phase < 1 ? "Platforms shifting!" : `Terrain shifts in ${Math.ceil(untilShift)}s`;
      }
    }

    hudFeedback.textContent = feedbackText;
    const nearbySpot = getNearbyUnplantedSpot();
    plantButton.disabled = !(gameState === GAME_STATE.PLAYING && player.onGround && nearbySpot && carriedSeeds > 0);
  }

  function showFeedback(message, duration) {
    feedbackText = message;
    feedbackTime = duration || 2;
    updateHud();
  }

  function spawnParticles(x, y, count, color, type) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count;
      const speed = 35 + (index % 3) * 18;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        life: 0.75,
        maxLife: 0.75,
        color,
        size: 2 + (index % 3),
        rotation: angle,
        type: type || "spark",
      });
    }
  }

  function updateParticles(deltaSeconds) {
    for (let index = seedDrops.length - 1; index >= 0; index -= 1) {
      const drop = seedDrops[index];
      drop.elapsed += deltaSeconds;
      if (drop.elapsed >= drop.duration) {
        if (drop.onComplete) drop.onComplete();
        seedDrops.splice(index, 1);
      }
    }
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= deltaSeconds;
      particle.x += particle.vx * deltaSeconds;
      particle.y += particle.vy * deltaSeconds;
      particle.vy += 90 * deltaSeconds;
      particle.rotation += deltaSeconds * 2;
      if (particle.life <= 0) particles.splice(index, 1);
    }
  }

  function playTone(frequency, duration, waveform, volume) {
    if (!audioContext || !masterGain || audioMuted || audioVolume === 0) return;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = waveform || "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(volume || 0.18, now + 0.025);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  function playMusicNote() {
    if (gameState !== GAME_STATE.PLAYING) return;
    const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
    playTone(notes[musicBeat % notes.length], 0.42, "sine", 0.12);
    if (musicBeat % 4 === 0) playTone(notes[(musicBeat + 2) % notes.length] / 2, 0.7, "triangle", 0.07);
    musicBeat += 1;
  }

  function ensureAudio() {
    if (audioContext) return true;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      audioToggle.disabled = true;
      audioToggle.textContent = "AUDIO UNAVAILABLE";
      return false;
    }

    audioContext = new AudioContextConstructor();
    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
    updateAudioSettings();
    if (audioContext.state === "suspended") {
      audioContext.resume().catch((error) => console.error("Could not resume game audio.", error));
    }
    if (musicTimer === null) {
      playMusicNote();
      musicTimer = window.setInterval(playMusicNote, 620);
    }
    return true;
  }

  function updateAudioSettings() {
    if (masterGain && audioContext) {
      const gain = audioMuted ? 0 : audioVolume * 0.32;
      masterGain.gain.setTargetAtTime(gain, audioContext.currentTime, 0.03);
    }
    audioToggle.textContent = audioMuted ? "SOUND OFF" : "SOUND ON";
    audioToggle.setAttribute("aria-pressed", String(audioMuted));
  }

  function checkSeedCollection(deltaSeconds) {
    const playerRect = getPlayerRect();

    seedItems.forEach((seed) => {
      if (seed.collected) {
        seed.effectTime += deltaSeconds;
        return;
      }
      if (seed.pickupCooldown > 0) {
        seed.pickupCooldown = Math.max(0, seed.pickupCooldown - deltaSeconds);
        return;
      }
      const seedY = getSeedY(seed, elapsedTime);
      const closestX = clamp(seed.x, playerRect.x, playerRect.x + playerRect.width);
      const closestY = clamp(seedY, playerRect.y, playerRect.y + playerRect.height);
      const dx = seed.x - closestX;
      const dy = seedY - closestY;
      if (dx * dx + dy * dy > 15 * 15) return;

      seed.collected = true;
      seed.effectTime = 0;
      carriedSeeds += 1;
      if (!seed.dropped) {
        seedsCollected += 1;
        score += 100;
      }
      spawnParticles(seed.x, seedY, 10, "#f5d274", "spark");
      playTone(659.25 + Math.min(carriedSeeds - 1, 4) * 55, 0.18, "sine", 0.2);
      showFeedback(`Seed collected · ${carriedSeeds} carried`, 2);
    });
  }

  function getNearbyUnplantedSpot() {
    return plantingSpots.find((item) => !item.planted && Math.abs(item.x - player.x) <= WORLD_CONFIG.plantRadius) || null;
  }

  function checkSeedDrop() {
    if (!player.dropRequested) return;
    player.dropRequested = false;
    if (carriedSeeds <= 0) {
      showFeedback("No seeds carried to drop.", 1.8);
      return;
    }
    if (!player.onGround || !groundSegmentAt(player.x)) {
      showFeedback("Stand on solid ground to drop a seed.", 1.8);
      return;
    }

    const nearbySpot = getNearbyUnplantedSpot();
    if (nearbySpot) {
      player.plantRequested = true;
      return;
    }

    const candidateX = clamp(player.x + player.facing * 26, 20, camera.worldWidth - 20);
    const dropX = groundSegmentAt(candidateX) ? candidateX : player.x;
    carriedSeeds -= 1;
    seedDrops.push({
      startX: player.x,
      startY: player.y + 22,
      targetX: dropX,
      targetY: groundYAt(dropX) - 43,
      elapsed: 0,
      duration: 0.24,
      onComplete: () => {
        seedItems.push({
          id: `seed-drop-${Date.now()}-${seedItems.length}`,
          x: dropX,
          phase: 0,
          collected: false,
          effectTime: 0,
          pickupCooldown: 0.85,
          dropped: true,
        });
      },
    });
    playTone(440, 0.14, "sine", 0.12);
    showFeedback(`Seed placed on the trail · ${carriedSeeds} carried`, 2);
    updateHud();
  }

  function checkPlanting() {
    if (!player.plantRequested) return;
    player.plantRequested = false;
    if (!player.onGround) {
      showFeedback("Land beside a fertile patch to plant.", 2);
      return;
    }
    const spot = getNearbyUnplantedSpot();
    if (!spot) {
      showFeedback("Stand by a fertile patch to plant.", 2);
      return;
    }
    if (carriedSeeds === 0) {
      showFeedback("Collect a seed before planting.", 2);
      return;
    }

    spot.planted = true;
    carriedSeeds -= 1;
    plantedSeeds += 1;
    score += 250;
    checkpointX = spot.x;
    seedDrops.push({
      startX: player.x,
      startY: player.y + 22,
      targetX: spot.x,
      targetY: groundYAt(spot.x) - 6,
      elapsed: 0,
      duration: 0.22,
      onComplete: () => {
        spawnParticles(spot.x, groundYAt(spot.x) - 8, 14, "#9acb69", "leaf");
      },
    });
    playTone(523.25, 0.28, "triangle", 0.18);
    playTone(783.99, 0.38, "sine", 0.12);
    showFeedback(`A new sprout took root · ${plantedSeeds}/${activeLevel.requiredPlants}`, 2.8);
    updateHud();
  }

  function completeLevel() {
    const goalY = groundYAt(activeLevel.goalX);
    const lifeBonus = lives * 50;
    const timeBonus = timeRemaining !== null ? Math.round(timeRemaining * 2) : 0;
    score += lifeBonus + timeBonus;
    spawnParticles(activeLevel.goalX + 16, goalY - 72, 18, "#f5d274", "spark");
    spawnParticles(activeLevel.goalX + 16, goalY - 46, 14, "#9acb69", "leaf");
    if (levelIndex === LEVELS.length - 1) {
      updateGameState(GAME_STATE.VICTORY);
      playTone(523.25, 0.25, "triangle", 0.14);
      playTone(659.25, 0.35, "sine", 0.14);
      playTone(783.99, 0.55, "triangle", 0.18);
      return;
    }
    playTone(587.33, 0.22, "triangle", 0.14);
    playTone(880, 0.35, "sine", 0.14);
    updateGameState(GAME_STATE.LEVEL_COMPLETE);
  }

  function checkLevelGoal() {
    if (
      plantedSeeds >= activeLevel.requiredPlants
      && player.x + PLAYER_CONFIG.width / 2 >= activeLevel.goalX
    ) {
      completeLevel();
    }
  }

  function loseLife() {
    lives -= 1;
    resetPlayerState(checkpointX, player.facing);
    positionCamera(player.x);
    playTone(164.81, 0.35, "triangle", 0.18);
    if (lives <= 0) {
      updateGameState(GAME_STATE.GAME_OVER);
    } else {
      showFeedback(`Back to the trail · ${lives} ${lives === 1 ? "life" : "lives"} left`, 2.8);
      updateHud();
    }
  }

  // =========================================================================
  // 7. Game State & Loop
  // =========================================================================
  function updateGameState(nextState) {
    gameState = nextState;
    gameShell.dataset.state = nextState.toLowerCase();
    gameMessage.dataset.state = nextState.toLowerCase();
    if (nextState === GAME_STATE.MENU) {
      seedItems.length = 0;
      seedDrops.length = 0;
      plantingSpots.length = 0;
      platformItems.length = 0;
      particles.length = 0;
    }
    welcomeCard.hidden = nextState !== GAME_STATE.MENU;
    gameMessage.hidden = nextState === GAME_STATE.MENU || nextState === GAME_STATE.PLAYING;
    gameHud.hidden = nextState !== GAME_STATE.PLAYING && nextState !== GAME_STATE.PAUSED;
    resumeButton.hidden = nextState !== GAME_STATE.PAUSED;
    restartButton.hidden = nextState !== GAME_STATE.PAUSED && nextState !== GAME_STATE.GAME_OVER && nextState !== GAME_STATE.VICTORY;
    nextLevelButton.hidden = nextState !== GAME_STATE.LEVEL_COMPLETE;
    menuButton.hidden = nextState !== GAME_STATE.PAUSED
      && nextState !== GAME_STATE.GAME_OVER
      && nextState !== GAME_STATE.LEVEL_COMPLETE
      && nextState !== GAME_STATE.VICTORY;

    if (nextState !== GAME_STATE.PLAYING) {
      pressedKeys.clear();
      player.jumpRequested = false;
      player.jumpBufferTimer = 0;
      player.plantRequested = false;
      player.dropRequested = false;
      touchControlButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    }

    const messages = {
      [GAME_STATE.PLAYING]: {
        kicker: "ADVENTURE BEGINS",
        title: activeLevel.name,
        copy: "Move with A/D or the arrow keys. Space jumps; E plants a seed.",
        hint: "ARROWS / A D MOVE · SPACE JUMP · E PLANTS · P PAUSE",
      },
      [GAME_STATE.PAUSED]: {
        kicker: "TAKE YOUR TIME",
        title: "Journey paused.",
        copy: "Resume when you are ready, or restart this level.",
        hint: "PRESS P OR ESC TO RESUME",
      },
      [GAME_STATE.GAME_OVER]: {
        kicker: "EVERY ENDING IS A BEGINNING",
        title: "The trail goes on.",
        copy: `${timeRemaining === 0 ? "The objective timer ran out. Try another route." : "You ran out of trail lives. Give it another try."} Score: ${score}.`,
        hint: "RESTART THE LEVEL OR RETURN TO THE MENU",
      },
      [GAME_STATE.LEVEL_COMPLETE]: {
        kicker: "A NEW BEGINNING",
        title: "This patch is blooming.",
        copy: `${activeLevel.name} is complete. Score: ${score}. Continue to the next journey.`,
        hint: "LEVEL COMPLETE",
      },
      [GAME_STATE.VICTORY]: {
        kicker: "A WORLD IN BLOOM",
        title: "Nature's Final Journey",
        copy: `You helped new life take root across every region. Final Score: ${score}.`,
        hint: "THE JOURNEY IS COMPLETE",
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

    if (nextState === GAME_STATE.PLAYING || nextState === GAME_STATE.PAUSED) updateHud();
  }

  function startLevel(index, keepScore = false) {
    levelIndex = clamp(index, 0, LEVELS.length - 1);
    activeLevel = LEVELS[levelIndex];
    camera.worldWidth = Math.max(activeLevel.worldWidth, camera.viewportWidth);
    seedItems.length = 0;
    activeLevel.seedPositions.forEach((entry, seedIndex) => {
      const config = typeof entry === "number" ? { x: entry } : entry;
      seedItems.push({
        id: `seed-${seedIndex}`,
        x: config.x,
        y: config.y,
        phase: seedIndex * 1.7,
        collected: false,
        effectTime: 0,
        pickupCooldown: 0,
        dropped: false,
      });
    });
    plantingSpots.length = 0;
    activeLevel.plantingPositions.forEach((x, spotIndex) => {
      plantingSpots.push({ id: `patch-${spotIndex}`, x, planted: false });
    });
    platformItems.length = 0;
    activeLevel.platforms.forEach((platform) => {
      platformItems.push({
        ...platform,
        baseX: platform.x,
        baseY: platform.y,
        previousX: platform.x,
        previousY: platform.y,
        deltaX: 0,
        deltaY: 0,
        type: "platform",
        active: true,
      });
    });
    particles.length = 0;
    seedDrops.length = 0;
    levelTime = 0;
    timeRemaining = activeLevel.timeLimit;
    carriedSeeds = 0;
    seedsCollected = 0;
    plantedSeeds = 0;
    lives = 3;
    if (!keepScore) score = 0;
    checkpointX = activeLevel.startX;
    feedbackText = "";
    feedbackTime = 0;
    resetPlayerState(activeLevel.startX, 1);
    levelSelect.value = String(levelIndex);
    positionCamera(player.x);
    updateGameState(GAME_STATE.PLAYING);
    if (activeLevel.introHint) showFeedback(activeLevel.introHint, 3.6);
    updateHud();
    ensureAudio();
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
      levelTime += deltaSeconds;
      if (timeRemaining !== null) {
        timeRemaining = Math.max(0, timeRemaining - deltaSeconds);
        if (timeRemaining === 0) {
          updateGameState(GAME_STATE.GAME_OVER);
          playTone(130.81, 0.6, "triangle", 0.2);
        }
      }

      if (gameState === GAME_STATE.PLAYING) {
        updatePlatforms();
        updatePlayer(deltaSeconds);
        updateParticles(deltaSeconds);
        feedbackTime = Math.max(0, feedbackTime - deltaSeconds);
        if (feedbackTime === 0) feedbackText = "";
        positionCamera(player.x);
        updateHud();
      }
    }

    drawLandscape(elapsedTime);
    window.requestAnimationFrame(frame);
  }

  // =========================================================================
  // 8. Input & Initialization
  // =========================================================================
  function bindInput() {
    document.querySelector("#start-button").addEventListener("click", () => {
      startLevel(Number(levelSelect.value));
    });

    levelSelect.addEventListener("change", () => {
      if (gameState !== GAME_STATE.MENU) return;
      levelIndex = clamp(Number(levelSelect.value), 0, LEVELS.length - 1);
      activeLevel = LEVELS[levelIndex];
      camera.worldWidth = Math.max(activeLevel.worldWidth, camera.viewportWidth);
      positionCamera(camera.worldWidth / 2);
      drawLandscape(elapsedTime);
    });

    menuButton.addEventListener("click", () => {
      updateGameState(GAME_STATE.MENU);
    });

    resumeButton.addEventListener("click", () => updateGameState(GAME_STATE.PLAYING));
    restartButton.addEventListener("click", () => startLevel(levelIndex));
    nextLevelButton.addEventListener("click", () => startLevel(levelIndex + 1, true));
    pauseButton.addEventListener("click", () => {
      if (gameState === GAME_STATE.PLAYING) updateGameState(GAME_STATE.PAUSED);
      else if (gameState === GAME_STATE.PAUSED) updateGameState(GAME_STATE.PLAYING);
    });
    plantButton.addEventListener("click", () => {
      if (gameState === GAME_STATE.PLAYING) player.plantRequested = true;
    });

    audioToggle.addEventListener("click", () => {
      ensureAudio();
      audioMuted = !audioMuted;
      updateAudioSettings();
    });
    volumeControl.addEventListener("input", () => {
      audioVolume = Number(volumeControl.value) / 100;
      if (!audioContext && audioVolume > 0) ensureAudio();
      updateAudioSettings();
    });

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      const movementKey = ["arrowleft", "arrowright", "a", "d"].includes(key);
      if (gameState === GAME_STATE.PLAYING && movementKey) pressedKeys.add(key);

      if ((key === " " || key === "arrowup" || key === "w") && !event.repeat && gameState === GAME_STATE.PLAYING) {
        player.jumpRequested = true;
      }
      if (key === "e" && !event.repeat && gameState === GAME_STATE.PLAYING) {
        player.plantRequested = true;
      }
      if (key === "q" && !event.repeat && gameState === GAME_STATE.PLAYING) {
        player.dropRequested = true;
      }

      if (!event.repeat && (key === "escape" || key === "p")) {
        if (gameState === GAME_STATE.PLAYING) {
          updateGameState(GAME_STATE.PAUSED);
        } else if (gameState === GAME_STATE.PAUSED) {
          updateGameState(GAME_STATE.PLAYING);
        }
      }

      if (gameState === GAME_STATE.PLAYING && ["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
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
        } else if (action === "plant") {
          player.plantRequested = true;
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
        } else if (action === "plant") {
          player.plantRequested = true;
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
