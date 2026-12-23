// 3-Second Trailing Shadow Hazard & Sea-Fog Refraction Bands

window.HazardSystem = class HazardSystem {
  constructor() {
    this.shadowEnabled = false;
    this.pathHistory = [];
    this.shadowPos = null;
    this.shadowRadius = 12;
    this.shadowDelay = 3.0;
    this.fogBands = [];
    this.beaconStabilizeTimer = 0;
  }

  reset(level) {
    this.shadowEnabled = !!level.shadowEnabled;
    this.pathHistory = [];
    this.shadowPos = null;
    this.beaconStabilizeTimer = 0;
    this.fogBands = (level.fogBands || []).map((f) => ({ ...f }));
  }

  stabilizeBeacons(duration = 6.0) {
    this.beaconStabilizeTimer = duration;
  }

  update(dt, elapsed, player) {
    if (this.beaconStabilizeTimer > 0) {
      this.beaconStabilizeTimer = Math.max(0, this.beaconStabilizeTimer - dt);
    }

    // Update moving sea-fog refraction bands
    for (let i = 0; i < this.fogBands.length; i++) {
      const f = this.fogBands[i];
      f.x += (f.vx || 0) * dt;
      f.y += (f.vy || 0) * dt;
      if (f.minY !== undefined && (f.y < f.minY || f.y > f.maxY)) {
        f.vy *= -1;
        f.y = Math.max(f.minY, Math.min(f.maxY, f.y));
      }
    }

    // Record player path for 3-second trailing shadow
    let shadowCaught = false;
    if (this.shadowEnabled) {
      this.pathHistory.push({ t: elapsed, x: player.x, y: player.y });

      const targetTime = elapsed - this.shadowDelay;
      while (this.pathHistory.length > 1 && this.pathHistory[1].t <= targetTime) {
        this.pathHistory.shift();
      }

      if (elapsed >= this.shadowDelay && this.pathHistory.length > 0 && player.movedDistance > 30) {
        this.shadowPos = { x: this.pathHistory[0].x, y: this.pathHistory[0].y };
        const dist = Math.hypot(player.x - this.shadowPos.x, player.y - this.shadowPos.y);
        if (dist < player.radius + this.shadowRadius - 4) {
          shadowCaught = true;
        }
      }
    }

    return { shadowCaught };
  }

  getFogDistortion(wallX, wallY, elapsed) {
    if (this.beaconStabilizeTimer > 0) {
      return { dx: 0, dy: 0, inFog: false, stabilized: true };
    }
    for (let i = 0; i < this.fogBands.length; i++) {
      const f = this.fogBands[i];
      if (wallX >= f.x && wallX <= f.x + f.w && wallY >= f.y && wallY <= f.y + f.h) {
        const amp = f.distortion || 20;
        return {
          dx: Math.sin(elapsed * 5.2 + i) * amp,
          dy: Math.cos(elapsed * 4.4 + i) * amp * 0.7,
          inFog: true,
          stabilized: false
        };
      }
    }
    return { dx: 0, dy: 0, inFog: false, stabilized: false };
  }

  drawFog(ctx, elapsed) {
    for (let i = 0; i < this.fogBands.length; i++) {
      const f = this.fogBands[i];
      ctx.save();
      const stabilized = this.beaconStabilizeTimer > 0;
      const grad = ctx.createLinearGradient(f.x, f.y, f.x, f.y + f.h);
      if (stabilized) {
        grad.addColorStop(0, "rgba(61, 228, 255, 0.04)");
        grad.addColorStop(0.5, "rgba(61, 228, 255, 0.12)");
        grad.addColorStop(1, "rgba(61, 228, 255, 0.04)");
      } else {
        grad.addColorStop(0, "rgba(42, 145, 199, 0.08)");
        grad.addColorStop(0.5, "rgba(61, 200, 255, 0.34)");
        grad.addColorStop(1, "rgba(42, 145, 199, 0.08)");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(f.x, f.y, f.w, f.h);

      ctx.strokeStyle = stabilized ? "rgba(61, 228, 255, 0.25)" : "rgba(120, 230, 255, 0.55)";
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(f.x, f.y, f.w, f.h);

      // Wave shimmer
      ctx.beginPath();
      for (let x = f.x; x <= f.x + f.w; x += 20) {
        const y = f.y + f.h * 0.5 + Math.sin(x * 0.04 + elapsed * 3) * 8;
        if (x === f.x) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(200, 248, 255, 0.3)";
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawShadow(ctx, elapsed) {
    if (!this.shadowEnabled) return;

    // Draw faint recent path trail
    if (this.pathHistory.length > 2) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 75, 75, 0.22)";
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      for (let i = 0; i < this.pathHistory.length; i += 4) {
        const pt = this.pathHistory[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (this.shadowPos) {
      ctx.save();
      const pulse = 1 + Math.sin(elapsed * 8) * 0.15;
      const grad = ctx.createRadialGradient(
        this.shadowPos.x,
        this.shadowPos.y,
        2,
        this.shadowPos.x,
        this.shadowPos.y,
        this.shadowRadius * 2 * pulse
      );
      grad.addColorStop(0, "rgba(20, 10, 28, 0.95)");
      grad.addColorStop(0.55, "rgba(255, 55, 85, 0.55)");
      grad.addColorStop(1, "rgba(255, 55, 85, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(this.shadowPos.x, this.shadowPos.y, this.shadowRadius * 2 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ff4b4b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.shadowPos.x, this.shadowPos.y, this.shadowRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ffb3b3";
      ctx.font = "700 10px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("3s SHADOW", this.shadowPos.x, this.shadowPos.y - 18);
      ctx.restore();
    }
  }
};
