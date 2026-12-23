// UI Controller, Web Audio SFX, SaveStore, and Cinematic Lighthouse Victory Animation

window.SoundFX = class SoundFX {
  constructor() {
    this.enabled = true;
    this.ctx = null;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration, type = "sine", gainVal = 0.1, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playTracePoint() { this.playTone(620, 0.08, "sine", 0.08, 860); }
  playBeacon() {
    this.playTone(480, 0.14, "triangle", 0.12, 920);
    setTimeout(() => this.playTone(920, 0.2, "sine", 0.1, 1180), 80);
  }
  playScale() { this.playTone(390, 0.06, "triangle", 0.06, 440); }
  playMode() { this.playTone(500, 0.08, "sine", 0.08, 630); }
  playWin() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.24, "triangle", 0.12), i * 95);
    });
  }
  playGameOver() {
    [300, 240, 175].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.26, "sawtooth", 0.1), i * 130);
    });
  }
};

window.SaveStore = class SaveStore {
  constructor() {
    this.key = "fresnel_pantograph_save_v1";
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) {
        const p = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(15, p.unlockedLevel || 1)),
          completed: p.completed || {},
          bestScores: p.bestScores || {},
          settings: Object.assign({ sound: true, guides: true, shake: true }, p.settings || {})
        };
      }
    } catch (e) {
      // ignore storage errors
    }
    return {
      unlockedLevel: 1,
      completed: {},
      bestScores: {},
      settings: { sound: true, guides: true, shake: true }
    };
  }

  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.data));
    } catch (e) {
      // ignore storage errors
    }
  }

  recordWin(levelId, score) {
    this.data.completed[levelId] = true;
    if (!this.data.bestScores[levelId] || score > this.data.bestScores[levelId]) {
      this.data.bestScores[levelId] = score;
    }
    if (levelId >= this.data.unlockedLevel && levelId < 15) {
      this.data.unlockedLevel = levelId + 1;
    }
    this.save();
  }

  getTotalScore() {
    return Object.values(this.data.bestScores).reduce((s, v) => s + v, 0);
  }

  resetProgress() {
    this.data.unlockedLevel = 1;
    this.data.completed = {};
    this.data.bestScores = {};
    this.save();
  }
};

