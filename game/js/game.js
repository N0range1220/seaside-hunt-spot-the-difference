// Game state and input for Seaside Hunt: countdown pressure, scoring,
// limited hints, mouse and keyboard marking, and staged screenshot states.

import { LEVELS, PANEL_W, PANEL_H, hitTest } from "./levels.js";
import {
  drawScene,
  drawFoundMarkers,
  drawHintRing,
  drawMissMark,
  drawCrosshair,
} from "./scene.js";
import { SoundFX } from "./audio.js";

const FIND_POINTS = 100;
const MISS_POINTS = 25;
const MISS_TIME_PENALTY = 3;
const TIME_BONUS_PER_SECOND = 5;

export class SpotGame {
  constructor(dom) {
    this.dom = dom;
    this.sfx = new SoundFX();
    this.levelIndex = 0;
    this.found = new Set();
    this.popById = new Map();
    this.misses = 0;
    this.score = 0;
    this.hintsLeft = 0;
    this.hintDiff = null;
    this.hintUntil = 0;
    this.missMark = null;
    this.floaters = [];
    this.streak = 0;
    this.lastFindAt = 0;
    this.phase = "start"; // start | playing | clear | failed | finished
    this.timeLeft = 0;
    this.lastTick = 0;
    this.cross = { x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
    this.frozen = false;
    this.bindInput();
  }

  level() {
    return LEVELS[this.levelIndex];
  }

  remaining() {
    return this.level().diffs.length - this.found.size;
  }

  bindInput() {
    for (const cv of [this.dom.cvA, this.dom.cvB]) {
      cv.addEventListener("pointerdown", (ev) => {
        const p = this.toPanel(cv, ev);
        this.cross = { x: p.x, y: p.y, visible: false };
        this.mark(p.x, p.y);
      });
    }
    window.addEventListener("keydown", (ev) => this.onKey(ev));
    this.dom.hintBtn.addEventListener("click", () => this.useHint());
    this.dom.restartBtn.addEventListener("click", () => this.startLevel(this.levelIndex));
    this.dom.muteBtn.addEventListener("click", () => this.toggleMute());
    this.dom.startBtn.addEventListener("click", () => this.startLevel(0));
    this.dom.nextBtn.addEventListener("click", () => this.advance());
    this.dom.retryBtn.addEventListener("click", () => this.startLevel(this.levelIndex));
    for (const btn of this.dom.levelBtns) {
      btn.addEventListener("click", () => this.startLevel(Number(btn.dataset.lv)));
    }
  }

  toPanel(cv, ev) {
    const r = cv.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) * PANEL_W) / r.width,
      y: ((ev.clientY - r.top) * PANEL_H) / r.height,
    };
  }

  onKey(ev) {
    const step = ev.shiftKey ? 24 : 10;
    const k = ev.key;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      this.cross.visible = true;
      if (k === "ArrowLeft") this.cross.x = Math.max(0, this.cross.x - step);
      if (k === "ArrowRight") this.cross.x = Math.min(PANEL_W, this.cross.x + step);
      if (k === "ArrowUp") this.cross.y = Math.max(0, this.cross.y - step);
      if (k === "ArrowDown") this.cross.y = Math.min(PANEL_H, this.cross.y + step);
      ev.preventDefault();
    } else if (k === "Enter" || k === " ") {
      if (this.phase === "playing") {
        this.mark(this.cross.x, this.cross.y);
        ev.preventDefault();
      }
    } else if (k === "h" || k === "H") {
      this.useHint();
    } else if (k === "r" || k === "R") {
      if (this.phase === "playing" || this.phase === "failed") this.startLevel(this.levelIndex);
    } else if (k === "1" || k === "2" || k === "3") {
      this.startLevel(Number(k) - 1);
    }
  }

  toggleMute() {
    this.sfx.enabled = !this.sfx.enabled;
    this.dom.muteBtn.textContent = this.sfx.enabled ? "Sound: On" : "Sound: Off";
    if (this.sfx.enabled) this.sfx.click();
  }

  startLevel(index) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lv = this.level();
    this.found = new Set();
    this.popById = new Map();
    this.misses = 0;
    this.hintsLeft = lv.hints;
    this.hintDiff = null;
    this.missMark = null;
    this.floaters = [];
    this.streak = 0;
    this.lastFindAt = 0;
    this.timeLeft = lv.timeLimit;
    this.phase = "playing";
    this.frozen = false;
    this.lastTick = performance.now();
    this.sfx.ensure();
    this.sfx.click();
    this.showOverlay(null);
    this.setMessage(`Level ${this.levelIndex + 1}: ${lv.name} — find ${lv.diffs.length} differences!`);
    this.syncHud();
  }

  advance() {
    if (this.levelIndex < LEVELS.length - 1) {
      this.startLevel(this.levelIndex + 1);
    } else {
      this.phase = "finished";
      this.showOverlay("finish");
    }
  }

  mark(x, y) {
    if (this.phase !== "playing" || this.frozen) return;
    const hit = hitTest(this.level(), this.found, x, y);
    const now = performance.now();
    if (hit) {
      this.found.add(hit.id);
      this.popById.set(hit.id, now);
      this.streak = now - this.lastFindAt <= 8000 ? this.streak + 1 : 1;
      this.lastFindAt = now;
      const points = FIND_POINTS + Math.min(100, (this.streak - 1) * 25);
      this.score += points;
      this.floaters.push({
        x: hit.x,
        y: hit.y - hit.r,
        text: this.streak > 1 ? `+${points} Combo ×${this.streak}` : `+${points}`,
        born: now,
      });
      this.sfx.find();
      if (this.remaining() === 0) {
        this.clearLevel();
      } else {
        this.setMessage(
          `Found: ${hit.label}. ${this.remaining()} to go.` +
            (this.streak > 1 ? ` Combo ×${this.streak}!` : ""),
        );
      }
    } else {
      this.streak = 0;
      this.misses += 1;
      this.score = Math.max(0, this.score - MISS_POINTS);
      this.timeLeft = Math.max(0, this.timeLeft - MISS_TIME_PENALTY);
      this.missMark = { x, y, born: now };
      this.floaters.push({ x, y: y - 16, text: `-${MISS_TIME_PENALTY}s`, born: now, bad: true });
      this.sfx.miss();
      this.setMessage(`Not there — minus ${MISS_TIME_PENALTY} seconds.`);
      if (this.timeLeft <= 0) this.failLevel();
    }
    this.syncHud();
  }

  useHint() {
    if (this.phase !== "playing" || this.frozen || this.hintsLeft <= 0) return;
    const left = this.level().diffs.filter((d) => !this.found.has(d.id));
    if (!left.length) return;
    this.hintsLeft -= 1;
    this.hintDiff = left[Math.floor(Math.random() * left.length)];
    this.hintUntil = performance.now() + 1800;
    this.sfx.hint();
    this.setMessage(`Hint used — ${this.hintsLeft} left. Watch the dashed ring.`);
    this.syncHud();
  }

  clearLevel() {
    this.phase = "clear";
    const bonus = Math.ceil(this.timeLeft) * TIME_BONUS_PER_SECOND;
    this.score += bonus;
    this.sfx.win();
    const stars = this.misses === 0 ? 3 : this.misses <= 3 ? 2 : 1;
    this.dom.clearTitle.textContent =
      this.levelIndex === LEVELS.length - 1 ? "All Levels Clear!" : "Level Clear!";
    this.dom.clearStars.textContent = "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars);
    this.dom.clearStats.textContent =
      `Time left ${this.fmtTime(this.timeLeft)} · Misses ${this.misses} · Time bonus +${bonus} · Score ${this.score}`;
    this.dom.nextBtn.textContent =
      this.levelIndex === LEVELS.length - 1 ? "Finish" : "Next Level →";
    this.setMessage("All differences found — level clear!");
    this.showOverlay("clear");
    this.syncHud();
  }

  failLevel() {
    this.phase = "failed";
    this.sfx.fail();
    this.dom.failStats.textContent =
      `You found ${this.found.size} of ${this.level().diffs.length}. Score ${this.score}.`;
    this.showOverlay("fail");
    this.syncHud();
  }

  showOverlay(which) {
    this.dom.startOverlay.hidden = which !== "start";
    this.dom.clearOverlay.hidden = which !== "clear";
    this.dom.failOverlay.hidden = which !== "fail";
    this.dom.finishOverlay.hidden = which !== "finish";
    if (which === "finish") {
      this.dom.finishStats.textContent = `Final score ${this.score}. Thanks for playing Seaside Hunt!`;
    }
  }

  setMessage(text) {
    this.dom.msg.textContent = text;
  }

  fmtTime(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  syncHud() {
    const lv = this.level();
    const left = this.remaining();
    this.dom.leftCount.textContent = String(left);
    this.dom.foundCount.textContent = `${this.found.size} / ${lv.diffs.length}`;
    this.dom.dots.textContent =
      "●".repeat(this.found.size) + "○".repeat(left);
    this.dom.missCount.textContent = String(this.misses);
    this.dom.scoreCount.textContent = String(this.score);
    this.dom.hintBtn.textContent = `Hint (${this.hintsLeft})`;
    this.dom.hintBtn.disabled = this.hintsLeft <= 0 || this.phase !== "playing";
    this.dom.levelName.textContent = `Level ${this.levelIndex + 1} · ${lv.name}`;
    for (const btn of this.dom.levelBtns) {
      btn.classList.toggle("on", Number(btn.dataset.lv) === this.levelIndex);
    }
    this.syncTimer();
  }

  syncTimer() {
    const lv = this.level();
    const frac = Math.max(0, Math.min(1, this.timeLeft / lv.timeLimit));
    this.dom.timeText.textContent = this.fmtTime(this.timeLeft);
    this.dom.timeBar.style.width = `${frac * 100}%`;
    const urgent = this.timeLeft <= 20 && this.phase === "playing";
    const warn = this.timeLeft <= 45 && this.phase === "playing";
    this.dom.timeBar.className = "time-fill" + (urgent ? " urgent" : warn ? " warn" : "");
    this.dom.timeText.classList.toggle("urgent", urgent);
  }

  drawPanel(ctx, variant, now) {
    drawScene(ctx, this.level(), variant);
    drawFoundMarkers(ctx, this.level(), this.found, this.popById, now);
    if (this.hintDiff && now < this.hintUntil) drawHintRing(ctx, this.hintDiff, now);
    if (this.missMark) {
      const age = (now - this.missMark.born) / 600;
      if (age < 1) drawMissMark(ctx, this.missMark.x, this.missMark.y, age);
      else this.missMark = null;
    }
    if (this.cross.visible && this.phase === "playing") {
      drawCrosshair(ctx, this.cross.x, this.cross.y);
    }
    this.floaters = this.floaters.filter((f) => now - f.born < 900);
    for (const f of this.floaters) {
      const age = (now - f.born) / 900;
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = `rgba(10,16,40,${0.55 * (1 - age)})`;
      ctx.strokeText(f.text, f.x, f.y - age * 26);
      ctx.fillStyle = f.bad ? `rgba(255,110,110,${1 - age})` : `rgba(60,255,180,${1 - age})`;
      ctx.fillText(f.text, f.x, f.y - age * 26);
    }
  }

  frame(now) {
    if (this.phase === "playing" && !this.frozen) {
      const dt = (now - this.lastTick) / 1000;
      this.lastTick = now;
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.failLevel();
      }
      this.syncTimer();
    } else {
      this.lastTick = now;
    }
    this.drawPanel(this.dom.cvA.getContext("2d"), "A", now);
    this.drawPanel(this.dom.cvB.getContext("2d"), "B", now);
    requestAnimationFrame((t) => this.frame(t));
  }

  run() {
    this.showOverlay("start");
    this.syncHud();
    requestAnimationFrame((t) => this.frame(t));
  }

  // Deterministic staged states for screenshots (?shot=cover|seaside|sunset|win|start).
  applyShot(name) {
    const stage = (levelIndex, foundCount, timeLeft, misses, score, hint) => {
      this.startLevel(levelIndex);
      const lv = this.level();
      const now = performance.now();
      lv.diffs.slice(0, foundCount).forEach((d, i) => {
        this.found.add(d.id);
        this.popById.set(d.id, now - 1000 - i);
      });
      this.timeLeft = timeLeft;
      this.misses = misses;
      this.score = score;
      if (hint) {
        this.hintsLeft = lv.hints - 1;
        this.hintDiff = lv.diffs[foundCount] || null;
        this.hintUntil = now + 60000;
      }
      this.frozen = true;
      this.syncHud();
    };
    if (name === "cover") {
      stage(0, 3, 104, 1, 275, false);
      this.setMessage("Found: The stall awning changed color. 5 to go.");
    } else if (name === "seaside" || name === "park") {
      stage(1, 4, 74, 2, 350, true);
      this.setMessage("Hint used — 2 left. Watch the dashed ring.");
    } else if (name === "sunset") {
      stage(2, 5, 38, 3, 425, false);
      this.setMessage("Found: The big sail changed color. 7 to go — hurry!");
    } else if (name === "win") {
      stage(0, 8, 63, 1, 1090, false);
      this.phase = "clear";
      this.dom.clearTitle.textContent = "Level Clear!";
      this.dom.clearStars.textContent = "★★☆";
      this.dom.clearStats.textContent =
        `Time left ${this.fmtTime(this.timeLeft)} · Misses ${this.misses} · Time bonus +315 · Score ${this.score}`;
      this.dom.nextBtn.textContent = "Next Level →";
      this.setMessage("All differences found — level clear!");
      this.showOverlay("clear");
    } else if (name === "start") {
      this.frozen = true;
      this.showOverlay("start");
    }
  }
}
