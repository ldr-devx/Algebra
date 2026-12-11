'use strict';
/* ======================================================
   TEMA 4 · SECCIONES TRANSVERSALES CONOCIDAS (guía ej. 5 y 6)
   V = ∫ A(x) dx : el volumen es el ÁREA bajo la gráfica de A(x).
   ====================================================== */
(() => {
  const S3 = Math.sqrt(3);
  /* forma de la sección en su plano (u horizontal, v vertical) a partir de la mitad del ancho w */
  const SHAPES = {
    sq: { name: 'cuadrados', poly: w => [[-w, 0], [w, 0], [w, 2 * w], [-w, 2 * w]], A: w => 4 * w * w, Atxt: 'A = (2w)² = 4w²' },
    tri: { name: 'triángulos equiláteros', poly: w => [[-w, 0], [w, 0], [0, S3 * w]], A: w => S3 * w * w, Atxt: 'A = (√3/4)(2w)² = √3·w²' },
    semi: { name: 'semicírculos', poly: w => Array.from({ length: 13 }, (_, i) => [w * Math.cos(PI * i / 12), w * Math.sin(PI * i / 12)]), A: w => PI * w * w / 2, Atxt: 'A = ½·π·w²' }
  };
  const PRE = [
    { name: 'Guía 5 · base disco, secciones cuadradas', shape: 'sq', kind: 'disc' },
    { name: 'Base disco, triángulos equiláteros', shape: 'tri', kind: 'disc' },
    { name: 'Base disco, semicírculos', shape: 'semi', kind: 'disc' },
    { name: 'Guía 6 · pirámide de base cuadrada', kind: 'pyr' }
  ];
  let pre = PRE[0], r = 1.5, L = 3, H = 4, n = 10, mode = 1, pos = 0.5, build = 1;
  const scene = new Scene3D($('#sc-cv3'), { aspect: 0.85, yaw: -0.75, pitch: 0.5, dist: 9 });
  camBar($('#sc-cam'), scene);
  const plot = new Plot($('#sc-cv2'), { x: [-2, 2], y: [0, 10] }, { aspect: 0.62, draw: () => draw2() });

  /* intervalo, A(t) y sección 3D según el preset */
  function geo() {
    if (pre.kind === 'pyr') {
      return { a: 0, b: H, v: 'y', A: y => (L * (1 - y / H)) ** 2, exact: L * L * H / 3, exactStr: `L²h/3 = ${fmt(L * L * H / 3)}`,
        sec: y => { const s = L * (1 - y / H) / 2; return [[-s, y, -s], [s, y, -s], [s, y, s], [-s, y, s]]; },
        Atxt: `lado s(y) = L(1 − y/h) ⇒ A(y) = L²(1 − y/h)²` };
    }
    const S = SHAPES[pre.shape], w = x => Math.sqrt(Math.max(0, r * r - x * x));
    const k = pre.shape === 'sq' ? 16 / 3 : pre.shape === 'tri' ? 4 * S3 / 3 : 2 * PI / 3;
    const kstr = pre.shape === 'sq' ? '16r³/3' : pre.shape === 'tri' ? '4√3·r³/3' : '2πr³/3';
    return { a: -r, b: r, v: 'x', A: x => S.A(w(x)), exact: k * r ** 3, exactStr: `${kstr} = ${fmt(k * r ** 3)}`,
      sec: x => S.poly(w(x)).map(([u, v]) => [x, v, u]), Atxt: `w(x) = √(r² − x²) (media cuerda del disco) · ${S.Atxt}` };
  }
  /* conecta secciones consecutivas (misma cantidad de vértices) */
  function loft(secs, rgb, alpha, caps = true, edge) {
    const f = [];
    for (let i = 0; i + 1 < secs.length; i++) {
      const A = secs[i], B = secs[i + 1], m = A.length;
      for (let j = 0; j < m; j++) f.push({ v: [A[j], A[(j + 1) % m], B[(j + 1) % m], B[j]], c: rgb, a: alpha, edge });
    }
    if (caps) { f.push({ v: secs[0], c: rgb, a: alpha, edge }); f.push({ v: secs[secs.length - 1], c: rgb, a: alpha, edge }); }
    return f;
  }
  function slab(G, t0, t1, rgb, alpha) {
    const tm = (t0 + t1) / 2, base = G.sec(tm);
    const shift = (pts, t) => pts.map(p => G.v === 'x' ? [t, p[1], p[2]] : [p[0], t + (p[1] - tm), p[2]]);
    if (G.v === 'y') { const s = base; return loft([s.map(p => [p[0], t0, p[2]]), s.map(p => [p[0], t1, p[2]])], rgb, alpha, true, rgba(COL.bg, .5)); }
    return loft([shift(base, t0), shift(base, t1)], rgb, alpha, true, rgba(COL.bg, .5));
  }
  function build3() {
    const G = geo(); scene.clear();
    /* base */
    if (pre.kind === 'pyr') {
      const s = L / 2; scene.set('base', { faces: [{ v: [[-s, 0, -s], [s, 0, -s], [s, 0, s], [-s, 0, s]], c: RGB.lime, a: .35, edge: COL.lime }],
        lines: [{ pts: [[-s, 0, -s], [0, H, 0], [s, 0, -s]], color: rgba(COL.muted, .7), w: 1 }, { pts: [[s, 0, s], [0, H, 0], [-s, 0, s]], color: rgba(COL.muted, .7), w: 1 }] });
    } else {
      const disc = Array.from({ length: 48 }, (_, i) => [r * Math.cos(2 * PI * i / 48), 0, r * Math.sin(2 * PI * i / 48)]);
      scene.set('base', { faces: [{ v: disc, c: RGB.lime, a: .3, edge: COL.lime, bias: 50 }], lines: [{ pts: [[-r - .6, 0, 0], [r + .6, 0, 0]], color: rgba(COL.muted, .8), w: 1.5 }], labels: [{ p: [r + .8, 0, 0], text: 'x', color: COL.muted }] });
    }
    const N = 36, secs = Array.from({ length: N + 1 }, (_, i) => G.sec(G.a + (G.b - G.a) * i / N));
    if (mode === 0) scene.set('solid', { faces: loft(secs, RGB.cyan, .9, true) });
    else scene.set('ghost', { faces: loft(secs, RGB.cyan, .1, false) });
    const dt = (G.b - G.a) / n;
    if (mode === 1) {
      const f = [], shown = Math.ceil(n * build);
      for (let i = 0; i < shown; i++) f.push(...slab(G, G.a + i * dt, G.a + (i + 1) * dt, i % 2 ? RGB.amber : RGB.violet, .95));
      scene.set('slabs', { faces: f });
    }
    if (mode === 2) {
      const t = G.a + (G.b - G.a) * pos;
      scene.set('sec', { faces: [{ v: G.sec(t), c: RGB.amber, a: 1, edge: COL.fg }] });
    }
    scene.target = pre.kind === 'pyr' ? [0, H / 2.5, 0] : [0, r / 2, 0];
    scene.dist = scene.home.dist = pre.kind === 'pyr' ? 2.6 * Math.max(L, H) : 4.2 * r;
    scene.render();
  }
  function draw2() {
    const G = geo(), maxA = G.A(pre.kind === 'pyr' ? 0 : 0) || 1;
    plot.setView({ x: [G.a - (G.b - G.a) * .08, G.b + (G.b - G.a) * .08], y: [-maxA * .08, maxA * 1.15] });
    plot.clear();
    const st = (G.b - G.a) > 5 ? 1 : 0.5;
    plot.grid(st, 2, { ystep: niceStep(maxA), nolabels: false });
    const dt = (G.b - G.a) / n;
    if (mode === 1) {
      const shown = Math.ceil(n * build);
      for (let i = 0; i < shown; i++) { const tm = G.a + (i + .5) * dt; plot.rect(G.a + i * dt, 0, G.a + (i + 1) * dt, G.A(tm), rgba(i % 2 ? COL.amber : COL.violet, .5), rgba(COL.fg, .3), 1); }
    } else plot.between(G.A, () => 0, G.a, mode === 2 ? G.a + (G.b - G.a) * pos : G.b, rgba(COL.cyan, .25));
    plot.fn(G.A, G.a, G.b, COL.cyan, 3);
    if (mode === 2) { const t = G.a + (G.b - G.a) * pos; plot.line(t, 0, t, G.A(t), COL.amber, 3); plot.dot(t, G.A(t), COL.amber); }
    plot.text(`A(${G.v})`, G.a + (G.b - G.a) * .03, maxA * 1.07, COL.cyan, 'left');
    /* lecturas */
    const t = G.a + (G.b - G.a) * pos;
    const sum = Array.from({ length: n }, (_, i) => G.A(G.a + (i + .5) * dt) * dt).reduce((s, x) => s + x, 0);
    const part = simpson(G.A, G.a, t, 200);
    $('#sc-read').innerHTML = `
      <div class="kv"><span>Sección</span><b>${G.Atxt}</b></div>
      ${mode === 2 ? `<div class="kv"><span>En ${G.v} = ${fmt(t)}</span><b>A = ${fmt(G.A(t))} · volumen acumulado ${fmt(part)}</b></div>` : `<div class="kv"><span>Suma de ${n} rebanadas (A·Δ${G.v})</span><b class="c-amber">${fmt(sum, 4)}</b></div>`}
      <div class="kv"><span>Volumen exacto</span><b class="c-lime">${G.exactStr}</b></div>`;
    $('#sc-form').innerHTML = pre.kind === 'pyr'
      ? `<p class="fx">V = ${INT(0, 'h', 'L²(1 − y/h)²', 'dy')} = L²h/3</p><p class="sub">Las secciones son cuadrados HORIZONTALES que se encogen linealmente hasta la punta.</p>`
      : `<p class="fx">V = ${INT('−r', 'r', 'A(x)')}</p><p class="sub">Cada rebanada es ⟂ al eje x y su forma (${SHAPES[pre.shape].name}) se apoya sobre la cuerda del disco, de largo 2w.</p>`;
    $('#sc-bar').style.width = clamp((mode === 2 ? part : sum) / G.exact * 100, 0, 110) + '%';
  }
  function niceStep(m) { const raw = m / 4, p = 10 ** Math.floor(Math.log10(raw)), k = raw / p; return (k < 1.5 ? 1 : k < 3.5 ? 2 : 5) * p; }
  const all = () => { draw2(); build3(); };
  const sizeBox = () => { $('#sc-r').parentElement.hidden = pre.kind === 'pyr'; $('#sc-L').parentElement.hidden = $('#sc-H').parentElement.hidden = pre.kind !== 'pyr'; };
  const preC = chips($('#sc-pre'), PRE.map(p => p.name), k => { pre = PRE[k]; sizeBox(); all(); });
  const modeC = chips($('#sc-mode'), ['Sólido completo', 'n rebanadas', 'Una sección'], k => { mode = k; all(); }, mode);
  const rS = slider($('#sc-r'), { min: 0.5, max: 3, step: 0.1, value: r, onInput: v => { r = v; all(); } });
  slider($('#sc-L'), { min: 1, max: 4, step: 0.5, value: L, onInput: v => { L = v; all(); } });
  slider($('#sc-H'), { min: 1, max: 6, step: 0.5, value: H, onInput: v => { H = v; all(); } });
  const nS = slider($('#sc-n'), { min: 1, max: 40, value: n, onInput: v => { n = v; all(); } });
  const pS = slider($('#sc-pos'), { min: 0, max: 1, step: 0.01, value: pos, fmt: v => Math.round(v * 100) + '%', onInput: v => { pos = v; if (mode !== 2) { mode = 2; modeC.set(2); } all(); } });
  plot.onDrag(x => { const G = geo(); pos = clamp((x - G.a) / (G.b - G.a), 0, 1); pS.set(pos, false); if (mode !== 2) { mode = 2; modeC.set(2); } all(); });
  let busy = false;
  $('#sc-play').addEventListener('click', async () => {
    if (busy) return; busy = true; mode = 1; modeC.set(1);
    await anim(n * 220 + 400, t => { build = t; all(); }); build = 1; busy = false; all();
  });
  $('#sc-sweep').addEventListener('click', async () => {
    if (busy) return; busy = true; mode = 2; modeC.set(2);
    await anim(3200, t => { pos = t; pS.set(t, false); all(); }); busy = false;
  });
  sizeBox();
  (ON_SHOW.secciones = ON_SHOW.secciones || []).push(() => { plot.resize(); all(); });
  all();

  const go = (k, m = 1, nn = 10) => () => { $$('#sc-pre .chip')[k].click(); if (pre.kind !== 'pyr') { r = 3; rS.set(3, false); } mode = m; modeC.set(m); n = nn; nS.set(nn, false); all(); };
  guide($('#sc-guide'), {
    key: 'g-secciones', id: 'e5', title: 'Ejercicio guiado · Guía, ejercicios 5 y 6',
    intro: 'Receta: ① elige el eje a lo largo del cual rebanas ② escribe el área A de UNA sección ③ integra A. Usaremos r = 3 para tener números.',
    steps: [
      { t: '<b>Ej. 5.</b> La base es el disco x² + y² ≤ r². Una rebanada ⟂ al eje x corta el disco en una cuerda de largo 2w, con w = √(r² − x²). Mira la sección moverse.', go: () => { go(0, 2)(); $('#sc-sweep').click(); }, goLabel: 'Recorrer las secciones' },
      { t: 'Con r = 3, en x = 0 la cuerda es el diámetro. ¿Cuánto mide el LADO del cuadrado en x = 0?', ask: { ans: 6, canon: '6', label: 'lado =' }, after: 'Lado = 2w = 2√(r² − x²). Área A(x) = 4(r² − x²).' },
      { t: 'V = ∫₋ᵣʳ 4(r² − x²) dx = 4[r²x − x³/3]₋ᵣʳ = 16r³/3. Con r = 3, ¿cuánto vale V?', go: go(0, 1, 16), goLabel: 'Ver el sólido rebanado', ask: { ans: 144, canon: '144 (= 16·27/3)' }, after: 'En general <b>V = 16r³/3</b>, como dice la clave.' },
      { t: '<b>Ej. 6. Pirámide</b> de altura h y base cuadrada de lado L. Ahora rebanamos en HORIZONTAL (en y). A la altura y el lado se encoge linealmente: s(y) = L(1 − y/h). Con L = 3, h = 4: ¿cuánto mide s(2)?', go: go(3, 1, 12), ask: { ans: 1.5, canon: '1.5', label: 's(2) =' }, after: 'A la mitad de la altura, el lado es la mitad de L.' },
      { t: 'V = ∫₀ʰ L²(1 − y/h)² dy = L²h/3. Con L = 3, h = 4, ¿cuánto vale V?', ask: { ans: 12, canon: '12 (= 9·4/3)' }, after: '¡La famosa fórmula "un tercio de base por altura" sale de una integral!' }
    ]
  });
})();
