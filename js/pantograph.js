// Mechanical Beacon-Prism Pantograph Kinematics & Scale Transformation

window.Pantograph = class Pantograph {
  constructor() {
    this.scale = 2.0;
    this.mode = "trace"; // "trace" | "linkage"
    this.linkageCount = 2;
    this.linkageOffsetX = 0;
    this.linkageOffsetY = 0;
    this.draggedNodeIndex = -1;
    this.nodes = [];
    this.wallPen = { x: 908, y: 315 };
  }

  reset(level) {
    this.scale = level.initialScale || 2.0;
    this.mode = "trace";
    this.linkageCount = level.linkageNodes || 2;
    this.linkageOffsetX = 0;
    this.linkageOffsetY = 0;
    this.draggedNodeIndex = -1;
    this.nodes = [];
    for (let i = 0; i < this.linkageCount; i++) {
      this.nodes.push({ x: 420 + i * 75, y: 315, idealX: 420 + i * 75, idealY: 315, r: 11 });
    }
  }

  adjustScale(delta) {
    this.scale = Math.max(1.2, Math.min(3.4, Math.round((this.scale + delta) * 10) / 10));
  }

  setScale(val) {
    this.scale = Math.max(1.2, Math.min(3.4, Math.round(val * 10) / 10));
  }

  toggleMode() {
    this.mode = this.mode === "trace" ? "linkage" : "trace";
    return this.mode;
  }

  updateKinematics(stylusX, stylusY, activeBp, fogDistortion) {
    // Project stylus position from miniature blueprint onto giant wall
    const localX = stylusX - activeBp.origin.x;
    const localY = stylusY - activeBp.origin.y;

    this.wallPen.x = activeBp.wallOrigin.x + localX * this.scale + fogDistortion.dx;
    this.wallPen.y = activeBp.wallOrigin.y + localY * this.scale + fogDistortion.dy;

    // Update linked mechanical nodes between stylus and wallPen
    for (let i = 0; i < this.nodes.length; i++) {
      const t = (i + 1) / (this.nodes.length + 1);
      const idealX = stylusX + (this.wallPen.x - stylusX) * t;
      const idealY = stylusY + (this.wallPen.y - stylusY) * t;
      this.nodes[i].idealX = idealX;
      this.nodes[i].idealY = idealY;
      this.nodes[i].x = idealX + this.linkageOffsetX * (i % 2 === 0 ? 1 : -0.7);
      this.nodes[i].y = idealY + this.linkageOffsetY * (i % 2 === 0 ? 0.6 : -1);
    }
  }

  getAlignmentQuality() {
    const offsetDist = Math.hypot(this.linkageOffsetX, this.linkageOffsetY);
    return Math.max(0, 1 - offsetDist / 65);
  }

  isAligned() {
    return Math.hypot(this.linkageOffsetX, this.linkageOffsetY) <= 18;
  }

  draw(ctx, stylusX, stylusY, isTracing) {
    ctx.save();

    // Mechanical linkage arms connecting stylus -> nodes -> wallPen
    ctx.strokeStyle = this.isAligned() ? "#d89f2e" : "#ff6b4a";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(stylusX, stylusY);
    for (let i = 0; i < this.nodes.length; i++) {
      ctx.lineTo(this.nodes[i].x, this.nodes[i].y);
    }
    ctx.lineTo(this.wallPen.x, this.wallPen.y);
    ctx.stroke();

    // Secondary truss bar for realistic pantograph look
    if (this.nodes.length >= 2) {
      ctx.strokeStyle = "rgba(61, 228, 255, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(this.nodes[0].x, this.nodes[0].y - 18);
      ctx.lineTo(this.nodes[this.nodes.length - 1].x, this.nodes[this.nodes.length - 1].y + 18);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw linkage nodes
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      // Ideal ghost ring
      ctx.strokeStyle = "rgba(61, 228, 255, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(n.idealX, n.idealY, n.r + 3, 0, Math.PI * 2);
      ctx.stroke();

      // Actual brass joint
      ctx.fillStyle = this.isAligned() ? "#183650" : "#5a1f1f";
      ctx.strokeStyle = this.isAligned() ? "#f0b949" : "#ff5a5a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#3de4ff";
      ctx.beginPath();
      ctx.arc(n.x, n.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wall projection stylus pen
    ctx.fillStyle = isTracing ? "#ff5722" : "#3de4ff";
    ctx.shadowColor = isTracing ? "#ff5722" : "#3de4ff";
    ctx.shadowBlur = isTracing ? 16 : 8;
    ctx.beginPath();
    ctx.arc(this.wallPen.x, this.wallPen.y, isTracing ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
};
