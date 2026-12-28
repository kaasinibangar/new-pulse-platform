const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudBpm = document.getElementById("hud-bpm");
const hudScore = document.getElementById("hud-score");
const hudCombo = document.getElementById("hud-combo");
const beatIndicator = document.getElementById("beat-indicator");
const beatBarFill = document.getElementById("beat-bar-fill");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayBtn = document.getElementById("overlay-btn");

document.getElementById("btn-prev").addEventListener("click", () => loadLevel(Math.max(0, state.levelIndex - 1)));
document.getElementById("btn-next").addEventListener("click", () => loadLevel(Math.min(LEVELS.length - 1, state.levelIndex + 1)));
document.getElementById("btn-restart").addEventListener("click", () => loadLevel(state.levelIndex));
document.getElementById("btn-bpm-down").addEventListener("click", () => beatController.setBpm(beatController.bpm - 5));
document.getElementById("btn-bpm-up").addEventListener("click", () => beatController.setBpm(beatController.bpm + 5));

const PHYSICS = {
  gravity: 1650,
  moveSpeed: 310,
  groundAccel: 2400,
  groundDecel: 2600,
  airAccel: 1700,
  airDecel: 900,
  jumpVelocity: -620,
  maxFallSpeed: 900,
};

const LEVELS = [
  {
    name: "Level 1 - Warmup Pulse",
    bpm: 88,
    spawn: { x: 60, y: 420 },
    goal: { x: 870, y: 380, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 280, h: 60 },
      { x: 340, y: 440, w: 180, h: 24 },
      { x: 580, y: 410, w: 170, h: 24 },
      { x: 800, y: 440, w: 160, h: 100 },
    ],
    spikes: [{ x: 420, y: 422, w: 28, h: 18 }],
    movers: [],
  },
  {
    name: "Level 2 - Steady Rhythm",
    bpm: 94,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 320, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 220, h: 60 },
      { x: 270, y: 430, w: 140, h: 22 },
      { x: 470, y: 380, w: 150, h: 22 },
      { x: 680, y: 380, w: 280, h: 160 },
    ],
    spikes: [
      { x: 530, y: 362, w: 28, h: 18 },
      { x: 740, y: 362, w: 28, h: 18 },
    ],
    movers: [],
  },
  {
    name: "Level 3 - Gentle Sync",
    bpm: 100,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 260, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 200, h: 60 },
      { x: 260, y: 430, w: 120, h: 22 },
      { x: 440, y: 380, w: 120, h: 22 },
      { x: 620, y: 330, w: 130, h: 22 },
      { x: 810, y: 320, w: 150, h: 220 },
    ],
    spikes: [{ x: 675, y: 312, w: 28, h: 18 }],
    movers: [{ x: 380, y: 340, w: 24, h: 24, axis: "y", range: 45, speed: 2.2 }],
  },
  {
    name: "Level 4 - Neon Drift",
    bpm: 108,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 240, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 180, h: 60 },
      { x: 240, y: 430, w: 110, h: 20 },
      { x: 420, y: 370, w: 120, h: 20 },
      { x: 610, y: 320, w: 120, h: 20 },
      { x: 800, y: 300, w: 160, h: 240 },
    ],
    spikes: [
      { x: 280, y: 412, w: 28, h: 18 },
      { x: 650, y: 302, w: 28, h: 18 },
    ],
    movers: [{ x: 480, y: 320, w: 26, h: 26, axis: "x", range: 60, speed: 2.6 }],
  },
  {
    name: "Level 5 - Double Beat",
    bpm: 114,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 200, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 170, h: 60 },
      { x: 230, y: 420, w: 100, h: 20 },
      { x: 390, y: 360, w: 100, h: 20 },
      { x: 550, y: 300, w: 100, h: 20 },
      { x: 720, y: 260, w: 240, h: 280 },
    ],
    spikes: [
      { x: 425, y: 342, w: 28, h: 18 },
      { x: 780, y: 242, w: 28, h: 18 },
    ],
    movers: [{ x: 630, y: 250, w: 26, h: 26, axis: "y", range: 55, speed: 3.0 }],
  },
  {
    name: "Level 6 - Synth Step",
    bpm: 120,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 400, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 160, h: 60 },
      { x: 220, y: 420, w: 95, h: 20 },
      { x: 375, y: 350, w: 95, h: 20 },
      { x: 530, y: 400, w: 110, h: 20 },
      { x: 710, y: 460, w: 250, h: 80 },
    ],
    spikes: [
      { x: 250, y: 402, w: 28, h: 18 },
      { x: 570, y: 382, w: 28, h: 18 },
      { x: 770, y: 442, w: 28, h: 18 },
    ],
    movers: [{ x: 410, y: 290, w: 26, h: 26, axis: "y", range: 50, speed: 3.2 }],
  },
  {
    name: "Level 7 - Crossfade",
    bpm: 126,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 220, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 150, h: 60 },
      { x: 210, y: 420, w: 90, h: 20 },
      { x: 360, y: 360, w: 90, h: 20 },
      { x: 510, y: 300, w: 90, h: 20 },
      { x: 660, y: 280, w: 90, h: 20 },
      { x: 810, y: 280, w: 150, h: 260 },
    ],
    spikes: [
      { x: 390, y: 342, w: 28, h: 18 },
      { x: 690, y: 262, w: 28, h: 18 },
    ],
    movers: [
      { x: 280, y: 360, w: 24, h: 24, axis: "x", range: 55, speed: 3.4 },
      { x: 580, y: 240, w: 24, h: 24, axis: "y", range: 55, speed: 3.4 },
    ],
  },
  {
    name: "Level 8 - Overdrive",
    bpm: 132,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 180, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 140, h: 60 },
      { x: 200, y: 410, w: 85, h: 20 },
      { x: 340, y: 340, w: 85, h: 20 },
      { x: 480, y: 280, w: 85, h: 20 },
      { x: 630, y: 240, w: 95, h: 20 },
      { x: 790, y: 240, w: 170, h: 300 },
    ],
    spikes: [
      { x: 228, y: 392, w: 28, h: 18 },
      { x: 508, y: 262, w: 28, h: 18 },
      { x: 660, y: 222, w: 28, h: 18 },
    ],
    movers: [{ x: 380, y: 280, w: 26, h: 26, axis: "y", range: 60, speed: 3.8 }],
  },
  {
    name: "Level 9 - Hyper Pulse",
    bpm: 138,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 160, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 130, h: 60 },
      { x: 190, y: 410, w: 80, h: 20 },
      { x: 330, y: 340, w: 80, h: 20 },
      { x: 470, y: 270, w: 80, h: 20 },
      { x: 610, y: 220, w: 85, h: 20 },
      { x: 760, y: 220, w: 200, h: 320 },
    ],
    spikes: [
      { x: 215, y: 392, w: 28, h: 18 },
      { x: 355, y: 322, w: 28, h: 18 },
      { x: 635, y: 202, w: 28, h: 18 },
    ],
    movers: [
      { x: 400, y: 280, w: 26, h: 26, axis: "x", range: 65, speed: 4.0 },
      { x: 710, y: 170, w: 26, h: 26, axis: "y", range: 55, speed: 4.0 },
    ],
  },
  {
    name: "Level 10 - Final Encore",
    bpm: 145,
    spawn: { x: 50, y: 420 },
    goal: { x: 880, y: 150, w: 38, h: 60 },
    platforms: [
      { x: 0, y: 480, w: 130, h: 60 },
      { x: 185, y: 410, w: 78, h: 20 },
      { x: 320, y: 340, w: 78, h: 20 },
      { x: 460, y: 270, w: 78, h: 20 },
      { x: 600, y: 210, w: 78, h: 20 },
      { x: 745, y: 210, w: 215, h: 330 },
    ],
    spikes: [
      { x: 208, y: 392, w: 28, h: 18 },
      { x: 344, y: 322, w: 28, h: 18 },
      { x: 484, y: 252, w: 28, h: 18 },
      { x: 790, y: 192, w: 28, h: 18 },
    ],
    movers: [
      { x: 260, y: 340, w: 26, h: 26, axis: "y", range: 55, speed: 4.2 },
      { x: 540, y: 210, w: 26, h: 26, axis: "x", range: 60, speed: 4.4 },
    ],
  },
];

