'use strict';
/* ======================================================
   TEMA 5 · LONGITUD DE ARCO (guía ej. 7)
   Una poligonal de n segmentos rectos aproxima la curva; cada segmento
   mide √(Δx² + Δy²) = √(1 + (Δy/Δx)²)·Δx  →  ∫ √(1 + f'(x)²) dx.
   ====================================================== */
(() => {
  const PRE = [
    { name: 'Guía 7 · y = ln(sec x)', f: x => Math.log(1 / Math.cos(x)), a: 0, b: PI / 4, exact: Math.log(Math.SQRT2 + 1), exactStr: 'ln(√2 + 1)', view: { x: [-0.1, 0.95], y: [-0.55, 0.5] },
      d: 'tan x', root: 'sec x', f2: `${INT(0, 'π/4', '√(1 + tan²x)')} = ${INT(0, 'π/4', 'sec x')}`, note: '1 + tan²x = sec²x: la raíz desaparece. ∫sec x dx = ln|sec x + tan x|.' },
    { name: 'y = x^(3/2)', f: x => x ** 1.5, a: 0, b: 4, exact: 8 / 27 * (10 ** 1.5 - 1), exactStr: '(8/27)(10√10 − 1)', view: { x: [-0.4, 4.8], y: [-3.4, 8.6] },
      d: '(3/2)√x', root: '√(1 + 9x/4)', f2: INT(0, 4, '√(1 + 9x/4)'), note: 'Sustitución u = 1 + 9x/4.' },
    { name: 'y = x²', f: x => x * x, a: 0, b: 1, exact: Math.sqrt(5) / 2 + Math.log(2 + Math.sqrt(5)) / 4, exactStr: '√5/2 + ¼·ln(2 + √5)', view: { x: [-0.15, 1.3], y: [-0.45, 1.15] },
      d: '2x', root: '√(1 + 4x²)', f2: INT(0, 1, '√(1 + 4x²)'), note: 'Sale con sustitución trigonométrica (2x = tan θ).' },
    { name: 'y = sen x (sin fórmula)', f: Math.sin, a: 0, b: PI, exact: simpson(x => Math.sqrt(1 + Math.cos(x) ** 2), 0, PI, 2000), exactStr: 'solo numérica', view: { x: [-0.2, 3.5], y: [-1.6, 1.4] },
      d: 'cos x', root: '√(1 + cos²x)', f2: INT(0, 'π', '√(1 + cos²x)'), note: 'Esta integral NO tiene antiderivada elemental: se calcula con métodos numéricos. ¡La poligonal es exactamente eso!' }
  ];
  let pre = PRE[0], n = 4, hi = 1, u = 0;
  const plot = new Plot($('#ac-cv'), pre.view, { aspect: 0.78, equal: true, draw: () => draw() });
  const zoom = new Plot($('#ac-zoom'), { x: [0, 1], y: [0, 1] }, { aspect: 0.8, equal: true, pad: { l: 10, r: 10, t: 10, b: 10 }, draw: () => drawZoom() });

  function verts() { return Array.from({ length: n + 1 }, (_, i) => { const x = pre.a + (pre.b - pre.a) * i / n; return [x, pre.f(x)]; }); }
  function draw() {
    plot.clear(); plot.grid(pre.b - pre.a > 2 ? 1 : 0.25, pre.b - pre.a > 2 ? 1 : 2);
    plot.fn(pre.f, pre.a, pre.b, rgba(COL.cyan, .9), 4);
    const V = verts(), lens = V.slice(1).map((p, i) => Math.hypot(p[0] - V[i][0], p[1] - V[i][1]));
    /* poligonal que se "estira" sobre una recta horizontal debajo de la curva */
    const baseY = pre.view.y[0] + (pre.view.y[1] - pre.view.y[0]) * 0.1;
    let acc = 0; const T = V.map((p, i) => { const q = [pre.a + acc, baseY]; acc += lens[i] || 0; return q; });
    const M = V.map((p, i) => [lerp(p[0], T[i][0], ease(u)), lerp(p[1], T[i][1], ease(u))]);
    for (let i = 0; i < n; i++) plot.stroke([M[i], M[i + 1]], i === hi ? COL.amber : (i % 2 ? COL.lime : COL.violet), i === hi ? 4.5 : 3.5);
    M.forEach(p => plot.dot(p[0], p[1], COL.fg, 3));
    if (u < 0.02 && V[hi + 1]) {
      const [x0, y0] = V[hi], [x1, y1] = V[hi + 1];
      plot.line(x0, y0, x1, y0, COL.pink, 2, [5, 4]); plot.line(x1, y0, x1, y1, COL.pink, 2, [5, 4]);
    }
    if (u > 0.98) { plot.text(`L ≈ ${fmt(acc, 4)}`, pre.a + acc / 2, baseY + (pre.view.y[1] - pre.view.y[0]) * .07, COL.amber); plot.line(pre.a + pre.exact, baseY - .04 * (pre.view.y[1] - pre.view.y[0]), pre.a + pre.exact, baseY + .04 * (pre.view.y[1] - pre.view.y[0]), COL.lime, 3); }
    readout(V, lens); drawZoom();
  }
  function drawZoom() {
    const V = verts(); if (!V[hi + 1]) return;
    const [x0, y0] = V[hi], [x1, y1] = V[hi + 1], dx = x1 - x0, dy = y1 - y0, m = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
    zoom.setView({ x: [x0 - m * .25, x0 + m * 1.35], y: [Math.min(y0, y1) - m * .3, Math.max(y0, y1) + m * .35] });
    zoom.clear();
    zoom.fn(pre.f, x0 - m * .2, x0 + m * 1.3, rgba(COL.cyan, .8), 3);
    zoom.poly([[x0, y0], [x1, y0], [x1, y1]], rgba(COL.pink, .12), null);
    zoom.line(x0, y0, x1, y0, COL.pink, 2.5); zoom.line(x1, y0, x1, y1, COL.pink, 2.5); zoom.line(x0, y0, x1, y1, COL.amber, 4);
    zoom.text('Δx', (x0 + x1) / 2, y0 - m * .1, COL.pink); zoom.text('Δy', x1 + m * .14, (y0 + y1) / 2, COL.pink);
    zoom.text('ΔL', (x0 + x1) / 2 - m * .12, (y0 + y1) / 2 + m * .1, COL.amber);
  }
  function readout(V, lens) {
    const sum = lens.reduce((s, x) => s + x, 0), [x0, y0] = V[hi], [x1, y1] = V[hi + 1], dx = x1 - x0, dy = y1 - y0;
    $('#ac-read').innerHTML = `
      <div class="kv"><span>Segmento ${hi + 1}</span><b>√(${fmt(dx)}² + ${fmt(dy)}²) = ${fmt(Math.hypot(dx, dy), 4)}</b></div>
      <div class="kv"><span>Pendiente Δy/Δx</span><b>${fmt(dy / dx)} (f' ≈ ${pre.d})</b></div>
      <div class="kv"><span>Suma de ${n} segmentos</span><b class="c-amber">${fmt(sum, 5)}</b></div>
      <div class="kv"><span>Longitud exacta</span><b class="c-lime">${pre.exactStr} ≈ ${fmt(pre.exact, 5)}</b></div>`;
    $('#ac-form').innerHTML = `<p class="fx">L = ${pre.f2}</p><p class="sub">f'(x) = ${pre.d} ⇒ √(1 + f'²) = ${pre.root}. ${pre.note}</p>`;
    $('#ac-bar').style.width = clamp(sum / pre.exact * 100, 0, 110) + '%';
  }
  chips($('#ac-pre'), PRE.map(p => p.name), k => { pre = PRE[k]; plot.setView(pre.view); u = 0; uS.set(0, false); hi = Math.min(hi, n - 1); draw(); });
  const nS = slider($('#ac-n'), { min: 1, max: 64, value: n, onInput: v => { n = v; hi = Math.min(hi, n - 1); draw(); } });
  const uS = slider($('#ac-u'), { min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { u = v; draw(); } });
  plot.onDrag(x => { const k = clamp(Math.floor((x - pre.a) / (pre.b - pre.a) * n), 0, n - 1); if (k !== hi) { hi = k; draw(); } });
  let busy = false;
  $('#ac-stretch').addEventListener('click', async () => {
    if (busy) return; busy = true; const from = u, to = u < .5 ? 1 : 0;
    await anim(1800, t => { u = lerp(from, to, t); uS.set(u, false); draw(); }); busy = false;
  });
  $('#ac-play').addEventListener('click', async () => {
    if (busy) return; busy = true; u = 0; uS.set(0, false);
    await anim(3000, t => { n = Math.max(1, Math.round(1 + 63 * t * t)); nS.set(n, false); hi = Math.min(hi, n - 1); draw(); }); busy = false;
  });
  (ON_SHOW.arco = ON_SHOW.arco || []).push(() => { plot.resize(); zoom.resize(); draw(); });
  draw();

  guide($('#ac-guide'), {
    key: 'g-arco', id: 'e7', title: 'Ejercicio guiado · Guía, ejercicio 7',
    intro: 'y = ln(sec x), 0 ≤ x ≤ π/4. La estrategia: derivar, elevar al cuadrado, sumar 1 y rezar para que la raíz se simplifique. Aquí SÍ se simplifica.',
    steps: [
      { t: '<b>Derivar.</b> f(x) = ln(sec x) ⇒ f\'(x) = (sec x·tan x)/sec x = tan x. ¿Cuánto vale f\'(π/4)?', go: () => { $$('#ac-pre .chip')[0].click(); }, ask: { ans: 1, canon: '1', label: "f'(π/4) =" }, after: 'Compara con la pendiente Δy/Δx del último segmento: con n grande se acerca a 1.' },
      { t: '<b>Simplificar la raíz.</b> √(1 + tan²x) = √(sec²x) = sec x (positivo en [0, π/4]). ¿Cuánto vale sec(π/4)?', ask: { ans: Math.SQRT2, canon: '√2 ≈ 1.414', label: 'sec(π/4) =' } },
      { t: '<b>Integrar.</b> L = ∫₀^{π/4} sec x dx = [ln|sec x + tan x|]₀^{π/4} = ln(√2 + 1) − ln(1). ¿Cuánto vale L?', ask: { ans: Math.log(Math.SQRT2 + 1), canon: 'ln(√2 + 1) ≈ 0.8814' }, after: 'Pulsa "Estirar la poligonal": la cuerda estirada mide casi exactamente 0.8814.' },
      { t: '<b>Compruébalo visualmente.</b> Aumenta n y estira la poligonal: la marca verde es la longitud exacta.', go: () => { n = 32; nS.set(32, false); draw(); $('#ac-stretch').click(); }, goLabel: 'Estirar con n = 32' }
    ]
  });
})();