window.UIController = class UIController {
  constructor(game) {
    this.game = game;
    this.victoryAnimId = null;
    this.bannerTimer = null;
    this.bindDOM();
  }

  bindDOM() {
    this.screens = {
      menu: document.getElementById("main-menu"),
      levels: document.getElementById("level-select-screen"),
      instructions: document.getElementById("instructions-screen"),
      settings: document.getElementById("settings-screen"),
      credits: document.getElementById("credits-screen"),
      game: document.getElementById("game-screen")
    };

    this.overlayBackdrop = document.getElementById("overlay-backdrop");
    this.modals = {
      pause: document.getElementById("modal-pause"),
      gameover: document.getElementById("modal-gameover"),
      levelcomplete: document.getElementById("modal-levelcomplete"),
      victory: document.getElementById("modal-victory")
    };

    document.getElementById("btn-play").addEventListener("click", () => {
      this.game.startLevel(this.game.save.data.unlockedLevel);
    });
    document.getElementById("btn-levels").addEventListener("click", () => {
      this.renderLevelGrid();
      this.showScreen("levels");
    });
    document.getElementById("btn-instructions").addEventListener("click", () => this.showScreen("instructions"));
    document.getElementById("btn-settings").addEventListener("click", () => {
      this.syncSettingsUI();
      this.showScreen("settings");
    });
    document.getElementById("btn-credits").addEventListener("click", () => this.showScreen("credits"));
    document.getElementById("btn-sound-toggle").addEventListener("click", () => {
      const next = !this.game.save.data.settings.sound;
      this.game.save.data.settings.sound = next;
      this.game.sound.enabled = next;
      this.game.save.save();
      this.syncSettingsUI();
    });

    document.getElementById("btn-levels-back").addEventListener("click", () => this.showScreen("menu"));
    document.getElementById("btn-instructions-back").addEventListener("click", () => this.showScreen("menu"));
    document.getElementById("btn-settings-back").addEventListener("click", () => this.showScreen("menu"));
    document.getElementById("btn-credits-back").addEventListener("click", () => this.showScreen("menu"));

    document.getElementById("setting-sound").addEventListener("change", (e) => {
      this.game.save.data.settings.sound = e.target.checked;
      this.game.sound.enabled = e.target.checked;
      this.game.save.save();
      this.syncSettingsUI();
    });
    document.getElementById("setting-guides").addEventListener("change", (e) => {
      this.game.save.data.settings.guides = e.target.checked;
      this.game.save.save();
    });
    document.getElementById("setting-shake").addEventListener("change", (e) => {
      this.game.save.data.settings.shake = e.target.checked;
      this.game.save.save();
    });
    document.getElementById("btn-reset-progress").addEventListener("click", () => {
      this.game.save.resetProgress();
      this.syncMenuProgress();
      this.renderLevelGrid();
    });

    document.getElementById("btn-hud-pause").addEventListener("click", () => this.game.togglePause());
    document.getElementById("btn-resume").addEventListener("click", () => this.game.togglePause());
    document.getElementById("btn-pause-restart").addEventListener("click", () => this.game.restartLevel());
    document.getElementById("btn-pause-menu").addEventListener("click", () => this.game.returnToMenu());

    document.getElementById("btn-retry").addEventListener("click", () => this.game.restartLevel());
    document.getElementById("btn-go-menu").addEventListener("click", () => this.game.returnToMenu());

    document.getElementById("btn-next-level").addEventListener("click", () => {
      if (this.game.currentLevelIndex < window.LEVELS.length - 1) {
        this.game.startLevel(this.game.currentLevelIndex + 2);
      }
    });
    document.getElementById("btn-replay-level").addEventListener("click", () => this.game.restartLevel());
    document.getElementById("btn-lc-menu").addEventListener("click", () => this.game.returnToMenu());

    document.getElementById("btn-vic-replay").addEventListener("click", () => this.game.startLevel(15));
    document.getElementById("btn-vic-menu").addEventListener("click", () => this.game.returnToMenu());

    this.syncSettingsUI();
    this.syncMenuProgress();
  }

  syncSettingsUI() {
    const s = this.game.save.data.settings;
    document.getElementById("setting-sound").checked = s.sound;
    document.getElementById("setting-guides").checked = s.guides;
    document.getElementById("setting-shake").checked = s.shake;
    document.getElementById("menu-sound-label").textContent = s.sound ? "ON" : "OFF";
  }

  syncMenuProgress() {
    document.getElementById("menu-progress-text").textContent =
      `Unlocked: Level ${this.game.save.data.unlockedLevel} / 15`;
  }

  showScreen(name) {
    this.hideAllModals();
    this.stopVictoryAnim();
    Object.values(this.screens).forEach((el) => el.classList.remove("active"));
    this.screens[name].classList.add("active");
    if (name === "menu") this.syncMenuProgress();
  }

  hideAllModals() {
    this.overlayBackdrop.classList.add("hidden");
    Object.values(this.modals).forEach((m) => m.classList.add("hidden"));
  }

  showModal(name) {
    this.hideAllModals();
    this.overlayBackdrop.classList.remove("hidden");
    this.modals[name].classList.remove("hidden");
  }

  renderLevelGrid() {
    const grid = document.getElementById("level-grid");
    grid.innerHTML = "";
    const unlocked = this.game.save.data.unlockedLevel;

    window.LEVELS.forEach((lvl) => {
      const isUnlocked = lvl.id <= unlocked;
      const isDone = !!this.game.save.data.completed[lvl.id];
      const best = this.game.save.data.bestScores[lvl.id];

      const btn = document.createElement("button");
      btn.className = "level-tile";
      if (!isUnlocked) btn.classList.add("locked");
      if (isDone) btn.classList.add("completed");

      btn.innerHTML = `
        <div class="tile-top">
          <span>LVL ${lvl.id}</span>
          <span>${isDone ? "✓ CLEAR" : isUnlocked ? "OPEN" : "🔒"}</span>
        </div>
        <div class="tile-name">${lvl.name}</div>
        <div class="tile-meta">${best ? `Best: ${best}` : `Target: ${lvl.targetScale.toFixed(1)}x`}</div>
      `;

      if (isUnlocked) {
        btn.addEventListener("click", () => this.game.startLevel(lvl.id));
      }
      grid.appendChild(btn);
    });
  }

  showLevelBanner(level) {
    const banner = document.getElementById("level-banner");
    document.getElementById("banner-title").textContent = `Level ${level.id} — ${level.name}`;
    document.getElementById("banner-hint").textContent = level.hint;
    banner.classList.remove("hidden");
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => banner.classList.add("hidden"), 5500);
  }

  updateHUD(st) {
    document.getElementById("hud-level").textContent = `${st.levelId} / 15`;
    document.getElementById("hud-score").textContent = st.score;

    const secs = Math.max(0, Math.ceil(st.timeLeft));
    document.getElementById("hud-time").textContent =
      `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

    const ePct = Math.max(0, Math.round(st.energy));
    document.getElementById("hud-energy-pct").textContent = `${ePct}%`;
    document.getElementById("hud-energy-fill").style.width = `${ePct}%`;

    const pPct = Math.max(0, Math.round(st.accuracy));
    document.getElementById("hud-precision-pct").textContent = `${pPct}%`;
    document.getElementById("hud-precision-fill").style.width = `${pPct}%`;

    document.getElementById("hud-scale").textContent = `${st.scale.toFixed(1)}x`;
    document.getElementById("slider-scale-val").textContent = `${st.scale.toFixed(1)}x`;
    document.getElementById("scale-slider").value = st.scale.toFixed(1);

    document.getElementById("hud-linkage").textContent = st.aligned ? "ALIGNED" : "OFFSET";
    document.getElementById("hud-completion").textContent = `${Math.round(st.completion)}%`;

    const fogEl = document.getElementById("hud-fog");
    const fogPill = document.getElementById("hud-fog-pill");
    if (st.fogStabilized) {
      fogEl.textContent = "STABILIZED";
      fogPill.classList.remove("alert");
    } else if (st.inFog) {
      fogEl.textContent = "DISTORTING";
      fogPill.classList.add("alert");
    } else {
      fogEl.textContent = st.hasFog ? "ACTIVE" : "CLEAR";
      fogPill.classList.remove("alert");
    }

    const shEl = document.getElementById("hud-shadow");
    const shPill = document.getElementById("hud-shadow-pill");
    if (st.shadowActive) {
      shEl.textContent = "PURSUING";
      shPill.classList.add("alert");
    } else {
      shEl.textContent = st.shadowEnabled ? "ARMING" : "NONE";
      shPill.classList.remove("alert");
    }

    document.getElementById("hud-mode-label").textContent =
      st.mode === "trace" ? "Trace" : "Linkage";
  }

  showPause(level) {
    document.getElementById("pause-level-name").textContent = `Level ${level.id} — ${level.name}`;
    this.showModal("pause");
  }

  showGameOver(reason, levelId, score, completion) {
    document.getElementById("gameover-reason").textContent = reason;
    document.getElementById("go-level").textContent = `${levelId} / 15`;
    document.getElementById("go-score").textContent = score;
    document.getElementById("go-comp").textContent = `${Math.round(completion)}%`;
    this.showModal("gameover");
  }

  showLevelComplete(level, accuracy, completion, energy) {
    document.getElementById("lc-level-title").textContent = `Level ${level.id} — ${level.name}`;
    document.getElementById("lc-accuracy").textContent = `${Math.round(accuracy)}%`;
    document.getElementById("lc-completion").textContent = `${Math.round(completion)}%`;
    document.getElementById("lc-energy").textContent = `${Math.round(energy)}%`;
    this.showModal("levelcomplete");
  }

  showFinalVictory(score, total) {
    document.getElementById("vic-score").textContent = score;
    document.getElementById("vic-total").textContent = total;
    this.showModal("victory");
    this.startVictoryAnim();
  }

  startVictoryAnim() {
    this.stopVictoryAnim();
    const canvas = document.getElementById("victoryCanvas");
    const ctx = canvas.getContext("2d");
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now * 0.0012;

      ctx.fillStyle = "#06111c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ocean waves
      ctx.fillStyle = "#0d2b45";
      ctx.fillRect(0, 140, canvas.width, 50);

      // Rotating lighthouse Fresnel beam
      const lx = canvas.width / 2;
      const ly = 72;
      for (let b = 0; b < 2; b++) {
        const ang = t + b * Math.PI;
        ctx.save();
        ctx.fillStyle = "rgba(61, 228, 255, 0.22)";
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(ang - 0.18) * 340, ly + Math.sin(ang - 0.18) * 340);
        ctx.lineTo(lx + Math.cos(ang + 0.18) * 340, ly + Math.sin(ang + 0.18) * 340);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Lighthouse tower
      ctx.fillStyle = "#f1e4c4";
      ctx.beginPath();
      ctx.moveTo(lx - 18, 140);
      ctx.lineTo(lx - 11, 78);
      ctx.lineTo(lx + 11, 78);
      ctx.lineTo(lx + 18, 140);
      ctx.closePath();
      ctx.fill();

      // Fresnel lantern glow
      ctx.fillStyle = "#f0b949";
      ctx.shadowColor = "#f0b949";
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(lx, ly, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      this.victoryAnimId = requestAnimationFrame(tick);
    };
    this.victoryAnimId = requestAnimationFrame(tick);
  }

  stopVictoryAnim() {
    if (this.victoryAnimId) {
      cancelAnimationFrame(this.victoryAnimId);
      this.victoryAnimId = null;
    }
  }
};