const keys = new Set();

const state = {
  levelIndex: 0,
  score: 0,
  combo: 0,
  paused: false,
  elapsed: 0,
  beatTimer: 0,
  beatPulse: 0,
  player: {
    x: 60,
    y: 420,
    w: 28,
    h: 36,
    vx: 0,
    vy: 0,
    onGround: false,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
  },
  timingFeedback: {
    text: "",
    color: "#5eead4",
    timer: 0,
  },
};

const beatController = {
  bpm: 88,
  timer: 0,
  pulse: 0,
  setBpm(newBpm) {
    this.bpm = Math.max(60, Math.min(180, newBpm));
    hudBpm.textContent = String(this.bpm);
  },
  reset(bpm) {
    this.timer = 0;
    this.pulse = 0;
    this.setBpm(bpm);
    beatBarFill.style.width = "0%";
  },
  getInterval() {
    return 60 / this.bpm;
  },
  distanceToBeat() {
    const interval = this.getInterval();
    return Math.min(this.timer, interval - this.timer);
  },
  update(dt) {
    const interval = this.getInterval();
    this.timer += dt;
    if (this.timer >= interval) {
      this.timer -= interval;
      this.pulse = 1;
      beatIndicator.classList.add("pulse");
      setTimeout(() => beatIndicator.classList.remove("pulse"), 90);
    }
    this.pulse = Math.max(0, this.pulse - dt * 3.5);
    const progress = Math.min(100, (this.timer / interval) * 100);
    beatBarFill.style.width = `${progress.toFixed(1)}%`;
  },
};

