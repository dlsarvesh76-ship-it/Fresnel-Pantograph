// Player Control Point for Fresnel Pantograph

window.Player = class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 12;
    this.speed = 195;
    this.targetPoint = null;
    this.movedDistance = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.targetPoint = null;
    this.movedDistance = 0;
  }

  setMoveTarget(x, y) {
    this.targetPoint = { x, y };
  }

  update(dt, keys) {
    let vx = 0;
    let vy = 0;

    if (keys.up) vy -= 1;
    if (keys.down) vy += 1;
    if (keys.left) vx -= 1;
    if (keys.right) vx += 1;

    if (vx !== 0 || vy !== 0) {
      this.targetPoint = null;
      const len = Math.hypot(vx, vy);
      vx = (vx / len) * this.speed;
      vy = (vy / len) * this.speed;
    } else if (this.targetPoint) {
      const dx = this.targetPoint.x - this.x;
      const dy = this.targetPoint.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        this.x = this.targetPoint.x;
        this.y = this.targetPoint.y;
        this.targetPoint = null;
      } else {
        vx = (dx / dist) * this.speed;
        vy = (dy / dist) * this.speed;
      }
    }

    const oldX = this.x;
    const oldY = this.y;
    this.x = Math.max(36, Math.min(660, this.x + vx * dt));
    this.y = Math.max(76, Math.min(564, this.y + vy * dt));

    const stepDist = Math.hypot(this.x - oldX, this.y - oldY);
    this.movedDistance += stepDist;
    return stepDist;
  }

  draw(ctx, isTracing) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Glow ring
    ctx.strokeStyle = isTracing ? "#ff9c2a" : "#3de4ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
    ctx.stroke();

    // Brass control carriage
    ctx.fillStyle = "#102437";
    ctx.strokeStyle = "#f0b949";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Center crosshair dot
    ctx.fillStyle = isTracing ? "#ff5722" : "#3de4ff";
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
};
