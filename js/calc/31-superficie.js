'use strict';
/* ======================================================
   TEMA 6 · ÁREA DE SUPERFICIE DE REVOLUCIÓN (guía ej. 8)
   Cada segmento de la poligonal, al girar, forma una banda (tronco de cono)
   de área 2π·r̄·ΔL. Sumar bandas → S = 2π ∫ r √(1 + f'²) dx.
   ====================================================== */
(() => {
  const PRE = [
    { name: 'Guía 8 · y = x³, eje x', f: x => x ** 3, a: 0, b: 2, axis: { t: 'h', k: 0 }, exact: PI / 27 * (145 * Math.sqrt(145) - 1), exactStr: 'π/27·(145√145 − 1)', view: { x: [-0.4, 2.6], y: [-8.6, 8.8] }, grid: 2,
      f2: `2π ${INT(0, 2, 'x³ √(1 + 9x⁴)')}`, note: 'r = y = x³ (distancia al eje x) y f\' = 3x². Sustitución u = 1 + 9x⁴, du = 36x³ dx.' },
    { name: 'y = √x, eje x', f: x => Math.sqrt(Math.max(0, x)), a: 0, b: 4, axis: { t: 'h', k: 0 }, exact: PI / 6 * (17 * Math.sqrt(17) - 1), exactStr: 'π/6·(17√17 − 1)', view: { x: [-0.5, 4.6], y: [-2.6, 2.6] },
      f2: `2π ${INT(0, 4, '√x · √(1 + 1/(4x))')} = 2π ${INT(0, 4, '√(x + 1/4)')}`, note: 'Al multiplicar las raíces se simplifica todo.' },
    { name: 'y = x², eje y', f: x => x * x, a: 0, b: Math.SQRT2, axis: { t: 'v', k: 0 }, exact: 13 * PI / 3, exactStr: '13π/3', view: { x: [-1.8, 1.8], y: [-0.3, 2.4] },
      f2: `2π ${INT(0, '√2', 'x √(1 + 4x²)')}`, note: 'Alrededor del eje y el radio es r = x. Sale un tazón (paraboloide).' },
    { name: 'Esfera: y = √(1 − x²)', f: x => Math.sqrt(Math.max(0, 1 - x * x)), a: -1, b: 1, axis: { t: 'h', k: 0 }, exact: 4 * PI, exactStr: '4π', view: { x: [-1.4, 1.4], y: [-1.3, 1.3] },
      f2: `2π ${INT(-1, 1, '√(1−x²) · 1/√(1−x²)')} = 2π ${INT(-1, 1, '1')}`, note: '¡La raíz se cancela! Sale 4πr² con r = 1.' }
  ];
  let pre = PRE[0], n = 8, hi = 3, sweep = 360, smooth = false;
  const plot = new Plot($('#sf-cv2'), pre.view, { aspect: 0.9, draw: () => draw2() });
  const scene = new Scene3D($('#sf-cv3'), { aspect: 0.9 });
  camBar($('#sf-cam'), scene);
  const pts = N => Array.from({ length: N + 1 }, (_, i) => { const x = pre.a + (pre.b - pre.a) * i / N; return [x, pre.f(x)]; });
  const rad = ([x, y]) => Math.abs(toLocal(pre.axis, x, y)[1]);
  function frame() {
    const loc = pts(20).map(([x, y]) => toLocal(pre.axis, x, y));
    const a0 = Math.min(...loc.map(q => q[0])), a1 = Math.max(...loc.map(q => q[0])), R = Math.max(...loc.map(q => Math.abs(q[1])));
    scene.target = toWorld(pre.axis, (a0 + a1) / 2, 0, 0); scene.dist = scene.home.dist = 2.4 * Math.max(a1 - a0, 2 * R, 1);
    return [a0, a1];
  }
  let ext = frame();
  function build3() {
    scene.clear();
    const th = sweep / 180 * PI, nth = Math.max(4, Math.round(44 * sweep / 360));
    if (smooth) scene.set('s', { faces: revolve(pts(60), pre.axis, 0, th, nth, RGB.cyan, .95, { closed: false }) });
    else {
      const P = pts(n), f = [];
      for (let i = 0; i < n; i++) f.push(...revolve([P[i], P[i + 1]], pre.axis, 0, th, nth, i === hi ? RGB.amber : (i % 2 ? RGB.lime : RGB.violet), i === hi ? 1 : .9, { closed: false }));
      scene.set('s', { faces: f });
    }
    const L = ext[1] - ext[0];
    scene.set('curve', { lines: [{ pts: pts(60).map(([x, y]) => [x, y, 0]), color: COL.fg, w: 2.5 }, axisLine(pre.axis, ext[0] - .3 * L, ext[1] + .3 * L)] });
    scene.render();
  }
  function draw2() {
    plot.clear(); plot.grid(pre.grid || 0.5, pre.grid ? 1 : 2);
    const k = pre.axis.k, [x0, x1] = pre.view.x, [y0, y1] = pre.view.y;
    if (pre.axis.t === 'h') plot.line(x0, k, x1, k, COL.pink, 2.5, [8, 6]); else plot.line(k, y0, k, y1, COL.pink, 2.5, [8, 6]);
    plot.fn(pre.f, pre.a, pre.b, rgba(COL.cyan, .8), 4);
    const P = pts(n);
    for (let i = 0; i < n; i++) plot.stroke([P[i], P[i + 1]], i === hi ? COL.amber : (i % 2 ? COL.lime : COL.violet), i === hi ? 4.5 : 3);
    const A = P[hi], B = P[hi + 1], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    if (pre.axis.t === 'h') plot.brace(M[0], k, M[0], M[1], 'r', COL.pink, -1); else plot.brace(k, M[1], M[0], M[1], 'r', COL.pink, 1);
    readout(P);
  }
  function readout(P) {
    let sum = 0;
    for (let i = 0; i < n; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); sum += PI * (rad(P[i]) + rad(P[i + 1])) * l; }
    const A = P[hi], B = P[hi + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), r1 = rad(A), r2 = rad(B);
    $('#sf-read').innerHTML = `
      <div class="kv"><span>Banda ${hi + 1} (tronco de cono)</span><b>2π · r̄ ${fmt((r1 + r2) / 2)} · ΔL ${fmt(l)} = ${fmt(PI * (r1 + r2) * l)}</b></div>
      <div class="kv"><span>Suma de ${n} bandas</span><b class="c-amber">${fmt(sum, 4)}</b></div>
      <div class="kv"><span>Área exacta</span><b class="c-lime">${pre.exactStr} ≈ ${fmt(pre.exact, 4)}</b></div>`;
    $('#sf-form').innerHTML = `<p class="fx">S = ${pre.f2}</p><p class="sub">${pre.note}</p>`;
    $('#sf-bar').style.width = clamp(sum / pre.exact * 100, 0, 110) + '%';
  }
  const all = () => { draw2(); build3(); };
  chips($('#sf-pre'), PRE.map(p => p.name), k => { pre = PRE[k]; plot.setView(pre.view); ext = frame(); scene.resetView(); hi = Math.min(hi, n - 1); all(); });
  chips($('#sf-mode'), ['n bandas', 'Superficie suave'], k => { smooth = !!k; build3(); });
  const nS = slider($('#sf-n'), { min: 1, max: 40, value: n, onInput: v => { n = v; hi = Math.min(hi, n - 1); all(); } });
  const swS = slider($('#sf-sweep'), { min: 0, max: 360, value: sweep, fmt: v => v + '°', onInput: v => { sweep = v; build3(); } });
  plot.onDrag(x => { const kk = clamp(Math.floor((x - pre.a) / (pre.b - pre.a) * n), 0, n - 1); if (kk !== hi) { hi = kk; all(); } });
  let busy = false;
  $('#sf-play').addEventListener('click', async () => {
    if (busy) return; busy = true;
    await anim(2600, t => { sweep = Math.round(360 * ease(t)); swS.set(sweep, false); build3(); }); busy = false;
  });
  (ON_SHOW.superficie = ON_SHOW.superficie || []).push(() => { plot.resize(); all(); });
  all();

  guide($('#sf-guide'), {
    key: 'g-superficie', id: 'e8', title: 'Ejercicio guiado · Guía, ejercicio 8',
    intro: 'y = x³, 0 ≤ x ≤ 2, alrededor del eje x. La superficie es solo la "piel": no hay relleno, no hay discos.',
    steps: [
      { t: '<b>Las piezas.</b> El radio de giro es r = y = x³ y la derivada es f\'(x) = 3x². Gira la curva y fíjate en la banda resaltada: su área es 2π·r·ΔL.', go: () => { $$('#sf-pre .chip')[0].click(); $('#sf-play').click(); }, goLabel: 'Girar la curva' },
      { t: '¿Cuánto vale 1 + [f\'(x)]² en x = 1?', ask: { ans: 10, canon: '10', label: '1 + 9x⁴ =' }, after: 'En general 1 + 9x⁴. Entonces S = 2π∫₀² x³√(1 + 9x⁴) dx.' },
      { t: '<b>Sustitución.</b> u = 1 + 9x⁴ ⇒ du = 36x³ dx. Los límites: x = 0 → u = 1; x = 2 → u = ?', ask: { ans: 145, canon: '145', label: 'u(2) =' } },
      { t: 'S = 2π·(1/36)∫₁¹⁴⁵ √u du = (π/18)·(2/3)[u^{3/2}]₁¹⁴⁵ = (π/27)(145√145 − 1). ¿Cuánto vale aproximadamente?', ask: { ans: PI / 27 * (145 * Math.sqrt(145) - 1), canon: 'π/27·(145√145 − 1) ≈ 203.04' }, after: 'Sube n en la gráfica: la suma de las bandas se acerca a 203.04.' }
    ]
  });
})();
