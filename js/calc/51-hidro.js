'use strict';
/* ======================================================
   TEMA 9 · PRESIÓN Y FUERZA HIDROSTÁTICA (guía ej. 13)
   P = ρgh crece con la profundidad. En una placa vertical cada franja
   horizontal siente una presión distinta:  ΔF = ρg·h·L(h)·Δh.
   ====================================================== */
(() => {
  const RG = 1000 * 9.8;
  /* forma de la placa: alto H, ancho L(s) y borde izquierdo xl(s), con s = distancia desde el borde superior */
  const PL = [
    { name: 'Guía 13a · cuadrado 2 × 2', H: 2, top: 2, L: () => 2, xl: () => 0, exactStr: '117 600 N', f: `ρg ${INT(2, 4, 'h · 2', 'dh')}` },
    { name: 'Guía 13b · triángulo 6 × 9', H: 9, top: 3, L: s => 6 * s / 9, xl: () => 0, exactStr: '2 381 400 N', f: `ρg ${INT(3, 12, 'h · (2/3)(h − 3)', 'dh')}` },
    { name: 'Semicírculo r = 3 (diámetro en la superficie)', H: 3, top: 0, L: s => 2 * Math.sqrt(Math.max(0, 9 - s * s)), xl: s => -Math.sqrt(Math.max(0, 9 - s * s)), exactStr: '18ρg = 176 400 N', f: `ρg ${INT(0, 3, 'h · 2√(9 − h²)', 'dh')}` },
    { name: 'Triángulo con la punta abajo', H: 3, top: 0, L: s => 4 * (1 - s / 3), xl: s => -2 * (1 - s / 3), exactStr: '6ρg = 58 800 N', f: `ρg ${INT(0, 3, 'h · 4(1 − h/3)', 'dh')}` }
  ];
  let pl = PL[0], top = pl.top, n = 10, sel = 0.5, sink = 1;
  const pv = new Plot($('#hd-cv'), { x: [-6, 10], y: [-14, 1.5] }, { aspect: 1.0, equal: true, draw: () => draw() });
  const F = () => simpson(s => RG * (top + s) * pl.L(s), 0, pl.H, 600);
  function draw() {
    const depth = pl.top + pl.H + 2, left = Math.min(-1, pl.xl(pl.H / 2) - 1.5, pl.xl(0) - 1.5) - 2;
    const width = Math.max(...Array.from({ length: 20 }, (_, i) => pl.xl(pl.H * i / 19) + pl.L(pl.H * i / 19)));
    pv.setView({ x: [left - 1, width + 4], y: [-Math.max(depth, top + pl.H + 2), 1.5] });
    pv.clear();
    const [x0, x1] = pv.view.x, yb = pv.view.y[0];
    /* agua con degradado según la profundidad */
    const c = pv.ctx, g = c.createLinearGradient(0, pv.Y(0), 0, pv.Y(yb));
    g.addColorStop(0, rgba(COL.water, .25)); g.addColorStop(1, rgba(COL.water, .75));
    c.fillStyle = g; c.fillRect(pv.X(x0), pv.Y(0), pv.X(x1) - pv.X(x0), pv.Y(yb) - pv.Y(0));
    pv.line(x0, 0, x1, 0, COL.water, 2.5);
    pv.text('superficie', x0 + 0.3, 0.6, COL.water, 'left', 'middle', 12);
    /* escala de profundidad */
    for (let d = 0; d <= -yb; d++) { pv.line(x0 + .1, -d, x0 + .5, -d, COL.muted, 1); if (!(d % 2)) pv.text(d + ' m', x0 + .7, -d, COL.muted, 'left', 'middle', 11, 600); }
    /* placa: sube desde arriba al "sumergir" */
    const off = lerp(-(top + pl.H + 1), 0, ease(sink)), tY = -(top) - off;
    const T = s => tY - s;   /* y del mundo para la franja s */
    const pts = [];
    for (let i = 0; i <= 40; i++) { const s = pl.H * i / 40; pts.push([pl.xl(s), T(s)]); }
    for (let i = 40; i >= 0; i--) { const s = pl.H * i / 40; pts.push([pl.xl(s) + pl.L(s), T(s)]); }
    pv.poly(pts, rgba(COL.pink, .35), COL.pink, 2);
    /* franjas coloreadas por presión + flechas de empuje */
    const ds = pl.H / n, hMax = top + pl.H;
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * ds, h = -T(s), x = pl.xl(s), L = pl.L(s);
      if (h < 0) continue;
      const k = clamp(h / hMax, 0, 1);
      pv.rect(x, T(i * ds), x + L, T((i + 1) * ds), rgba(COL.amber, .15 + .6 * k), rgba(COL.bg, .4), 1);
      const len = 0.25 + 1.6 * h / hMax;
      if (L > 0.05) pv.arrow(x - len - 0.15, T(s), x - 0.08, T(s), rgba(COL.cyan, .95), 2, 7);
    }
    /* franja seleccionada */
    const si = Math.min(n - 1, Math.floor(sel * n)), s = (si + .5) * ds, h = -T(s), L = pl.L(s), x = pl.xl(s);
    pv.rect(x, T(si * ds), x + L, T((si + 1) * ds), null, COL.fg, 2.5);
    pv.brace(x, T((si + 1) * ds), x + L, T((si + 1) * ds), 'L(h)', COL.fg, -1);
    pv.line(x + L + 0.6, 0, x + L + 0.6, T(s), COL.lime, 2, [5, 4]); pv.text('h = ' + fmt(h, 2), x + L + 0.8, T(s) / 2, COL.lime, 'left');
    const sum = Array.from({ length: n }, (_, i) => { const ss = (i + .5) * ds; return RG * (top + ss) * pl.L(ss) * ds; }).reduce((a, b) => a + b, 0);
    $('#hd-read').innerHTML = `
      <div class="kv"><span>Franja a h = ${fmt(top + s, 2)} m</span><b>P = ρgh = ${fmt(RG * (top + s), 0)} Pa · L = ${fmt(L, 3)} m</b></div>
      <div class="kv"><span>Fuerza sobre la franja (Δh = ${fmt(ds, 3)})</span><b>ΔF = P·L·Δh = ${fmt(RG * (top + s) * L * ds, 0)} N</b></div>
      <div class="kv"><span>Suma de Riemann (${n} franjas)</span><b class="c-amber">${fmt(sum, 0)} N</b></div>
      <div class="kv"><span>Fuerza exacta</span><b class="c-lime">${top === pl.top ? pl.exactStr + ' · ' : ''}${fmt(F(), 0)} N</b></div>`;
    $('#hd-form').innerHTML = `<p class="fx">F = ${top === pl.top ? pl.f : `ρg ${INT(fmt(top, 1), fmt(top + pl.H, 1), 'h · L(h)', 'dh')}`}</p><p class="sub">ρg = 1000 · 9.8 = 9800 N/m³. Mueve la placa: cuanto más honda, mayor la fuerza (aunque la placa sea la misma).</p>`;
    $('#hd-gauge').style.height = clamp(h / 14 * 100, 2, 100) + '%';
    $('#hd-p').textContent = fmt(RG * Math.max(0, h) / 1000, 1) + ' kPa';
  }
  const plC = chips($('#hd-pre'), PL.map(p => p.name), k => { pl = PL[k]; top = pl.top; dS.set(top, false); draw(); });
  const dS = slider($('#hd-d'), { min: 0, max: 6, step: 0.5, value: top, fmt: v => v + ' m', onInput: v => { top = v; draw(); } });
  const nS = slider($('#hd-n'), { min: 1, max: 40, value: n, onInput: v => { n = v; draw(); } });
  pv.onDrag((x, y) => { sel = clamp((-y - top) / pl.H, 0, 0.999); draw(); });
  let busy = false;
  $('#hd-play').addEventListener('click', async () => {
    if (busy) return; busy = true; await anim(2200, t => { sink = t; draw(); }); sink = 1; busy = false;
  });
  (ON_SHOW.hidro = ON_SHOW.hidro || []).push(() => { pv.resize(); draw(); });
  draw();

  const use = k => () => { plC.set(k); pl = PL[k]; top = pl.top; dS.set(top, false); n = 10; nS.set(10, false); sink = 0; draw(); $('#hd-play').click(); };
  guide($('#hd-guide'), {
    key: 'g-hidro', id: 'e13', title: 'Ejercicio guiado · Guía, ejercicio 13',
    intro: 'La presión NO es la misma en toda la placa: crece con la profundidad. Por eso no basta con "presión × área": hay que rebanar en franjas horizontales (cada una a su propia profundidad).',
    steps: [
      { t: '<b>13a i) Riemann.</b> Placa cuadrada 2 × 2 con el borde superior a 2 m. Partimos en n franjas horizontales de alto Δh. La franja a profundidad h<sub>i</sub> soporta presión ρg·h<sub>i</sub> sobre un área 2·Δh: ΔF ≈ ρg·h<sub>i</sub>·2·Δh.', go: use(0), goLabel: 'Sumergir la placa' },
      { t: 'La presión en el borde de abajo (h = 4 m), en Pa, es ρg·4 = ?', ask: { ans: RG * 4, canon: '39 200 Pa', label: 'P =' } },
      { t: '<b>13a ii) Integral.</b> F = ρg∫₂⁴ h·2 dh = 9800·[h²]₂⁴. ¿Cuánto vale F?', ask: { ans: 117600, canon: '117 600 N' }, after: 'Coincide con la clave. Arrastra el control de profundidad: si la placa baja, F aumenta.' },
      { t: '<b>13b) Triángulo.</b> La punta está a 3 m, el alto es 9 y la base 6 está abajo (h = 12). Por semejanza, el ancho a la profundidad h es L(h) = 6(h − 3)/9. ¿Cuánto vale L(6)?', go: use(1), goLabel: 'Sumergir el triángulo', ask: { ans: 2, canon: '2 m', label: 'L(6) =' } },
      { t: 'F = ρg∫₃¹² h·(2/3)(h − 3) dh = 9800·243. ¿Cuánto vale F?', ask: { ans: 2381400, canon: '2 381 400 N' }, after: '(2/3)∫₃¹² (h² − 3h) dh = (2/3)(567 − 202.5) = 243. F = 9800·243 = <b>2 381 400 N</b>.' }
    ]
  });
})();
