'use strict';
/* ======================================================
   LABORATORIO DE REVOLUCIÓN (compartido por Discos/Arandelas y Envolventes)
   Un preset describe la región con la variable del método:
     v: 'x' | 'y'   variable de integración
     a, b           intervalo
     hi(t), lo(t)   para v='x': y de arriba / abajo;  para v='y': x derecha / izquierda
     axis           {t:'h', k} recta y = k   ·   {t:'v', k} recta x = k
   Si la rebanada es perpendicular al eje → disco/arandela; si es paralela → envolvente.
   ====================================================== */
function revLab(P, PRE, opt = {}) {
  let pre = PRE[0], sweep = 360, mode = opt.mode ?? 1, n = 8, tpos = 0.5, unroll = 0;
  const cv2 = $(`#${P}-cv2`), cv3 = $(`#${P}-cv3`);
  const plot = new Plot(cv2, pre.view, { aspect: 0.9, equal: true, draw: () => draw2() });
  const scene = new Scene3D(cv3, { aspect: 0.9 });
  camBar($(`#${P}-cam`), scene);

  const method = p => ((p.axis.t === 'h') === (p.v === 'x')) ? 'disc' : 'shell';
  const xy = (p, t, s) => p.v === 'x' ? [t, s] : [s, t];          /* (t, valor) -> (x, y) */
  function profile(p, N = 44) {
    const pts = [];
    for (let i = 0; i <= N; i++) { const t = p.a + (p.b - p.a) * i / N; pts.push(xy(p, t, p.hi(t))); }
    for (let i = N; i >= 0; i--) { const t = p.a + (p.b - p.a) * i / N; pts.push(xy(p, t, p.lo(t))); }
    return pts;
  }
  function strip(p, t0, t1) {
    const tm = (t0 + t1) / 2, h = p.hi(tm), l = p.lo(tm);
    return [xy(p, t0, l), xy(p, t1, l), xy(p, t1, h), xy(p, t0, h)];
  }
  /* medidas de la rebanada en t */
  function measure(p, t, dt) {
    const k = p.axis.k, h = p.hi(t), l = p.lo(t);
    if (method(p) === 'disc') {
      const d1 = Math.abs(h - k), d2 = Math.abs(l - k), cross = (h - k) * (l - k) < 0;
      const R = Math.max(d1, d2), r = cross ? 0 : Math.min(d1, d2);
      return { R, r, dV: PI * (R * R - r * r) * dt, kind: r < 1e-9 ? 'disco' : 'arandela' };
    }
    const pp = Math.abs(t - k), hh = Math.abs(h - l);
    return { p: pp, h: hh, dV: 2 * PI * pp * hh * dt, kind: 'envolvente' };
  }
  function frame() {
    const loc = profile(pre, 20).map(([x, y]) => toLocal(pre.axis, x, y));
    const a0 = Math.min(...loc.map(q => q[0])), a1 = Math.max(...loc.map(q => q[0])), R = Math.max(...loc.map(q => Math.abs(q[1])));
    scene.target = toWorld(pre.axis, (a0 + a1) / 2, 0, 0);
    scene.dist = scene.home.dist = 2.6 * Math.max(a1 - a0, 2 * R, 1);
    return { a0, a1, R };
  }
  let ext = frame();
  function build3() {
    const th = sweep / 180 * PI, m = method(pre), dt = (pre.b - pre.a) / n;
    scene.clear();
    const prof = profile(pre);
    const solidA = mode === 0 ? 0.92 : 0.13;
    const nth = Math.max(4, Math.round(40 * sweep / 360));
    if (sweep > 0.5) scene.set('solid', { faces: revolve(prof, pre.axis, 0, th, nth, RGB.cyan, solidA) });
    /* la región plana: en su lugar (θ = 0) y la que se mueve (θ = sweep) */
    const faces = [planeFace(prof, pre.axis, 0, RGB.lime, 0.55, { edge: COL.lime })];
    if (sweep < 359.5) faces.push(planeFace(prof, pre.axis, th, RGB.lime, 0.8, { edge: COL.lime }));
    scene.set('region', { faces });
    if (mode === 1) {
      const t0 = pre.a + (pre.b - pre.a) * tpos - dt / 2, t1 = t0 + dt;
      const st = strip(pre, Math.max(pre.a, t0), Math.min(pre.b, t1));
      const tm = (t0 + t1) / 2, rmid = toLocal(pre.axis, ...xy(pre, tm, pre.hi(tm)))[1];
      const o = m === 'shell' && unroll > 0 ? { u: unroll, rm: rmid } : {};
      scene.set('slice', { faces: revolve(st, pre.axis, -PI, PI, 36, RGB.amber, 1, o) });
    }
    if (mode === 2) {
      const faces2 = [];
      for (let i = 0; i < n; i++) {
        const st = strip(pre, pre.a + i * dt, pre.a + (i + 1) * dt);
        faces2.push(...revolve(st, pre.axis, 0, Math.max(th, 0.05), Math.max(4, Math.round(26 * sweep / 360)), i % 2 ? RGB.amber : RGB.violet, 0.96));
      }
      scene.set('stack', { faces: faces2 });
    }
    const L = Math.max(ext.a1 - ext.a0, 1);
    scene.set('axes', { lines: [axisLine(pre.axis, ext.a0 - 0.35 * L, ext.a1 + 0.35 * L), ...axesLines([pre.view.x[0], pre.view.x[1], pre.view.y[0], pre.view.y[1]])] });
    scene.render();
  }
  function draw2() {
    plot.clear(); plot.grid(pre.grid || 1, 1);
    const prof = profile(pre), m = method(pre), k = pre.axis.k;
    /* reflejo de la región al otro lado del eje: ayuda a imaginar el sólido */
    const mir = prof.map(([x, y]) => pre.axis.t === 'h' ? [x, 2 * k - y] : [2 * k - x, y]);
    plot.poly(mir, rgba(COL.cyan, .08), rgba(COL.cyan, .35), 1);
    plot.poly(prof, rgba(COL.lime, .22), COL.lime, 2.2);
    (pre.curves || []).forEach(cu => cu.y ? plot.fnY(cu.f, cu.a, cu.b, COL[cu.c] || COL.fg, 2.2) : plot.fn(cu.f, cu.a, cu.b, COL[cu.c] || COL.fg, 2.2));
    /* eje de giro */
    const [x0, x1] = pre.view.x, [y0, y1] = pre.view.y;
    if (pre.axis.t === 'h') plot.line(x0, k, x1, k, COL.pink, 2.5, [8, 6]); else plot.line(k, y0, k, y1, COL.pink, 2.5, [8, 6]);
    /* rebanadas */
    const dt = (pre.b - pre.a) / n;
    if (mode === 2) for (let i = 0; i < n; i++) plot.poly(strip(pre, pre.a + i * dt, pre.a + (i + 1) * dt), rgba(i % 2 ? COL.amber : COL.violet, .55), null);
    const t0 = Math.max(pre.a, pre.a + (pre.b - pre.a) * tpos - dt / 2), t1 = Math.min(pre.b, t0 + dt), tm = (t0 + t1) / 2;
    if (mode !== 0) {
      plot.poly(strip(pre, t0, t1), rgba(COL.amber, .9), COL.amber, 1.5);
      const h = pre.hi(tm), l = pre.lo(tm);
      if (m === 'disc') {
        const mm = measure(pre, tm, dt), far = Math.abs(h - k) >= Math.abs(l - k) ? h : l, near_ = far === h ? l : h;
        plot.brace(...xy(pre, t1 + dt * .3, k), ...xy(pre, t1 + dt * .3, far), 'R', COL.pink, pre.v === 'x' ? 1 : -1);
        if (mm.r > 1e-9) plot.brace(...xy(pre, t0 - dt * .3, k), ...xy(pre, t0 - dt * .3, near_), 'r', COL.cyan, pre.v === 'x' ? -1 : 1);
      } else {
        plot.brace(...xy(pre, k, (h + l) / 2), ...xy(pre, tm, (h + l) / 2), 'p', COL.pink, 1);
        plot.brace(...xy(pre, t1 + dt * .3, l), ...xy(pre, t1 + dt * .3, h), 'h', COL.cyan, pre.v === 'x' ? 1 : -1);
      }
    }
    (pre.labels || []).forEach(([s, x, y, c]) => plot.text(s, x, y, c || COL.fg));
    readout(t0, t1);
  }
  function readout(t0, t1) {
    const dt = (pre.b - pre.a) / n, m = method(pre), v = pre.v, d = 'Δ' + v;
    const sum = Array.from({ length: n }, (_, i) => measure(pre, pre.a + (i + .5) * dt, dt).dV).reduce((s, x) => s + x, 0);
    const mm = measure(pre, (t0 + t1) / 2, dt);
    const sliceTxt = m === 'disc'
      ? `${mm.kind}: R = ${fmt(mm.R)}${mm.r > 1e-9 ? `, r = ${fmt(mm.r)}` : ''} → ΔV = π(${fmt(mm.R)}²${mm.r > 1e-9 ? ` − ${fmt(mm.r)}²` : ''})·${fmt(dt)} = ${fmt(mm.dV)}`
      : `envolvente: p = ${fmt(mm.p)}, h = ${fmt(mm.h)} → ΔV = 2π·${fmt(mm.p)}·${fmt(mm.h)}·${fmt(dt)} = ${fmt(mm.dV)}`;
    $(`#${P}-read`).innerHTML = `
      <div class="kv"><span>Método</span><b>${m === 'disc' ? (mm.kind === 'disco' ? 'Discos' : 'Arandelas') + ` (rebanada ⟂ al eje, en ${d})` : `Envolventes (rebanada ∥ al eje, en ${d})`}</b></div>
      <div class="kv"><span>Rebanada en ${v} = ${fmt((t0 + t1) / 2)}</span><b>${sliceTxt}</b></div>
      <div class="kv"><span>Suma de ${n} rebanadas</span><b class="c-amber">${fmt(sum, 4)}</b></div>
      <div class="kv"><span>Volumen exacto</span><b class="c-lime">${pre.exactStr} ≈ ${fmt(pre.exact, 4)}</b></div>`;
    $(`#${P}-form`).innerHTML = `<p class="fx">V = ${pre.f}</p>${pre.note ? `<p class="sub">${pre.note}</p>` : ''}`;
    $(`#${P}-bar`).style.width = clamp(sum / pre.exact * 100, 0, 110) + '%';
  }
  const all = () => { draw2(); build3(); };
  /* controles */
  const preC = chips($(`#${P}-pre`), PRE.map(p => p.name), k => load(k));
  const swS = slider($(`#${P}-sweep`), { min: 0, max: 360, value: sweep, fmt: v => v + '°', onInput: v => { sweep = v; build3(); } });
  const modeC = chips($(`#${P}-mode`), ['Sólido completo', 'Una rebanada', 'n rebanadas'], k => { mode = k; all(); }, mode);
  const nS = slider($(`#${P}-n`), { min: 1, max: 40, value: n, onInput: v => { n = v; all(); } });
  const tS = slider($(`#${P}-t`), { min: 0, max: 1, step: 0.01, value: tpos, fmt: v => fmt(pre.a + (pre.b - pre.a) * v, 2), onInput: v => { tpos = v; all(); } });
  let unS = null;
  if ($(`#${P}-unroll`)) unS = slider($(`#${P}-unroll`), { min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { unroll = v; if (mode !== 1) { mode = 1; modeC.set(1); draw2(); } build3(); } });
  plot.onDrag((x, y) => { const t = pre.v === 'x' ? x : y; tpos = clamp((t - pre.a) / (pre.b - pre.a), 0, 1); tS.set(tpos, false); all(); });
  let busy = false;
  async function spinIn() {
    if (busy) return; busy = true;
    await anim(2600, t => { sweep = Math.round(360 * ease(t)); swS.set(sweep, false); build3(); });
    busy = false;
  }
  $(`#${P}-play`).addEventListener('click', spinIn);
  if ($(`#${P}-unplay`)) $(`#${P}-unplay`).addEventListener('click', async () => {
    if (busy) return; busy = true; mode = 1; modeC.set(1); draw2();
    const go = unroll < 0.5 ? 1 : 0, from = unroll;
    await anim(2200, t => { unroll = lerp(from, go, ease(t)); unS.set(unroll, false); build3(); });
    busy = false;
  });
  function load(k, o = {}) {
    pre = PRE[k]; preC.set(k); plot.setView(pre.view); ext = frame(); scene.resetView();
    tS.set(0.5, false); tpos = 0.5;
    if (o.mode != null) { mode = o.mode; modeC.set(mode); }
    if (o.n) { n = o.n; nS.set(n, false); }
    if (unS) { unroll = 0; unS.set(0, false); }
    if (o.spin) { sweep = 0; swS.set(0, false); all(); spinIn(); } else all();
  }
  (ON_SHOW[opt.tab] = ON_SHOW[opt.tab] || []).push(() => { plot.resize(); all(); });
  all();
  return { load, get pre() { return pre; } };
}