function loadLevel(index) {
  state.levelIndex = index;
  state.paused = false;
  state.combo = 0;
  overlay.classList.add("hidden");

  const lvl = LEVELS[index];
  state.player.x = lvl.spawn.x;
  state.player.y = lvl.spawn.y;
  state.player.vx = 0;
  state.player.vy = 0;
  state.player.onGround = false;
  state.player.coyoteTimer = 0;
  state.player.jumpBufferTimer = 0;
  state.timingFeedback.timer = 0;
  beatController.reset(lvl.bpm);

  hudLevel.textContent = `${index + 1} / ${LEVELS.length}`;
  hudScore.textContent = String(state.score);
  hudCombo.textContent = `${state.combo}x`;
}

function showOverlay(title, subtitle, btnLabel, action) {
  state.paused = true;
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  overlayBtn.textContent = btnLabel;
  overlayBtn.onclick = action;
  overlay.classList.remove("hidden");
}

function aabb(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function isEarlyLevel() {
  return state.levelIndex < 3;
}

function executeJump() {
  state.player.vy = PHYSICS.jumpVelocity;
  state.player.onGround = false;
  state.player.coyoteTimer = 0;
  state.player.jumpBufferTimer = 0;

  const distToBeat = beatController.distanceToBeat();
  const beatWindow = isEarlyLevel() ? 0.2 : 0.14;

  if (distToBeat <= beatWindow) {
    state.combo += 1;
    state.score += 50 * state.combo;
    state.timingFeedback = { text: "PERFECT", color: "#5eead4", timer: 0.55 };
  } else {
    state.combo = 0;
    state.score += 10;
    if (isEarlyLevel()) {
      state.timingFeedback = { text: "GOOD", color: "#93c5fd", timer: 0.4 };
    }
  }
  hudScore.textContent = String(state.score);
  hudCombo.textContent = `${state.combo}x`;
}

function handleJump() {
  if (state.paused) return;
  const canJump = state.player.onGround || (isEarlyLevel() && state.player.coyoteTimer > 0);
  if (canJump) {
    executeJump();
  } else if (isEarlyLevel()) {
    state.player.jumpBufferTimer = 0.12;
  }
}

window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space", " "].includes(e.key)) {
    e.preventDefault();
  }
  keys.add(e.key.toLowerCase());
  if (e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
    handleJump();
  }
  if (e.key.toLowerCase() === "r") {
    loadLevel(state.levelIndex);
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});

