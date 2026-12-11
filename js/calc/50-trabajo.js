'use strict';
/* ======================================================
   TEMA 8 · TRABAJO (guía ej. 11 y 12)
   Resorte: W = ∫ kx dx = área bajo F(x).
   Tanque: cada capa de agua pesa δ·A(y)·Δy y sube una distancia distinta:
   ΔW = (peso de la capa)·(distancia)  →  W = δ ∫ A(y)·d(y) dy.
   ====================================================== */
(() => {
  /* ---------- resorte ---------- */
  const L0 = 30, k = 2 * 2 / 0.12 ** 2;  /* N/m: 2 J para estirar de 30 a 42 cm */
  let from = 35, to = 40, cur = 35;
  const spr = new Plot($('#sp-cv'), { x: [-4, 64], y: [-9, 11] }, { aspect: 0.36, pad: { l: 10, r: 10, t: 10, b: 10 }, draw: () => drawSpring() });
  const fx = new Plot($('#sp-cv2'), { x: [-0.005, 0.21], y: [-5, 62] }, { aspect: 0.5, draw: () => drawSpring() });
  const W = (a, b) => k / 2 * (((b - L0) / 100) ** 2 - ((a - L0) / 100) ** 2);
  function drawSpring() {
    spr.clear();
    /* pared */
    spr.rect(-4, -8, 0, 10, rgba(COL.muted, .35), COL.muted, 1.5);
    for (let y = -8; y < 10; y += 2) spr.line(-4, y, 0, y + 2, rgba(COL.muted, .7), 1);
    /* regla en cm */
    for (let x = 0; x <= 60; x += 5) { spr.line(x, -8, x, x % 10 ? -7 : -6.3, COL.muted, 1); if (!(x % 10)) spr.text(x + '', x, -4.8, COL.muted, 'center', 'middle', 11, 600); }
    spr.line(L0, -8.4, L0, 9, rgba(COL.lime, .7), 1.5, [4, 4]); spr.text('largo natural', L0, 10, COL.lime, 'center', 'middle', 11);
    /* resorte en zigzag hasta el bloque */
    const coils = 14, pts = [[0, 2]];
    for (let i = 1; i < coils * 2; i++) pts.push([cur * i / (coils * 2), 2 + (i % 2 ? 2.4 : -2.4)]);
    pts.push([cur, 2]);
    spr.stroke(pts, COL.cyan, 2.5);
    /* bloque */
    spr.rect(cur, -2.5, cur + 7, 6.5, rgba(COL.amber, .9), COL.amber, 2);
    /* fuerza */
    const F = k * (cur - L0) / 100;
    if (F > 0.1) spr.arrowPx(spr.X(cur + 7), spr.Y(2), spr.X(cur + 7) + F * 2.2, spr.Y(2), COL.pink, 3, 10);
    spr.text(`F = ${fmt(F, 1)} N`, cur + 9, 8, COL.pink, 'left');
    /* gráfica F vs estiramiento */
    fx.clear(); fx.grid(0.05, 1, { ystep: 10, xlabel: v => fmt(v * 100, 0) + ' cm' });
    const s1 = (from - L0) / 100, s2 = (cur - L0) / 100;
    if (s2 > s1) fx.between(x => k * x, () => 0, s1, s2, rgba(COL.amber, .45));
    fx.fn(x => k * x, 0, 0.2, COL.pink, 3);
    fx.line(s1, 0, s1, k * s1, COL.lime, 2, [4, 3]); fx.line((to - L0) / 100, 0, (to - L0) / 100, k * (to - L0) / 100, COL.lime, 2, [4, 3]);
    fx.dot(s2, k * s2, COL.amber);
    fx.text('F(x) = kx', 0.155, 53, COL.pink);
    $('#sp-read').innerHTML = `
      <div class="kv"><span>Constante del resorte</span><b>2 = ½k(0.12)² ⇒ k = ${fmt(k, 2)} N/m</b></div>
      <div class="kv"><span>Estiramiento actual</span><b>x = ${fmt(cur - L0, 1)} cm = ${fmt((cur - L0) / 100, 3)} m</b></div>
      <div class="kv"><span>Trabajo de ${fmt(from, 1)} a ${fmt(cur, 1)} cm (área naranja)</span><b class="c-amber">${fmt(Math.max(0, W(from, cur)), 4)} J</b></div>
      <div class="kv"><span>De ${fmt(from, 1)} a ${fmt(to, 1)} cm</span><b class="c-lime">${fmt(W(from, to), 4)} J</b></div>`;
  }
  const fS = slider($('#sp-from'), { min: 30, max: 50, step: 0.5, value: from, fmt: v => v + ' cm', onInput: v => { from = v; if (to < from) { to = from; tS.set(to, false); } cur = from; drawSpring(); } });
  const tS = slider($('#sp-to'), { min: 30, max: 50, step: 0.5, value: to, fmt: v => v + ' cm', onInput: v => { to = Math.max(v, from); cur = to; drawSpring(); } });
  spr.onDrag(x => { cur = clamp(x - 3.5, 20, 52); drawSpring(); });
  let busy = false;
  $('#sp-play').addEventListener('click', async () => {
    if (busy) return; busy = true;
    await anim(2000, t => { cur = lerp(from, to, ease(t)); drawSpring(); }); busy = false;
  });
  (ON_SHOW.trabajo = ON_SHOW.trabajo || []).push(() => { spr.resize(); fx.resize(); drawSpring(); });
  drawSpring();

  /* ---------- tanque ---------- */
  const D = 62.5;
  const TK = [
    { name: 'Guía 12a · semiesfera r = 5 pies', H: 5, R: y => Math.sqrt(Math.max(0, 25 - y * y)), s: 0, exactStr: '625πδ/4 ≈ 3.07 × 10⁴ lb·pie', f: `δπ ${INT(0, 5, '(25 − y²) · y', 'dy')}` },
    { name: 'Guía 12b · tronco de cono 6 → 3 pies, h = 8', H: 8, R: y => 6 - 3 * y / 8, s: 0, exactStr: '528πδ ≈ 1.04 × 10⁵ lb·pie', f: `δπ ${INT(0, 8, '(6 − 3y/8)² · y', 'dy')}` },
    { name: 'Cilindro r = 3, h = 10, salida 2 pies arriba', H: 10, R: () => 3, s: 2, exactStr: '630πδ ≈ 1.24 × 10⁵ lb·pie', f: `δπ ${INT(0, 10, '3² · (y + 2)', 'dy')}` }
  ];
  let tk = TK[0], ys = 0.5, nL = 10, level = 0, lift = null, Wacc = 0;
  const tv = new Plot($('#tk-cv'), { x: [-8, 8], y: [-11, 4] }, { aspect: 0.95, equal: true, draw: () => drawTank() });
  const wp = new Plot($('#tk-cv2'), { x: [0, 10], y: [0, 1] }, { aspect: 0.5, draw: () => drawTank() });
  const dW = y => D * PI * tk.R(y) ** 2 * (y + tk.s);
  const Wtot = () => simpson(dW, 0, tk.H, 600);
  function ell(cx, cy, rx, ry, fill, stroke, w = 1.5) {
    const c = tv.ctx; c.beginPath();
    c.ellipse(tv.X(cx), tv.Y(cy), Math.abs(rx * tv.sx), Math.abs(ry * tv.sy), 0, 0, 2 * PI);
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
  }
  function drawTank() {
    tv.setView({ x: [-8, 8], y: [-tk.H - 1.2, tk.s + 3] });
    tv.clear();
    const H = tk.H, ry = r => r * 0.22, N = 60;
    const wall = sgn => Array.from({ length: N + 1 }, (_, i) => { const y = H * i / N; return [sgn * tk.R(y), -y]; });
    /* agua: desde la profundidad "level" hasta el fondo */
    const wl = level * H;
    if (wl < H - 1e-6) {
      const pts = [];
      for (let i = 0; i <= N; i++) { const y = wl + (H - wl) * i / N; pts.push([-tk.R(y), -y]); }
      for (let i = N; i >= 0; i--) { const y = wl + (H - wl) * i / N; pts.push([tk.R(y), -y]); }
      tv.poly(pts, rgba(COL.water, .55));
      ell(0, -wl, tk.R(wl), ry(tk.R(wl)), rgba(COL.water, .85), COL.water);
    }
    /* paredes */
    tv.stroke(wall(-1), COL.fg, 2.5); tv.stroke(wall(1), COL.fg, 2.5);
    ell(0, 0, tk.R(0), ry(tk.R(0)), null, COL.fg, 2);
    if (tk.R(H) > 0.05) ell(0, -H, tk.R(H), ry(tk.R(H)), null, rgba(COL.fg, .6), 1.5);
    /* tubo de descarga */
    const r0 = tk.R(0);
    tv.rect(-r0 - 0.15, 0, -r0 + 0.35, tk.s + 0.2, rgba(COL.muted, .6), COL.muted, 1.5);
    tv.rect(-r0 - 2.2, tk.s + 0.2, -r0 + 0.35, tk.s + 0.75, rgba(COL.muted, .6), COL.muted, 1.5);
    tv.text('salida', -r0 - 1.2, tk.s + 1.35, COL.muted, 'center', 'middle', 12);
    /* capa inspeccionada */
    const y = ys * H, dy = H / nL;
    if (!lift) {
      const r = tk.R(y);
      tv.rect(-r, -y - dy / 2, r, -y + dy / 2, rgba(COL.amber, .55), COL.amber, 1.5);
      ell(0, -y + dy / 2, r, ry(r), rgba(COL.amber, .7), COL.amber);
      tv.brace(0, -y + dy / 2, r, -y + dy / 2, 'r(y)', COL.fg, 1);
      tv.arrow(r + 0.9, -y, r + 0.9, tk.s + 0.45, COL.pink, 2.5);
      tv.text('d = y + ' + tk.s, r + 1.1, (-y + tk.s) / 2, COL.pink, 'left');
    } else {
      const r = tk.R(lift.y), yy = lerp(-lift.y, tk.s + 0.45, ease(lift.t));
      const rr = lerp(r, 0.25, ease(lift.t));
      tv.rect(-rr, yy - dy / 2, rr, yy + dy / 2, rgba(COL.amber, .85), COL.amber, 1.5);
      ell(0, yy + dy / 2, rr, ry(rr), rgba(COL.amber, .9), COL.amber);
    }
    /* escala de profundidad */
    for (let d = 0; d <= H; d++) { tv.line(6.6, -d, 6.9, -d, COL.muted, 1); if (!(d % (H > 6 ? 2 : 1))) tv.text(d + '', 7.3, -d, COL.muted, 'left', 'middle', 11, 600); }
    tv.text('y (pies)', 6.6, tk.s + 1.2, COL.muted, 'left', 'middle', 11);
    /* gráfica dW/dy */
    const top = Math.max(...Array.from({ length: 41 }, (_, i) => dW(H * i / 40)));
    wp.setView({ x: [-H * .03, H * 1.03], y: [-top * .06, top * 1.15] }); wp.clear();
    wp.grid(H > 6 ? 2 : 1, 1, { ystep: niceStep(top), ylabel: v => fmt(v, 0) });
    wp.between(dW, () => 0, 0, level * H, rgba(COL.amber, .45));
    wp.fn(dW, 0, H, COL.pink, 3);
    if (!lift) { wp.line(y, 0, y, dW(y), COL.amber, 2.5); wp.dot(y, dW(y), COL.amber); }
    wp.text('δ·A(y)·d(y)', H * .03, top * 1.07, COL.pink, 'left');
    const r = tk.R(y), Wt = Wtot();
    $('#tk-read').innerHTML = `
      <div class="kv"><span>Capa a profundidad y = ${fmt(y, 2)} pies</span><b>radio ${fmt(r, 3)}, área π r² = ${fmt(PI * r * r, 3)} pie²</b></div>
      <div class="kv"><span>Peso de la capa (Δy = ${fmt(dy, 2)})</span><b>δ·A·Δy = ${fmt(D * PI * r * r * dy, 1)} lb</b></div>
      <div class="kv"><span>Sube una distancia</span><b>d = y + ${tk.s} = ${fmt(y + tk.s, 2)} pies → ΔW = ${fmt(D * PI * r * r * dy * (y + tk.s), 0)} lb·pie</b></div>
      <div class="kv"><span>Trabajo bombeado hasta ahora</span><b class="c-amber">${fmt(lift || level > 0 ? Wacc : 0, 0)} lb·pie</b></div>
      <div class="kv"><span>Trabajo total</span><b class="c-lime">${tk.exactStr} (${fmt(Wt, 0)})</b></div>`;
    $('#tk-form').innerHTML = `<p class="fx">W = ${tk.f}</p><p class="sub">y = profundidad medida desde la tapa · δ = 62.5 lb/pie³ · d(y) = distancia que sube la capa.</p>`;
  }
  function niceStep(m) { const raw = m / 4, p = 10 ** Math.floor(Math.log10(raw)), kk = raw / p; return (kk < 1.5 ? 1 : kk < 3.5 ? 2 : 5) * p; }
  const tkC = chips($('#tk-pre'), TK.map(t => t.name), i => { tk = TK[i]; level = 0; Wacc = 0; lift = null; drawTank(); });
  const yS = slider($('#tk-y'), { min: 0.02, max: 0.98, step: 0.01, value: ys, fmt: v => fmt(v * tk.H, 2) + ' pies', onInput: v => { ys = v; drawTank(); } });
  tv.onDrag((x, y) => { if (lift) return; ys = clamp(-y / tk.H, 0.02, 0.98); yS.set(ys, false); drawTank(); });
  let pumping = false;
  $('#tk-play').addEventListener('click', async () => {
    if (pumping) return; pumping = true; level = 0; Wacc = 0;
    const dy = tk.H / nL;
    for (let i = 0; i < nL; i++) {
      const yc = (i + .5) * dy, w = simpson(dW, i * dy, (i + 1) * dy, 40);
      lift = { y: yc, t: 0 }; level = (i + 1) / nL;
      await anim(520, t => { lift.t = t; if (t >= 1) Wacc += w; drawTank(); });
    }
    lift = null; pumping = false; drawTank();
  });
  $('#tk-reset').addEventListener('click', () => { if (pumping) return; level = 0; Wacc = 0; drawTank(); });
  (ON_SHOW.trabajo = ON_SHOW.trabajo || []).push(() => { tv.resize(); wp.resize(); drawTank(); });
  drawTank();

  guide($('#tb-guide'), {
    key: 'g-trabajo', id: 'e11', title: 'Ejercicio guiado · Guía, ejercicios 11 y 12',
    steps: [
      { t: '<b>11. Encontrar k.</b> Ley de Hooke: F = kx, con x = estiramiento desde el largo NATURAL (30 cm). Estirar de 30 a 42 cm (x de 0 a 0.12 m) cuesta 2 J: ∫₀^{0.12} kx dx = k(0.12)²/2 = 2. ¿Cuánto vale k (N/m)?', go: () => { fS.set(30); tS.set(42); $('#sp-play').click(); }, goLabel: 'Estirar de 30 a 42 cm', ask: { ans: k, canon: '2500/9 ≈ 277.8 N/m', label: 'k =' }, after: '¡Siempre en METROS! 42 − 30 = 12 cm = 0.12 m.' },
      { t: '<b>11a)</b> De 35 a 40 cm, los estiramientos son x = 0.05 y x = 0.10 m. W = ∫_{0.05}^{0.10} kx dx = (k/2)(0.10² − 0.05²). ¿Cuánto vale W?', go: () => { fS.set(35); tS.set(40); $('#sp-play').click(); }, goLabel: 'Estirar de 35 a 40 cm', ask: { ans: 25 / 24, canon: '25/24 ≈ 1.042 J' }, after: 'Es el área del trapecio naranja bajo la recta F = kx.' },
      { t: '<b>11b)</b> ¿Qué estiramiento mantiene una fuerza de 30 N? 30 = kx ⇒ x = 30/k. Responde en cm.', ask: { ans: 10.8, canon: '10.8 cm', label: 'x (cm) =' } },
      { t: '<b>12a) Semiesfera de radio 5.</b> Una capa a profundidad y es un disco de radio √(25 − y²) (Pitágoras). Pulsa "Bombear" y mira cómo cada capa sube a la salida.', go: () => { tkC.set(0); tk = TK[0]; level = 0; drawTank(); $('#tk-play').click(); }, goLabel: 'Bombear la semiesfera' },
      { t: 'W = δπ∫₀⁵ (25 − y²)·y dy = δπ[25y²/2 − y⁴/4]₀⁵ = δπ·625/4. Con δ = 62.5, ¿cuánto vale W?', ask: { ans: 62.5 * PI * 625 / 4, canon: '≈ 30 680 lb·pie (3.07 × 10⁴)' } },
      { t: '<b>12b) Tronco de cono.</b> El radio pasa de 6 (arriba) a 3 (abajo) en 8 pies: r(y) = 6 − 3y/8. ¿Cuánto vale r(4)?', go: () => { tkC.set(1); tk = TK[1]; level = 0; ys = 0.5; yS.set(.5, false); drawTank(); }, ask: { ans: 4.5, canon: '4.5', label: 'r(4) =' } },
      { t: 'W = δπ∫₀⁸ (6 − 3y/8)²·y dy = 528πδ. ¿Cuánto vale W?', ask: { ans: 62.5 * PI * 528, canon: '≈ 103 673 lb·pie (1.04 × 10⁵)' }, after: 'Pulsa "Bombear": la gráfica de abajo se va llenando; su área total es exactamente este trabajo.' }
    ]
  });
})();
