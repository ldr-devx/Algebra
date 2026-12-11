'use strict';
/* ======================================================
   PLOT 2D en <canvas>: ejes, cuadrícula, curvas, regiones,
   rectángulos, flechas, texto. Coordenadas del mundo (x, y).
   Se adapta al ancho del contenedor y a la densidad de píxeles.
   Arrastre: plot.onDrag((x, y, fase) => ...)
   ====================================================== */
class Plot {
  constructor(canvas, view, opt = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.view = view;                    /* {x:[a,b], y:[c,d]} */
    this.aspect = opt.aspect || 0.75;    /* alto / ancho */
    this.pad = opt.pad || { l: 34, r: 14, t: 14, b: 26 };
    this.draw = opt.draw || (() => {});
    this.equal = !!opt.equal;            /* misma escala en x y en y */
    this.resize();
    new ResizeObserver(() => { this.resize(); this.draw(); }).observe(canvas.parentElement);
  }
  resize() {
    const w = this.cv.parentElement.clientWidth || 360, dpr = window.devicePixelRatio || 1;
    /* alto según la proporción, pero nunca más que ~78 % de la ventana (para que quepa en pantalla) */
    const h = Math.round(Math.min(w * this.aspect, Math.max(260, window.innerHeight * 0.78)));
    this.W = w; this.H = h;
    this.fs = clamp(Math.min(w, h / this.aspect) / 520, 1, 1.55);   /* escala de letra en pantallas grandes */
    this.lw = clamp(this.fs * 0.9, 1, 1.35);                        /* escala del grosor de líneas */
    this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._fit();
  }
  setView(v) { this.view = v; this._fit(); }
  _fit() {
    const { l, r, t, b } = this.pad, [x0, x1] = this.view.x, [y0, y1] = this.view.y;
    let sx = (this.W - l - r) / (x1 - x0), sy = (this.H - t - b) / (y1 - y0);
    this.ox = l; this.oy = t;
    if (this.equal) {
      const s = Math.min(sx, sy); sx = sy = s;
      this.ox = l + ((this.W - l - r) - s * (x1 - x0)) / 2;
      this.oy = t + ((this.H - t - b) - s * (y1 - y0)) / 2;
    }
    this.sx = sx; this.sy = sy;
  }
  X(x) { return this.ox + (x - this.view.x[0]) * this.sx; }
  Y(y) { return this.oy + (this.view.y[1] - y) * this.sy; }
  ix(px) { return this.view.x[0] + (px - this.ox) / this.sx; }
  iy(py) { return this.view.y[1] - (py - this.oy) / this.sy; }
  clear() { const c = this.ctx; c.clearRect(0, 0, this.W, this.H); }
  grid(step = 1, labelEvery = 1, opt = {}) {
    const c = this.ctx, [x0, x1] = this.view.x, [y0, y1] = this.view.y;
    const sy = opt.ystep || step;
    c.lineWidth = 1; c.strokeStyle = rgba(COL.line, .55);
    c.beginPath();
    for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) { c.moveTo(this.X(x), this.Y(y0)); c.lineTo(this.X(x), this.Y(y1)); }
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { c.moveTo(this.X(x0), this.Y(y)); c.lineTo(this.X(x1), this.Y(y)); }
    c.stroke();
    /* ejes */
    c.strokeStyle = COL.muted; c.lineWidth = 1.6; c.beginPath();
    if (y0 <= 0 && y1 >= 0) { c.moveTo(this.X(x0), this.Y(0)); c.lineTo(this.X(x1), this.Y(0)); }
    if (x0 <= 0 && x1 >= 0) { c.moveTo(this.X(0), this.Y(y0)); c.lineTo(this.X(0), this.Y(y1)); }
    c.stroke();
    if (opt.nolabels) return;
    c.fillStyle = COL.muted; c.font = `${Math.round(11 * this.fs)}px JetBrains Mono, monospace`;
    const lx = opt.xlabel || (v => fmt(v, 2)), ly = opt.ylabel || (v => fmt(v, 2));
    const yAx = (y0 <= 0 && y1 >= 0) ? this.Y(0) : this.Y(y0);
    const xAx = (x0 <= 0 && x1 >= 0) ? this.X(0) : this.X(x0);
    c.textAlign = 'center'; c.textBaseline = 'top';
    let k = 0;
    for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step, k++) { if (Math.abs(x) < 1e-9 || (k % labelEvery)) continue; c.fillText(lx(x), this.X(x), Math.min(this.H - 14, yAx + 4)); }
    c.textAlign = 'right'; c.textBaseline = 'middle'; k = 0;
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy, k++) { if (Math.abs(y) < 1e-9 || (k % labelEvery)) continue; c.fillText(ly(y), Math.max(28, xAx - 5), this.Y(y)); }
  }
  path(pts) { const c = this.ctx; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(this.X(x), this.Y(y)) : c.moveTo(this.X(x), this.Y(y))); }
  fn(f, a, b, color, w = 3, n = 240, dash) {
    const pts = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (isFinite(y)) pts.push([x, y]); }
    this.stroke(pts, color, w, dash);
  }
  fnY(g, c0, d0, color, w = 3, n = 240, dash) { /* x = g(y) */
    const pts = []; for (let i = 0; i <= n; i++) { const y = c0 + (d0 - c0) * i / n; pts.push([g(y), y]); }
    this.stroke(pts, color, w, dash);
  }
  stroke(pts, color, w = 2, dash) {
    const c = this.ctx; this.path(pts); c.strokeStyle = color; c.lineWidth = w * this.lw; c.lineJoin = 'round'; c.lineCap = 'round';
    c.setLineDash(dash || []); c.stroke(); c.setLineDash([]);
  }
  poly(pts, fill, stroke, w = 2) {
    const c = this.ctx; this.path(pts); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w * this.lw; c.stroke(); }
  }
  between(top, bot, a, b, fill, n = 160) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; pts.push([x, top(x)]); }
    for (let i = n; i >= 0; i--) { const x = a + (b - a) * i / n; pts.push([x, bot(x)]); }
    this.poly(pts, fill);
  }
  betweenY(right, left, c0, d0, fill, n = 160) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const y = c0 + (d0 - c0) * i / n; pts.push([right(y), y]); }
    for (let i = n; i >= 0; i--) { const y = c0 + (d0 - c0) * i / n; pts.push([left(y), y]); }
    this.poly(pts, fill);
  }
  rect(x0, y0, x1, y1, fill, stroke, w = 1.5) { this.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], fill, stroke, w); }
  line(x0, y0, x1, y1, color, w = 2, dash) { this.stroke([[x0, y0], [x1, y1]], color, w, dash); }
  dot(x, y, color, r = 5) { const c = this.ctx; c.beginPath(); c.arc(this.X(x), this.Y(y), r * this.lw, 0, 2 * PI); c.fillStyle = color; c.fill(); c.lineWidth = 2; c.strokeStyle = COL.bg; c.stroke(); }
  text(s, x, y, color = COL.fg, align = 'center', base = 'middle', size = 13, weight = 700) {
    const c = this.ctx; c.font = `${weight} ${Math.round(size * this.fs)}px Figtree, system-ui, sans-serif`; c.textAlign = align; c.textBaseline = base;
    c.lineWidth = 4; c.strokeStyle = rgba(COL.panel, .85); c.strokeText(s, this.X(x), this.Y(y));
    c.fillStyle = color; c.fillText(s, this.X(x), this.Y(y));
  }
  /* corchete con etiqueta (vertical u horizontal) en coordenadas del mundo */
  brace(x0, y0, x1, y1, label, color, side = 1) {
    const c = this.ctx, X0 = this.X(x0), Y0 = this.Y(y0), X1 = this.X(x1), Y1 = this.Y(y1);
    const s7 = 7 * this.lw, vx = X1 - X0, vy = Y1 - Y0, L = Math.hypot(vx, vy) || 1, nx = -vy / L * side * s7, ny = vx / L * side * s7;
    c.strokeStyle = color; c.lineWidth = 2 * this.lw; c.beginPath();
    c.moveTo(X0, Y0); c.lineTo(X0 + nx, Y0 + ny); c.lineTo(X1 + nx, Y1 + ny); c.lineTo(X1, Y1); c.stroke();
    if (label) {
      c.font = `700 ${Math.round(14 * this.fs)}px Figtree, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      const mx = (X0 + X1) / 2 + nx * 2.6, my = (Y0 + Y1) / 2 + ny * 2.6;
      c.lineWidth = 4; c.strokeStyle = rgba(COL.panel, .9); c.strokeText(label, mx, my); c.fillStyle = color; c.fillText(label, mx, my);
    }
  }
  arrowPx(X0, Y0, X1, Y1, color, w = 2, head = 8) {
    const c = this.ctx, a = Math.atan2(Y1 - Y0, X1 - X0); w *= this.lw; head *= this.lw;
    c.strokeStyle = color; c.fillStyle = color; c.lineWidth = w;
    c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y1); c.stroke();
    c.beginPath(); c.moveTo(X1, Y1); c.lineTo(X1 - head * Math.cos(a - .45), Y1 - head * Math.sin(a - .45)); c.lineTo(X1 - head * Math.cos(a + .45), Y1 - head * Math.sin(a + .45)); c.closePath(); c.fill();
  }
  arrow(x0, y0, x1, y1, color, w = 2, head = 8) { this.arrowPx(this.X(x0), this.Y(y0), this.X(x1), this.Y(y1), color, w, head); }
  onDrag(cb) {
    const cv = this.cv; let on = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [this.ix(e.clientX - r.left), this.iy(e.clientY - r.top)]; };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', e => { on = true; cv.setPointerCapture(e.pointerId); cb(...pos(e), 'down'); });
    cv.addEventListener('pointermove', e => { if (on) cb(...pos(e), 'move'); });
    const up = e => { if (on) { on = false; cb(...pos(e), 'up'); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
}
