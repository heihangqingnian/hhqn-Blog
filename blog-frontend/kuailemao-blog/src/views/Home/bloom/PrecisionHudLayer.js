/**
 * Precision HUD Crosshairs, Dashed Framing Box, Telemetry Ticks & Constellation Network
 */
export default class PrecisionHudLayer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.nodes = [];
    this.initNodes();
  }

  initNodes() {
    // Constellation nodes concentrated behind "Bloom" and "Everything"
    const presets = [
      // Upper right cluster behind "oom"
      { rx: 0.62, ry: 0.14, r: 2.0 },
      { rx: 0.71, ry: 0.11, r: 1.5 },
      { rx: 0.79, ry: 0.16, r: 2.2 },
      { rx: 0.85, ry: 0.24, r: 1.8 },
      { rx: 0.75, ry: 0.26, r: 1.6 },
      { rx: 0.66, ry: 0.22, r: 2.0 },
      { rx: 0.57, ry: 0.18, r: 1.5 },
      { rx: 0.90, ry: 0.19, r: 1.4 },
      { rx: 0.70, ry: 0.19, r: 1.8 },
      // Upper left cluster behind "Bl"
      { rx: 0.21, ry: 0.16, r: 1.6 },
      { rx: 0.29, ry: 0.13, r: 1.4 },
      { rx: 0.26, ry: 0.22, r: 1.8 },
      { rx: 0.35, ry: 0.20, r: 1.5 },
      // Lower cluster behind "Everything"
      { rx: 0.12, ry: 0.73, r: 1.8 },
      { rx: 0.20, ry: 0.69, r: 1.5 },
      { rx: 0.27, ry: 0.75, r: 2.1 },
      { rx: 0.34, ry: 0.80, r: 1.6 },
      { rx: 0.23, ry: 0.84, r: 1.8 },
      { rx: 0.42, ry: 0.75, r: 1.7 },
      { rx: 0.51, ry: 0.79, r: 1.9 },
      { rx: 0.58, ry: 0.73, r: 1.5 }
    ];

    this.nodes = presets.map((p, idx) => ({
      ...p,
      phase: idx * 0.75,
      ampX: 0.004 + (idx % 3) * 0.0015,
      ampY: 0.004 + ((idx + 1) % 3) * 0.0015
    }));
  }

  resize(w, h) {
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
  }

  render(timeSec, bloomProgress, pointer, isDark = true) {
    const { ctx, width: w, height: h, dpr } = this;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const rgb = isDark ? '244, 240, 224' : '48, 68, 34';
    const nodeRgb = isDark ? '248, 244, 230' : '42, 62, 28';

    const px = pointer.x * 10;
    const py = pointer.y * 10;

    // 1. Subtle Fullscreen Crosshair Hairlines
    const cx = w * 0.5 + px * 0.4;
    const cy = h * 0.51 + py * 0.4;

    ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.13 : 0.14})`;
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // 2. Dashed Center Framing Box around the Flower
    const boxW = Math.min(w * 0.68, h * 0.56, 600);
    const boxH = boxW * 0.96;
    const bx = cx - boxW * 0.5;
    const by = cy - boxH * 0.5;

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = `rgba(${rgb}, ${0.15 + bloomProgress * 0.06})`;
    ctx.strokeRect(bx, by, boxW, boxH);
    ctx.restore();

    // Corner registration ticks & tiny telemetry numerals
    this.drawCornerTicks(ctx, bx, by, boxW, boxH, rgb, isDark);

    // 3. Constellation Network behind Typography
    this.drawConstellation(ctx, timeSec, bloomProgress, px, py, rgb, nodeRgb);

    ctx.restore();
  }

  drawCornerTicks(ctx, x, y, bw, bh, rgb = '244, 240, 224', isDark = true) {
    const tick = 8;
    ctx.strokeStyle = `rgba(${rgb}, ${isDark ? 0.34 : 0.38})`;
    ctx.lineWidth = 1;

    const corners = [
      [x, y],
      [x + bw, y],
      [x, y + bh],
      [x + bw, y + bh]
    ];

    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.moveTo(cx - tick, cy);
      ctx.lineTo(cx + tick, cy);
      ctx.moveTo(cx, cy - tick);
      ctx.lineTo(cx, cy + tick);
      ctx.stroke();
    });

    // Telemetry numerals along frame margins
    ctx.fillStyle = `rgba(${rgb}, ${isDark ? 0.34 : 0.42})`;
    ctx.font = '300 9px "JetBrains Mono", monospace';
    ctx.fillText('-11.00', Math.max(12, x - 42), y + bh * 0.28);
    ctx.fillText('04.20', Math.min(this.width - 44, x + bw + 10), y + bh * 0.72);
    ctx.fillText('90°', x + bw * 0.76, Math.max(18, y - 8));
  }

  drawConstellation(ctx, t, bloomProgress, px, py, rgb = '244, 240, 224', nodeRgb = '248, 244, 230') {
    const w = this.width;
    const h = this.height;

    const computed = this.nodes.map((n) => ({
      x: (n.rx + Math.sin(t * 0.65 + n.phase) * n.ampX) * w + px * 0.85,
      y: (n.ry + Math.cos(t * 0.55 + n.phase) * n.ampY) * h + py * 0.85,
      r: n.r
    }));

    const maxDist = Math.min(w, h) * 0.22;

    for (let i = 0; i < computed.length; i++) {
      for (let j = i + 1; j < computed.length; j++) {
        const dx = computed[i].x - computed[j].x;
        const dy = computed[i].y - computed[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * (0.19 + bloomProgress * 0.1);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(computed[i].x, computed[i].y);
          ctx.lineTo(computed[j].x, computed[j].y);
          ctx.stroke();
        }
      }
    }

    computed.forEach((pt) => {
      ctx.fillStyle = `rgba(${nodeRgb}, ${0.44 + bloomProgress * 0.22})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
