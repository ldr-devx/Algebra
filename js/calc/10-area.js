'use strict';
/* ======================================================
   TEMA 1 · ÁREA ENTRE CURVAS
   Rectángulos de Riemann entre dos curvas, en dx (Caso I) o dy (Caso II).
   ====================================================== */
(() => {
  const s25 = y => Math.sqrt(Math.max(0, 25 - 4 * y));
  const PRE = [
    {
      name: 'Guía ej. 1: y = 5x − x², y = x', exact: 32 / 3, exactStr: '32/3 ≈ 10.667',
      view: { x: [-0.6, 5.4], y: [-0.6, 6.8] },
      dx: { a: 0, b: 4, top: x => 5 * x - x * x, bot: x => x, f: `${INT(0, 4, '[(5x − x²) − x]')} = ${INT(0, 4, '(4x − x²)')}`, n: 'Una sola integral: arriba siempre está la parábola.' },
      dy: { c: 0, d: 6.25, right: y => y <= 4 ? y : (5 + s25(y)) / 2, left: y => (5 - s25(y)) / 2, f: `${INT(0, 4, '[y − x<sub>L</sub>(y)]', 'dy')} + ${INT(4, '25/4', '[x<sub>R</sub>(y) − x<sub>L</sub>(y)]', 'dy')}`, n: '¡Ojo! En dy la curva de la derecha cambia en y = 4: hacen falta DOS integrales y despejar x de la parábola. Aquí dx es mucho mejor.' },
      top: 'y = 5x − x²', bot: 'y = x'
    },
    {
      name: 'Caso II: y² = 2x + 6, y = x − 1', exact: 18, exactStr: '18',
      view: { x: [-3.8, 6], y: [-3, 5] },
      dx: { a: -3, b: 5, top: x => Math.sqrt(Math.max(0, 2 * x + 6)), bot: x => x < -1 ? -Math.sqrt(Math.max(0, 2 * x + 6)) : x - 1, f: `${INT(-3, -1, '2√(2x+6)')} + ${INT(-1, 5, '[√(2x+6) − (x − 1)]')}`, n: 'En dx la curva de abajo cambia en x = −1: DOS integrales y raíces cuadradas. Incómodo.' },
      dy: { c: -2, d: 4, right: y => y + 1, left: y => (y * y - 6) / 2, f: `${INT(-2, 4, '[(y + 1) − (y² − 6)/2]', 'dy')}`, n: 'En dy siempre está la recta a la derecha y la parábola a la izquierda: UNA integral con polinomios. Aquí gana dy.' },
      top: 'x = (y² − 6)/2', bot: 'y = x − 1'
    },
    {
      name: 'y = √x, y = x²', exact: 1 / 3, exactStr: '1/3',
      view: { x: [-0.25, 1.35], y: [-0.25, 1.3] },
      dx: { a: 0, b: 1, top: x => Math.sqrt(Math.max(0, x)), bot: x => x * x, f: INT(0, 1, '(√x − x²)'), n: 'Arriba √x, abajo x².' },
      dy: { c: 0, d: 1, right: y => Math.sqrt(Math.max(0, y)), left: y => y * y, f: INT(0, 1, '(√y − y²)', 'dy'), n: 'La región es simétrica respecto a y = x: en dy sale la misma integral.' },
      top: 'y = √x', bot: 'y = x²'
    }
  ];
  let pre = PRE[0], dir = 'dx', kind = 0.5, n = 6, hi = 2, build = 1;
  const cv = $('#ar-cv'), plot = new Plot(cv, pre.view, { aspect: 0.82, draw: () => draw() });
  const KINDS = [0, 0.5, 1];

  function slices() {
    const out = [];
    if (dir === 'dx') {
      const { a, b, top, bot } = pre.dx, h = (b - a) / n;
      for (let i = 0; i < n; i++) { const s = a + (i + kind) * h; out.push({ t0: a + i * h, t1: a + (i + 1) * h, hi: top(s), lo: bot(s), s }); }
    } else {
      const { c, d, right, left } = pre.dy, h = (d - c) / n;
      for (let i = 0; i < n; i++) { const s = c + (i + kind) * h; out.push({ t0: c + i * h, t1: c + (i + 1) * h, hi: right(s), lo: left(s), s }); }
    }
    return out;
  }
  function draw() {
    plot.clear(); plot.grid(1, 1);
    const D = pre.dx;
    /* región exacta */
    if (dir === 'dx') plot.between(D.top, D.bot, D.a, D.b, rgba(COL.cyan, .16));
    else plot.betweenY(pre.dy.right, pre.dy.left, pre.dy.c, pre.dy.d, rgba(COL.cyan, .16));
    const sl = slices(), shown = Math.ceil(n * build);
    sl.slice(0, shown).forEach((r, i) => {
      const on = i === hi;
      const fill = on ? rgba(COL.amber, .75) : rgba(COL.amber, .28), st = on ? COL.amber : rgba(COL.amber, .7);
      if (dir === 'dx') plot.rect(r.t0, r.lo, r.t1, r.hi, fill, st, on ? 2 : 1);
      else plot.rect(r.lo, r.t0, r.hi, r.t1, fill, st, on ? 2 : 1);
    });
    /* curvas */
    const [x0, x1] = pre.view.x;
    if (pre === PRE[1]) {
      plot.fnY(y => (y * y - 6) / 2, -3, 5, COL.pink, 3);
      plot.fn(x => x - 1, x0, x1, COL.cyan, 3);
    } else if (pre === PRE[0]) {
      plot.fn(x => 5 * x - x * x, x0, x1, COL.pink, 3); plot.fn(x => x, x0, x1, COL.cyan, 3);
    } else {
      plot.fn(x => Math.sqrt(Math.max(0, x)), 0, x1, COL.pink, 3); plot.fn(x => x * x, x0, 1.14, COL.cyan, 3);
    }
    /* rectángulo típico con sus medidas */
    const r = sl[hi];
    if (r && hi < shown) {
      if (dir === 'dx') {
        plot.brace(r.t1, r.lo, r.t1, r.hi, 'y_S − y_I', COL.fg, 1);
        plot.brace(r.t0, r.lo, r.t1, r.lo, 'Δx', COL.fg, -1);
        plot.dot(r.s, r.hi, COL.pink, 4); plot.dot(r.s, r.lo, COL.cyan, 4);
      } else {
        plot.brace(r.lo, r.t1, r.hi, r.t1, 'x_R − x_L', COL.fg, 1);
        plot.brace(r.hi, r.t0, r.hi, r.t1, 'Δy', COL.fg, -1);
        plot.dot(r.hi, r.s, COL.pink, 4); plot.dot(r.lo, r.s, COL.cyan, 4);
      }
    }
    plot.text(pre.top, pre.view.x[0] + 0.05 * (x1 - x0), pre.view.y[1] - 0.05 * (pre.view.y[1] - pre.view.y[0]), COL.pink, 'left');
    plot.text(pre.bot, pre.view.x[0] + 0.05 * (x1 - x0), pre.view.y[1] - 0.12 * (pre.view.y[1] - pre.view.y[0]), COL.cyan, 'left');
    readout(sl, shown);
  }
  function readout(sl, shown) {
    const w = sl[0] ? sl[0].t1 - sl[0].t0 : 0;
    const sum = sl.slice(0, shown).reduce((s, r) => s + (r.hi - r.lo) * w, 0);
    const r = sl[hi], d = dir === 'dx' ? 'Δx' : 'Δy';
    $('#ar-read').innerHTML = `
      <div class="kv"><span>Rectángulo ${hi + 1}</span><b>altura ${fmt(r.hi - r.lo)} × ${d} ${fmt(w)} = ${fmt((r.hi - r.lo) * w)}</b></div>
      <div class="kv"><span>Suma de ${shown} rectángulos</span><b class="c-amber">${fmt(sum, 4)}</b></div>
      <div class="kv"><span>Área exacta (integral)</span><b class="c-lime">${pre.exactStr}</b></div>
      <div class="kv"><span>Error</span><b>${fmt(Math.abs(sum - pre.exact), 4)}</b></div>`;
    $('#ar-bar').style.width = clamp(sum / pre.exact * 100, 0, 110) + '%';
    const D = pre[dir];
    $('#ar-form').innerHTML = `<p class="fx">A = ${D.f}</p><p class="sub">${D.n}</p>`;
  }
  /* controles */
  chips($('#ar-pre'), PRE.map(p => p.name), k => { pre = PRE[k]; plot.setView(pre.view); hi = Math.min(hi, n - 1); draw(); });
  const dirC = chips($('#ar-dir'), ['Rebanar en x (dx) · Caso I', 'Rebanar en y (dy) · Caso II'], k => { dir = k ? 'dy' : 'dx'; draw(); });
  chips($('#ar-kind'), ['Izquierda', 'Punto medio', 'Derecha'], k => { kind = KINDS[k]; draw(); }, 1);
  const nS = slider($('#ar-n'), { min: 1, max: 200, value: n, onInput: v => { n = v; hi = Math.min(hi, n - 1); build = 1; draw(); } });
  plot.onDrag((x, y) => {
    const sl = slices(), t = dir === 'dx' ? x : y; const k = sl.findIndex(r => t >= r.t0 && t < r.t1);
    if (k >= 0 && k !== hi) { hi = k; draw(); }
  });
  let busy = false;
  $('#ar-play').addEventListener('click', async () => {
    if (busy) return; busy = true;
    await anim(3500, t => { const v = Math.max(1, Math.round(1 + 199 * t * t)); n = v; nS.set(v, false); hi = Math.min(hi, n - 1); draw(); });
    busy = false;
  });
  $('#ar-build').addEventListener('click', async () => {
    if (busy) return; busy = true;
    if (n > 24) { n = 10; nS.set(10, false); hi = 3; }
    await anim(n * 320, t => { build = t; draw(); });
    build = 1; busy = false; draw();
  });
  (ON_SHOW.area = ON_SHOW.area || []).push(() => { plot.resize(); draw(); });
  draw();

  /* ---------- ejercicio guiado: guía ej. 1 ---------- */
  const usePre = (k, d = 'dx', nn = 6) => () => { $$('#ar-pre .chip')[k].click(); dirC.set(d === 'dx' ? 0 : 1); dir = d; n = nn; nS.set(nn, false); hi = Math.floor(nn / 2); draw(); };
  guide($('#ar-guide'), {
    key: 'g-area', id: 'e1', title: 'Ejercicio guiado · Guía, ejercicio 1',
    intro: 'Región R acotada por y = 5x − x² y y = x. Vamos paso a paso, como en el pizarrón.',
    steps: [
      { t: '<b>a) Bosquejo.</b> La parábola y = 5x − x² abre hacia abajo (el x² es negativo), corta el eje x en 0 y en 5. La recta y = x pasa por el origen. Mira la región sombreada.', go: usePre(0, 'dx', 6) },
      { t: '<b>Puntos de corte.</b> Iguala las curvas: 5x − x² = x ⇒ 4x − x² = 0 ⇒ x(4 − x) = 0. ¿Cuál es el corte que NO es x = 0?', ask: { ans: 4, canon: '4', label: 'x =' }, after: 'Los límites de integración son a = 0 y b = 4.' },
      { t: '<b>¿Quién está arriba?</b> Prueba un punto intermedio, x = 1: la parábola da 5·1 − 1 = 4 y la recta da 1. ¿Cuánto mide la altura y<sub>S</sub> − y<sub>I</sub> en x = 1?', ask: { ans: 3, canon: '3', label: 'altura =' }, after: 'Arriba (y<sub>S</sub>) está la parábola y abajo (y<sub>I</sub>) la recta. Altura: (5x − x²) − x = 4x − x².' },
      { t: '<b>b) Suma de Riemann.</b> Partimos [0, 4] en n rectángulos de ancho Δx = 4/n. Cada uno tiene área (y<sub>S</sub> − y<sub>I</sub>)·Δx y la suma de todas aproxima el área. Pulsa el botón y mira cómo la suma se acerca al valor exacto al crecer n.', go: () => { usePre(0, 'dx', 4)(); $('#ar-play').click(); }, goLabel: 'Animar n → ∞' },
      { t: '<b>c) Integral.</b> Cuando n → ∞ la suma se vuelve la integral: A = ∫₀⁴ (4x − x²) dx = [2x² − x³/3]₀⁴. ¿Cuánto vale?', ask: { ans: 32 / 3, canon: '32/3 ≈ 10.667 unidades²', label: 'A =' }, after: '2·16 − 64/3 = 96/3 − 64/3 = <b>32/3 unidades²</b>. Coincide con la clave de la guía.' },
      { t: '<b>Pregunta de examen:</b> ¿por qué aquí conviene rebanar en dx y no en dy? Cambia a "Rebanar en y" y observa qué pasa en y = 4.', go: usePre(0, 'dy', 12), goLabel: 'Ver la región rebanada en dy' }
    ]
  });
})();
