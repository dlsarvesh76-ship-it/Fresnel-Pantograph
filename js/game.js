// Main Game Engine for Fresnel Pantograph

class FresnelPantographGame {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    this.sound = new window.SoundFX();
    this.save = new window.SaveStore();
    this.sound.enabled = this.save.data.settings.sound;

    this.ui = new window.UIController(this);
    this.player = new window.Player(164, 315);
    this.pantograph = new window.Pantograph();
    this.hazards = new window.HazardSystem();

    this.state = "menu"; // "menu" | "playing" | "paused" | "ended"
    this.currentLevelIndex = 0;
    this.level = null;

    this.timeLeft = 120;
    this.elapsed = 0;
    this.energy = 100;
    this.accuracy = 100;
    this.accuracySamples = 0;
    this.accuracySum = 0;
    this.score = 0;
    this.shakeTimer = 0;

    this.blueprints = [];
    this.activeBpIndex = 0;
    this.beacons = [];
    this.tracedWallStrokes = [];
    this.particles = [];
    this.floatingTexts = [];

    this.keys = { up: false, down: false, left: false, right: false };
    this.isTracing = false;
    this.onScreenTracing = false;

    this.bindInputs();
    this.lastFrame = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  bindInputs() {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (code === "KeyW") this.keys.up = true;
      if (code === "KeyS") this.keys.down = true;
      if (code === "KeyA") this.keys.left = true;
      if (code === "KeyD") this.keys.right = true;

      if (this.state === "playing") {
        if (code === "ArrowUp") {
          e.preventDefault();
          if (this.pantograph.mode === "linkage") {
            this.pantograph.linkageOffsetY = Math.max(-55, this.pantograph.linkageOffsetY - 6);
          } else {
            this.pantograph.adjustScale(0.1);
            this.sound.playScale();
          }
        } else if (code === "ArrowDown") {
          e.preventDefault();
          if (this.pantograph.mode === "linkage") {
            this.pantograph.linkageOffsetY = Math.min(55, this.pantograph.linkageOffsetY + 6);
          } else {
            this.pantograph.adjustScale(-0.1);
            this.sound.playScale();
          }
        } else if (code === "ArrowLeft") {
          e.preventDefault();
          this.pantograph.linkageOffsetX = Math.max(-55, this.pantograph.linkageOffsetX - 6);
        } else if (code === "ArrowRight") {
          e.preventDefault();
          this.pantograph.linkageOffsetX = Math.min(55, this.pantograph.linkageOffsetX + 6);
        } else if (code === "Space") {
          e.preventDefault();
          this.isTracing = true;
        } else if (code === "KeyE") {
          this.interactBeacon();
        } else if (code === "KeyQ") {
          this.pantograph.toggleMode();
          this.sound.playMode();
        } else if (code === "KeyP") {
          this.togglePause();
        } else if (code === "KeyR") {
          this.restartLevel();
        } else if (code === "Escape") {
          this.returnToMenu();
        }
      } else if (this.state === "paused") {
        if (code === "KeyP") this.togglePause();
        else if (code === "KeyR") this.restartLevel();
        else if (code === "Escape") this.returnToMenu();
      } else if (this.state === "ended") {
        if (code === "KeyR") this.restartLevel();
        else if (code === "Escape") this.returnToMenu();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "KeyW") this.keys.up = false;
      if (e.code === "KeyS") this.keys.down = false;
      if (e.code === "KeyA") this.keys.left = false;
      if (e.code === "KeyD") this.keys.right = false;
      if (e.code === "Space") this.isTracing = false;
    });

    const getCanvasPos = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * this.canvas.width,
        y: ((clientY - rect.top) / rect.height) * this.canvas.height
      };
    };

    this.canvas.addEventListener("mousedown", (e) => {
      if (this.state !== "playing") return;
      const pos = getCanvasPos(e.clientX, e.clientY);

      // 1. Check if grabbing a pantograph linkage node
      for (let i = 0; i < this.pantograph.nodes.length; i++) {
        const n = this.pantograph.nodes[i];
        if (Math.hypot(pos.x - n.x, pos.y - n.y) <= n.r + 10) {
          this.pantograph.draggedNodeIndex = i;
          return;
        }
      }

      // 2. Check if clicking near a blueprint vertex or inside blueprint zone
      if (pos.x <= 305) {
        this.selectActiveBlueprintByY(pos.y);
        this.player.setMoveTarget(pos.x, pos.y);
        return;
      }

      // 3. Check if clicking on the Giant Drawing Wall -> map back to blueprint target
      if (pos.x >= 680) {
        const bp = this.getActiveBlueprint();
        const targetX = bp.origin.x + (pos.x - bp.wallOrigin.x) / this.pantograph.scale;
        const targetY = bp.origin.y + (pos.y - bp.wallOrigin.y) / this.pantograph.scale;
        this.player.setMoveTarget(
          Math.max(36, Math.min(300, targetX)),
          Math.max(76, Math.min(564, targetY))
        );
        return;
      }

      // 4. Center arena click -> move player toward clicked point (e.g. beacon)
      this.player.setMoveTarget(pos.x, pos.y);
    });

    window.addEventListener("mousemove", (e) => {
      if (this.state !== "playing" || this.pantograph.draggedNodeIndex < 0) return;
      const pos = getCanvasPos(e.clientX, e.clientY);
      const node = this.pantograph.nodes[this.pantograph.draggedNodeIndex];
      this.pantograph.linkageOffsetX = Math.max(-55, Math.min(55, pos.x - node.idealX));
      this.pantograph.linkageOffsetY = Math.max(-55, Math.min(55, pos.y - node.idealY));
    });

    window.addEventListener("mouseup", () => {
      this.pantograph.draggedNodeIndex = -1;
      this.onScreenTracing = false;
    });

    // On-screen controls
    const slider = document.getElementById("scale-slider");
    slider.addEventListener("input", (e) => {
      if (this.state === "playing") {
        this.pantograph.setScale(parseFloat(e.target.value));
      }
    });

    const traceBtn = document.getElementById("btn-action-trace");
    traceBtn.addEventListener("mousedown", () => { this.onScreenTracing = true; });
    traceBtn.addEventListener("touchstart", (e) => { e.preventDefault(); this.onScreenTracing = true; });
    traceBtn.addEventListener("touchend", () => { this.onScreenTracing = false; });

    document.getElementById("btn-action-beacon").addEventListener("click", () => {
      if (this.state === "playing") this.interactBeacon();
    });
    document.getElementById("btn-action-mode").addEventListener("click", () => {
      if (this.state === "playing") {
        this.pantograph.toggleMode();
        this.sound.playMode();
      }
    });
  }

  startLevel(levelNum) {
    const idx = Math.max(0, Math.min(window.LEVELS.length - 1, levelNum - 1));
    this.currentLevelIndex = idx;
    this.level = window.LEVELS[idx];

    this.timeLeft = this.level.timeLimit;
    this.elapsed = 0;
    this.energy = this.level.energy.max;
    this.accuracy = 100;
    this.accuracySamples = 0;
    this.accuracySum = 0;
    this.score = 0;
    this.shakeTimer = 0;
    this.tracedWallStrokes = [];
    this.particles = [];
    this.floatingTexts = [];

    // Build blueprint checkpoints
    this.blueprints = this.level.blueprints.map((bp, bIdx) => {
      const checkpoints = [];
      const pts = bp.points;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        const steps = 6;
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const lx = a.x + (b.x - a.x) * t;
          const ly = a.y + (b.y - a.y) * t;
          checkpoints.push({
            localX: lx,
            localY: ly,
            wallX: bp.wallOrigin.x + lx * bp.scale,
            wallY: bp.wallOrigin.y + ly * bp.scale,
            traced: false
          });
        }
      }
      return {
        id: bIdx,
        origin: { ...bp.origin },
        wallOrigin: { ...bp.wallOrigin },
        scale: bp.scale,
        points: pts.map((p) => ({ ...p })),
        checkpoints
      };
    });

    this.activeBpIndex = 0;
    const firstBp = this.blueprints[0];
    this.player.reset(firstBp.origin.x + firstBp.points[0].x, firstBp.origin.y + firstBp.points[0].y);
    this.pantograph.reset(this.level);
    this.hazards.reset(this.level);

    this.beacons = (this.level.beacons || []).map((b) => ({
      ...b,
      calibrated: false,
      cooldown: 0
    }));

    this.state = "playing";
    this.ui.showScreen("game");
    this.ui.showLevelBanner(this.level);
  }

  restartLevel() {
    this.startLevel(this.currentLevelIndex + 1);
  }

  returnToMenu() {
    this.state = "menu";
    this.ui.showScreen("menu");
  }

  togglePause() {
    if (this.state === "playing") {
      this.state = "paused";
      this.isTracing = false;
      this.onScreenTracing = false;
      this.ui.showPause(this.level);
    } else if (this.state === "paused") {
      this.state = "playing";
      this.ui.hideAllModals();
    }
  }

  getActiveBlueprint() {
    return this.blueprints[this.activeBpIndex] || this.blueprints[0];
  }

  selectActiveBlueprintByY(y) {
    if (this.blueprints.length <= 1) return;
    let bestIdx = 0;
    let bestDist = Infinity;
    this.blueprints.forEach((bp, idx) => {
      const d = Math.abs(y - bp.origin.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    this.activeBpIndex = bestIdx;
  }

  interactBeacon() {
    if (this.beacons.length === 0) {
      this.addFloatingText(this.player.x, this.player.y - 22, "No Beacon-Prism in this station", "#9eb6cc");
      return;
    }

    let nearest = null;
    let bestDist = Infinity;
    for (let i = 0; i < this.beacons.length; i++) {
      const b = this.beacons[i];
      const d = Math.hypot(this.player.x - b.x, this.player.y - b.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = b;
      }
    }

    if (nearest && bestDist <= 145) {
      nearest.calibrated = true;
      this.pantograph.linkageOffsetX *= 0.2;
      this.pantograph.linkageOffsetY *= 0.2;
      this.hazards.stabilizeBeacons(6.5);
      this.energy = Math.min(this.level.energy.max, this.energy + 12);
      this.score += 120;
      this.sound.playBeacon();
      this.spawnParticles(nearest.x, nearest.y, "#3de4ff", 18);
      this.addFloatingText(nearest.x, nearest.y - 26, "BEACON CALIBRATED! +12% ENERGY", "#3de4ff");
    } else {
      this.addFloatingText(this.player.x, this.player.y - 22, "Move closer to Beacon-Prism!", "#f0b949");
    }
  }

  getCompletionPercent() {
    let total = 0;
    let traced = 0;
    this.blueprints.forEach((bp) => {
      total += bp.checkpoints.length;
      traced += bp.checkpoints.filter((c) => c.traced).length;
    });
    return total > 0 ? (traced / total) * 100 : 0;
  }

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 125;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        r: 2 + Math.random() * 3,
        color
      });
    }
  }

  addFloatingText(x, y, text, color) {
    this.floatingTexts.push({ x, y, text, color, life: 1.25 });
  }

  loop(now) {
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (this.state === "playing") {
      this.update(dt);
      this.render();
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.elapsed += dt;
    this.timeLeft -= dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.handleGameOver("Time expired before blueprint projection was completed.");
      return;
    }

    // Switch active blueprint automatically if player moves closer to another blueprint
    if (this.blueprints.length > 1 && this.player.x <= 320) {
      this.selectActiveBlueprintByY(this.player.y);
    }

    const stepDist = this.player.update(dt, this.keys);
    const activeBp = this.getActiveBlueprint();

    // Update hazards
    const hazRes = this.hazards.update(dt, this.elapsed, this.player);
    if (hazRes.shadowCaught) {
      if (this.save.data.settings.shake) this.shakeTimer = 0.3;
      this.handleGameOver("Caught by the 3-second trailing shadow hazard!");
      return;
    }

    // Compute sea-fog distortion at projected wall point
    const preWallX = activeBp.wallOrigin.x + (this.player.x - activeBp.origin.x) * this.pantograph.scale;
    const preWallY = activeBp.wallOrigin.y + (this.player.y - activeBp.origin.y) * this.pantograph.scale;
    const fogInfo = this.hazards.getFogDistortion(preWallX, preWallY, this.elapsed);

    // Update pantograph kinematics
    this.pantograph.updateKinematics(this.player.x, this.player.y, activeBp, fogInfo);

    // Mechanical energy management
    const eCfg = this.level.energy;
    const tracingActive = this.isTracing || this.onScreenTracing;

    if (stepDist > 0.1) {
      this.energy -= eCfg.moveDrain * dt;
    } else if (!tracingActive) {
      this.energy = Math.min(eCfg.max, this.energy + eCfg.regen * dt);
    }

    if (!this.pantograph.isAligned()) {
      this.energy -= eCfg.misalignDrain * dt;
    }

    if (tracingActive) {
      this.energy -= eCfg.traceDrain * dt;
      this.performTracing(activeBp, fogInfo);
    }

    if (this.energy <= 0) {
      this.energy = 0;
      this.handleGameOver("Mechanical energy completely depleted.");
      return;
    }

    // Check accuracy threshold after meaningful tracing
    if (this.accuracySamples >= 18 && this.accuracy < this.level.minAccuracy) {
      this.handleGameOver(`Drawing accuracy (${Math.round(this.accuracy)}%) fell below ${this.level.minAccuracy}%!`);
      return;
    }

    // Update particles & floating text
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    const completion = this.getCompletionPercent();
    if (completion >= 100) {
      this.handleLevelWin(completion);
      return;
    }

    this.ui.updateHUD({
      levelId: this.level.id,
      score: this.score,
      timeLeft: this.timeLeft,
      energy: this.energy,
      accuracy: this.accuracy,
      scale: this.pantograph.scale,
      aligned: this.pantograph.isAligned(),
      completion,
      hasFog: this.hazards.fogBands.length > 0,
      inFog: fogInfo.inFog,
      fogStabilized: fogInfo.stabilized,
      shadowEnabled: this.hazards.shadowEnabled,
      shadowActive: !!this.hazards.shadowPos,
      mode: this.pantograph.mode
    });
  }

  performTracing(activeBp, fogInfo) {
    const wx = this.pantograph.wallPen.x;
    const wy = this.pantograph.wallPen.y;

    // Record wall stroke visual
    this.tracedWallStrokes.push({
      x: wx,
      y: wy,
      accurate: Math.abs(this.pantograph.scale - activeBp.scale) <= 0.15 && !fogInfo.inFog
    });
    if (this.tracedWallStrokes.length > 1400) this.tracedWallStrokes.shift();

    // Find nearest checkpoint on active blueprint wall
    let bestCp = null;
    let bestDist = Infinity;
    for (let i = 0; i < activeBp.checkpoints.length; i++) {
      const cp = activeBp.checkpoints[i];
      const d = Math.hypot(wx - cp.wallX, wy - cp.wallY);
      if (d < bestDist) {
        bestDist = d;
        bestCp = cp;
      }
    }

    if (!bestCp) return;

    const scaleDiff = Math.abs(this.pantograph.scale - activeBp.scale);
    const alignQuality = this.pantograph.getAlignmentQuality();
    const distScore = Math.max(0, 1 - bestDist / 60);
    const scaleScore = Math.max(0, 1 - scaleDiff / 0.8);
    const fogPenalty = fogInfo.inFog ? 0.65 : 1.0;

    const sampleAccuracy = Math.round(100 * (0.45 * distScore + 0.35 * scaleScore + 0.2 * alignQuality) * fogPenalty);
    this.accuracySamples += 1;
    this.accuracySum += sampleAccuracy;
    this.accuracy = this.accuracySum / this.accuracySamples;

    // Mark untraced checkpoint if within tolerance and scale is reasonably close
    if (!bestCp.traced && bestDist <= 30 && scaleDiff <= 0.25) {
      bestCp.traced = true;
      this.score += 65;
      this.sound.playTracePoint();
      this.spawnParticles(bestCp.wallX, bestCp.wallY, "#f0b949", 8);
    }
  }

  handleLevelWin(completion) {
    this.state = "ended";
    this.isTracing = false;
    this.onScreenTracing = false;

    const bonus = Math.round(this.timeLeft * 10 + this.energy * 4 + this.accuracy * 5);
    this.score += bonus;
    this.save.recordWin(this.level.id, this.score);
    this.sound.playWin();

    if (this.level.id === 15) {
      this.ui.showFinalVictory(this.score, this.save.getTotalScore());
    } else {
      this.ui.showLevelComplete(this.level, this.accuracy, completion, this.energy);
    }
  }

  handleGameOver(reason) {
    this.state = "ended";
    this.isTracing = false;
    this.onScreenTracing = false;
    this.sound.playGameOver();
    this.ui.showGameOver(reason, this.level.id, this.score, this.getCompletionPercent());
  }

  render() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    }

    // 1. Coastal Ocean & Lighthouse Studio Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#0a1e30");
    bgGrad.addColorStop(0.65, "#0d2940");
    bgGrad.addColorStop(1, "#071726");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle rotating Fresnel light sweep
    ctx.save();
    const beamAngle = Math.sin(this.elapsed * 0.45) * 0.45;
    ctx.fillStyle = "rgba(240, 185, 73, 0.05)";
    ctx.beginPath();
    ctx.moveTo(490, 26);
    ctx.lineTo(490 + Math.cos(Math.PI / 2 + beamAngle - 0.25) * 760, 700);
    ctx.lineTo(490 + Math.cos(Math.PI / 2 + beamAngle + 0.25) * 760, 700);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Giant Fresnel Lens emblem at top center
    this.drawFresnelLens(ctx, 490, 34);

    // 2. Left Panel: Miniature Blueprint Board
    this.drawBlueprintBoard(ctx);

    // 3. Right Panel: Giant Parchment Drawing Wall
    this.drawGiantWall(ctx);

    // 4. Center Arena: Beacon-Prism Assemblies
    this.drawBeacons(ctx);

    // 5. Sea-Fog Refraction Bands
    this.hazards.drawFog(ctx, this.elapsed);

    // 6. 3-Second Trailing Shadow Hazard
    this.hazards.drawShadow(ctx, this.elapsed);

    // 7. Mechanical Pantograph Arms & Linkage Nodes
    this.pantograph.draw(ctx, this.player.x, this.player.y, this.isTracing || this.onScreenTracing);

    // 8. Player Control Carriage
    this.player.draw(ctx, this.isTracing || this.onScreenTracing);

    // 9. Particles & Floating Text
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < this.floatingTexts.length; i++) {
      const ft = this.floatingTexts[i];
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = "700 12px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#040a11";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();
  }

  drawFresnelLens(ctx, cx, cy) {
    ctx.save();
    ctx.strokeStyle = "rgba(240, 185, 73, 0.55)";
    ctx.lineWidth = 2;
    [16, 26, 36].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI);
      ctx.stroke();
    });
    ctx.fillStyle = "#f0b949";
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBlueprintBoard(ctx) {
    ctx.save();
    ctx.fillStyle = "#0a2239";
    ctx.strokeStyle = "#3de4ff";
    ctx.lineWidth = 2;
    ctx.fillRect(24, 68, 280, 504);
    ctx.strokeRect(24, 68, 280, 504);

    // Blueprint grid lines
    ctx.strokeStyle = "rgba(61, 228, 255, 0.12)";
    ctx.lineWidth = 1;
    for (let x = 44; x < 304; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, 68); ctx.lineTo(x, 572); ctx.stroke();
    }
    for (let y = 88; y < 572; y += 24) {
      ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(304, y); ctx.stroke();
    }

    ctx.fillStyle = "#3de4ff";
    ctx.font = "700 12px JetBrains Mono, monospace";
    ctx.fillText("MINIATURE BLUEPRINT", 36, 88);

    this.blueprints.forEach((bp, idx) => {
      const isActive = idx === this.activeBpIndex;
      ctx.strokeStyle = isActive ? "#3de4ff" : "rgba(61, 228, 255, 0.45)";
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.beginPath();
      bp.points.forEach((p, i) => {
        const px = bp.origin.x + p.x;
        const py = bp.origin.y + p.y;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.stroke();

      // Target scale label
      ctx.fillStyle = "#f0b949";
      ctx.font = "700 11px JetBrains Mono, monospace";
      ctx.fillText(`TARGET SCALE: ${bp.scale.toFixed(1)}x`, bp.origin.x - 56, bp.origin.y + 82);

      // Vertices
      bp.points.forEach((p) => {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bp.origin.x + p.x, bp.origin.y + p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
  }

  drawGiantWall(ctx) {
    ctx.save();
    ctx.fillStyle = "#efe0bc";
    ctx.strokeStyle = "#9c6f1d";
    ctx.lineWidth = 3;
    ctx.fillRect(680, 68, 456, 504);
    ctx.strokeRect(680, 68, 456, 504);

    ctx.fillStyle = "#5c4018";
    ctx.font = "700 12px JetBrains Mono, monospace";
    ctx.fillText("GIANT PARCHMENT DRAWING WALL", 694, 88);

    // Target projected blueprint outline (ghost guide)
    const showGuides = this.save.data.settings.guides;
    this.blueprints.forEach((bp) => {
      if (showGuides) {
        ctx.strokeStyle = "rgba(156, 111, 29, 0.35)";
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        bp.points.forEach((p, i) => {
          const wx = bp.wallOrigin.x + p.x * bp.scale;
          const wy = bp.wallOrigin.y + p.y * bp.scale;
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        });
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Checkpoints
      bp.checkpoints.forEach((cp) => {
        ctx.fillStyle = cp.traced ? "#289c5e" : "rgba(156, 111, 29, 0.35)";
        ctx.beginPath();
        ctx.arc(cp.wallX, cp.wallY, cp.traced ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Player traced strokes
    for (let i = 0; i < this.tracedWallStrokes.length; i++) {
      const s = this.tracedWallStrokes[i];
      ctx.fillStyle = s.accurate ? "rgba(25, 92, 138, 0.75)" : "rgba(195, 55, 45, 0.65)";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBeacons(ctx) {
    for (let i = 0; i < this.beacons.length; i++) {
      const b = this.beacons[i];
      ctx.save();
      ctx.fillStyle = b.calibrated ? "rgba(61, 228, 255, 0.25)" : "rgba(240, 185, 73, 0.18)";
      ctx.strokeStyle = b.calibrated ? "#3de4ff" : "#f0b949";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fff6dc";
      ctx.font = "700 10px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("PRISM [E]", b.x, b.y - b.r - 6);
      ctx.restore();
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.game = new FresnelPantographGame();
});
