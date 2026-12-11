'use strict';
/* ======================================================
   MOTOR 3D MÍNIMO en <canvas> 2D (sin librerías, funciona sin internet)
   - Caras poligonales ordenadas por profundidad (algoritmo del pintor)
   - Sombreado suave según la luz, transparencia por cara
   - Arrastrar para girar la cámara; botones de zoom y vista
   Ejes del mundo: x a la derecha, y hacia arriba, z hacia quien mira.
   El plano de la región (z = 0) coincide con el plano xy de la gráfica 2D.
   ====================================================== */
class Scene3D {
  constructor(canvas, opt = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.aspect = opt.aspect || 0.8;
    this.yaw = opt.yaw ?? -0.55; this.pitch = opt.pitch ?? 0.35; this.dist = opt.dist || 9;
    this.target = opt.target || [0, 0, 0];
    this.home = { yaw: this.yaw, pitch: this.pitch, dist: this.dist };
    this.layers = {};      /* nombre -> {faces, lines, labels} */
    this.spin = false;
    this._resize();
    new ResizeObserver(() => { this._resize(); this.render(); }).observe(canvas.parentElement);
    this._interact();
    this._loop();
  }
  _resize() {
    const w = this.cv.parentElement.clientWidth || 360, dpr = window.devicePixelRatio || 1;
    const h = Math.round(Math.min(w * this.aspect, Math.max(260, window.innerHeight * 0.78)));
    this.W = w; this.H = h; this.fs = clamp(Math.min(w, h) / 520, 1, 1.55); this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px';
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  _interact() {
    const cv = this.cv; let on = false, px = 0, py = 0;
    cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', e => { on = true; px = e.clientX; py = e.clientY; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => {
      if (!on) return;
      this.yaw += (e.clientX - px) * 0.01; this.pitch = clamp(this.pitch + (e.clientY - py) * 0.01, -1.45, 1.45);
      px = e.clientX; py = e.clientY; this.render();
    });
    const up = () => { on = false; cv.style.cursor = 'grab'; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
  _loop() {
    const fr = () => { if (this.spin && !REDUCED && this.cv.offsetParent) { this.yaw += 0.006; this.render(); } requestAnimationFrame(fr); };
    requestAnimationFrame(fr);
  }
  zoom(k) { this.dist = clamp(this.dist * k, 2, 60); this.render(); }
  resetView() { Object.assign(this, this.home); this.render(); }
  set(name, layer) { this.layers[name] = layer; }
  clear(name) { if (name) delete this.layers[name]; else this.layers = {}; }
  /* mundo -> cámara */
  _view(p) {
    const [tx, ty, tz] = this.target;
    let x = p[0] - tx, y = p[1] - ty, z = p[2] - tz;
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    let x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    let y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    return [x1, y2, z2];
  }
  _proj(v) {
    const f = Math.min(this.W, this.H) * 1.25, d = this.dist - v[2];
    const s = f / Math.max(0.3, d);
    return [this.W / 2 + v[0] * s, this.H / 2 - v[1] * s, d];
  }
  render() {
    const c = this.ctx; c.clearRect(0, 0, this.W, this.H);
    const L = [-0.45, 0.62, 0.64];
    const faces = [];
    for (const k in this.layers) {
      const ly = this.layers[k]; if (!ly || ly.hidden) continue;
      for (const f of (ly.faces || [])) {
        const vv = f.v.map(p => this._view(p));
        const pp = vv.map(v => this._proj(v));
        let depth = 0; for (const q of pp) depth += q[2]; depth /= pp.length;
        /* normal en cámara */
        const a = vv[0], b = vv[1], d = vv[vv.length - 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2];
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const nl = Math.hypot(nx, ny, nz) || 1;
        const lit = Math.abs((nx * L[0] + ny * L[1] + nz * L[2]) / nl);
        faces.push({ pp, depth: depth + (f.bias || 0), c: f.c, a: f.a ?? 1, lit, edge: f.edge });
      }
    }
    faces.sort((p, q) => q.depth - p.depth);
    for (const f of faces) {
      const k = 0.34 + 0.66 * f.lit, [r, g, b] = f.c;
      const col = `rgba(${r * k | 0},${g * k | 0},${b * k | 0},${f.a})`;
      c.beginPath(); f.pp.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
      c.fillStyle = col; c.fill();
      if (f.a > 0.9) { c.strokeStyle = col; c.lineWidth = 0.7; c.stroke(); }  /* tapa las rendijas entre caras */
      if (f.edge) { c.strokeStyle = f.edge; c.lineWidth = 1; c.stroke(); }
    }
    /* líneas y etiquetas encima */
    for (const k in this.layers) {
      const ly = this.layers[k]; if (!ly || ly.hidden) continue;
      for (const l of (ly.lines || [])) {
        c.beginPath(); l.pts.forEach((p, i) => { const q = this._proj(this._view(p)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); });
        c.strokeStyle = l.color; c.lineWidth = (l.w || 2) * clamp(this.fs * 0.9, 1, 1.35); c.setLineDash(l.dash || []); c.stroke(); c.setLineDash([]);
      }
      for (const t of (ly.labels || [])) {
        const q = this._proj(this._view(t.p));
        c.font = `700 ${Math.round((t.size || 13) * this.fs)}px Figtree, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 4; c.strokeStyle = rgba(COL.panel, .85); c.strokeText(t.text, q[0], q[1]);
        c.fillStyle = t.color || COL.fg; c.fillText(t.text, q[0], q[1]);
      }
    }
  }
}

/* ---------- geometría de revolución ----------
   axis = {t:'h', k}  recta horizontal y = k   (gira alrededor de ella)
   axis = {t:'v', k}  recta vertical   x = k
   Coordenadas locales: "axial" (a lo largo del eje) y "rho" (distancia con signo al eje). */
function toLocal(axis, x, y) { return axis.t === 'h' ? [x, y - axis.k] : [y, x - axis.k]; }
function toWorld(axis, axial, p1, p2) { return axis.t === 'h' ? [axial, axis.k + p1, p2] : [axis.k + p1, axial, p2]; }
/* punto (rho, θ) en el plano perpendicular; con u > 0 la superficie se "desenrolla"
   alrededor del radio medio rm (u = 1: lámina plana). */
function bend(rho, th, u, rm) {
  if (!u) return [rho * Math.cos(th), rho * Math.sin(th)];
  const sgn = rm < 0 ? -1 : 1, r0 = Math.abs(rm) || 1e-6, d = Math.abs(rho) - r0, s = r0 * th;
  if (u >= 0.999) return [sgn * (r0 + d), s];
  const R = r0 / (1 - u), C = r0 - R, ang = s / R;
  return [sgn * (C + (R + d) * Math.cos(ang)), (R + d) * Math.sin(ang)];
}
/* Gira un perfil (polígono en el plano xy) alrededor del eje, de th0 a th1.
   Devuelve caras para Scene3D. opt: {closed, u, rm, edge, bias} */
function revolve(profile, axis, th0, th1, nth, rgb, alpha = 1, opt = {}) {
  const faces = [], closed = opt.closed !== false, n = profile.length;
  const loc = profile.map(([x, y]) => toLocal(axis, x, y));
  const P = (i, th) => { const [ax, rho] = loc[i]; const [p1, p2] = bend(rho, th, opt.u || 0, opt.rm ?? rho); return toWorld(axis, ax, p1, p2); };
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const i2 = (i + 1) % n;
    if (Math.abs(loc[i][1]) < 1e-9 && Math.abs(loc[i2][1]) < 1e-9) continue;   /* tramo sobre el eje: no genera superficie */
    for (let j = 0; j < nth; j++) {
      const a = th0 + (th1 - th0) * j / nth, b = th0 + (th1 - th0) * (j + 1) / nth;
      faces.push({ v: [P(i, a), P(i2, a), P(i2, b), P(i, b)], c: rgb, a: alpha, bias: opt.bias, edge: opt.edge });
    }
  }
  return faces;
}
/* el perfil plano girado un ángulo th (la "tapa" de un barrido parcial) */
function planeFace(profile, axis, th, rgb, alpha = 1, opt = {}) {
  const v = profile.map(([x, y]) => { const [ax, rho] = toLocal(axis, x, y); const [p1, p2] = bend(rho, th, opt.u || 0, opt.rm ?? rho); return toWorld(axis, ax, p1, p2); });
  return { v, c: rgb, a: alpha, bias: opt.bias, edge: opt.edge };
}
function box(x0, x1, y0, y1, z0, z1, rgb, alpha = 1, edge) {
  const p = (x, y, z) => [x, y, z];
  return [
    [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0)], [p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)],
    [p(x0, y0, z0), p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1)], [p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), p(x1, y0, z1)],
    [p(x0, y0, z0), p(x1, y0, z0), p(x1, y0, z1), p(x0, y0, z1)], [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)]
  ].map(v => ({ v, c: rgb, a: alpha, edge }));
}
/* ejes del mundo como líneas */
function axesLines(ext) {
  const [xa, xb, ya, yb] = ext;
  return [
    { pts: [[xa, 0, 0], [xb, 0, 0]], color: rgba(COL.muted, .8), w: 1.5 },
    { pts: [[0, ya, 0], [0, yb, 0]], color: rgba(COL.muted, .8), w: 1.5 }
  ];
}
function axisLine(axis, a0, a1) {
  return { pts: [toWorld(axis, a0, 0, 0), toWorld(axis, a1, 0, 0)], color: COL.pink, w: 2.5, dash: [8, 6] };
}
/* barra de controles de cámara sobre un canvas 3D */
function camBar(el, scene) {
  el.innerHTML = '<button class="btn sm" type="button" data-z="in" aria-label="Acercar">＋</button><button class="btn sm" type="button" data-z="out" aria-label="Alejar">－</button><button class="btn sm" type="button" data-z="home">Vista inicial</button><button class="btn sm" type="button" data-z="spin" aria-pressed="false">Auto-girar</button>';
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const z = b.dataset.z;
    if (z === 'in') scene.zoom(0.85); else if (z === 'out') scene.zoom(1.18); else if (z === 'home') scene.resetView();
    else { scene.spin = !scene.spin; b.setAttribute('aria-pressed', String(scene.spin)); }
  });
}