function update(dt) {
  if (state.paused) return;

  const lvl = LEVELS[state.levelIndex];
  state.elapsed += dt;
  beatController.update(dt);
  state.beatPulse = beatController.pulse;
  if (state.timingFeedback.timer > 0) {
    state.timingFeedback.timer = Math.max(0, state.timingFeedback.timer - dt);
  }

  const p = state.player;
  if (p.onGround) {
    p.coyoteTimer = isEarlyLevel() ? 0.12 : 0;
  } else {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }
  if (p.jumpBufferTimer > 0) {
    p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
  }
  const moveLeft = keys.has("a") || keys.has("arrowleft");
  const moveRight = keys.has("d") || keys.has("arrowright");

  const targetVx = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
  const desiredVx = targetVx * PHYSICS.moveSpeed;
  const accel = p.onGround ? PHYSICS.groundAccel : PHYSICS.airAccel;
  const decel = p.onGround ? PHYSICS.groundDecel : PHYSICS.airDecel;

  if (targetVx !== 0) {
    if (p.vx < desiredVx) {
      p.vx = Math.min(desiredVx, p.vx + accel * dt);
    } else if (p.vx > desiredVx) {
      p.vx = Math.max(desiredVx, p.vx - accel * dt);
    }
  } else {
    if (p.vx > 0) {
      p.vx = Math.max(0, p.vx - decel * dt);
    } else if (p.vx < 0) {
      p.vx = Math.min(0, p.vx + decel * dt);
    }
  }

  p.vy = Math.min(PHYSICS.maxFallSpeed, p.vy + PHYSICS.gravity * dt);

  p.x += p.vx * dt;
  if (p.x < 0) {
    p.x = 0;
    p.vx = 0;
  } else if (p.x > canvas.width - p.w) {
    p.x = canvas.width - p.w;
    p.vx = 0;
  }

  p.y += p.vy * dt;
  p.onGround = false;

  for (const plat of lvl.platforms) {
    if (aabb(p, plat)) {
      if (p.vy >= 0 && p.y + p.h - p.vy * dt <= plat.y + 8) {
        p.y = plat.y - p.h;
        p.vy = 0;
        p.onGround = true;
        if (isEarlyLevel() && p.jumpBufferTimer > 0) {
          executeJump();
        }
      }
    }
  }

  for (const spike of lvl.spikes) {
    if (aabb(p, spike)) {
      loadLevel(state.levelIndex);
      return;
    }
  }

  for (const mover of lvl.movers) {
    const offset = Math.sin(state.elapsed * mover.speed) * mover.range;
    const box = {
      x: mover.x + (mover.axis === "x" ? offset : 0),
      y: mover.y + (mover.axis === "y" ? offset : 0),
      w: mover.w,
      h: mover.h,
    };
    if (aabb(p, box)) {
      loadLevel(state.levelIndex);
      return;
    }
  }

  if (p.y > canvas.height + 60) {
    loadLevel(state.levelIndex);
    return;
  }

  if (aabb(p, lvl.goal)) {
    state.score += 200;
    hudScore.textContent = String(state.score);
    if (state.levelIndex < LEVELS.length - 1) {
      showOverlay(
        `${lvl.name} Complete!`,
        `Score: ${state.score}`,
        "Next Level",
        () => loadLevel(state.levelIndex + 1)
      );
    } else {
      showOverlay(
        "All 10 Levels Complete!",
        `Final Score: ${state.score}`,
        "Play Again",
        () => {
          state.score = 0;
          loadLevel(0);
        }
      );
    }
  }
}

function draw() {
  const lvl = LEVELS[state.levelIndex];

  ctx.fillStyle = "#060811";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle beat-synced background grid
  ctx.strokeStyle = `rgba(94, 234, 212, ${0.05 + state.beatPulse * 0.08})`;
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Platforms
  for (const plat of lvl.platforms) {
    ctx.fillStyle = "#1d274d";
    ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
    ctx.fillStyle = "#5eead4";
    ctx.fillRect(plat.x, plat.y, plat.w, 4);
  }

  // Spikes
  ctx.fillStyle = "#f43f5e";
  for (const s of lvl.spikes) {
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + s.h);
    ctx.lineTo(s.x + s.w / 2, s.y);
    ctx.lineTo(s.x + s.w, s.y + s.h);
    ctx.closePath();
    ctx.fill();
  }

  // Moving hazards
  ctx.fillStyle = "#fb923c";
  for (const m of lvl.movers) {
    const offset = Math.sin(state.elapsed * m.speed) * m.range;
    const mx = m.x + (m.axis === "x" ? offset : 0);
    const my = m.y + (m.axis === "y" ? offset : 0);
    ctx.fillRect(mx, my, m.w, m.h);
  }

  // Goal
  ctx.fillStyle = "#a855f7";
  ctx.fillRect(lvl.goal.x, lvl.goal.y, lvl.goal.w, lvl.goal.h);
  ctx.strokeStyle = "#e9d5ff";
  ctx.lineWidth = 2;
  ctx.strokeRect(lvl.goal.x, lvl.goal.y, lvl.goal.w, lvl.goal.h);

  // Player
  const p = state.player;
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(p.x + 6, p.y + 8, 6, 6);
  ctx.fillRect(p.x + 16, p.y + 8, 6, 6);

  if (state.timingFeedback.timer > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, state.timingFeedback.timer * 2);
    ctx.fillStyle = state.timingFeedback.color;
    ctx.font = "bold 14px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.timingFeedback.text, p.x + p.w / 2, p.y - 10);
    ctx.restore();
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

loadLevel(0);
requestAnimationFrame(loop);
