'use strict';
/* ======================================================
   TEMA 7 · VALOR PROMEDIO, TEOREMA DEL VALOR MEDIO y RMS (guía ej. 9 y 10)
   "Nivelar el agua": la región bajo f se aplana hasta un rectángulo de
   la MISMA área; su altura es f_ave.
   ====================================================== */
(() => {
  const PRE = [
    { name: 'Guía 9 · f(x) = (x − 3)²', f: x => (x - 3) ** 2, a: 2, b: 5, view: { x: [1.4, 5.5], y: [-0.6, 4.6] }, aveStr: '1', note: '∫₂⁵ (x − 3)² dx = [(x − 3)³/3]₂⁵ = 8/3 + 1/3 = 3 ⇒ f_ave = 3/3 = 1.' },
    { name: 'f(x) = sen x', f: Math.sin, a: 0, b: PI, view: { x: [-0.3, 3.5], y: [-0.25, 1.25] }, aveStr: '2/π', note: '∫₀^π sen x dx = 2 ⇒ f_ave = 2/π ≈ 0.637.' },
    { name: 'f(x) = x²', f: x => x * x, a: 0, b: 2, view: { x: [-0.3, 2.4], y: [-0.4, 4.4] }, aveStr: '4/3', note: '∫₀² x² dx = 8/3 ⇒ f_ave = (8/3)/2 = 4/3.' },
    { name: 'f(x) = √x', f: x => Math.sqrt(Math.max(0, x)), a: 0, b: 4, view: { x: [-0.3, 4.5], y: [-0.3, 2.4] }, aveStr: '4/3', note: '∫₀⁴ √x dx = 16/3 ⇒ f_ave = 4/3.' }
  ];
  let pre = PRE[0], u = 0, guess = null;
  const plot = new Plot($('#pm-cv'), pre.view, { aspect: 0.72, draw: () => draw() });
  const ave = () => simpson(pre.f, pre.a, pre.b, 800) / (pre.b - pre.a);
  function cs() {   /* puntos c con f(c) = f_ave (cambio de signo) */
    const m = ave(), out = [], N = 2000; let px = pre.a, pv = pre.f(px) - m;
    for (let i = 1; i <= N; i++) {
      const x = pre.a + (pre.b - pre.a) * i / N, v = pre.f(x) - m;
      if (pv === 0) out.push(px); else if (pv * v < 0) { let lo = px, hi = x; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; ((pre.f(lo) - m) * (pre.f(mid) - m) <= 0) ? hi = mid : lo = mid; } out.push((lo + hi) / 2); }
      px = x; pv = v;
    }
    if (Math.abs(pre.f(pre.b) - m) < 1e-9) out.push(pre.b);
    return out;
  }
  function draw() {
    plot.clear(); plot.grid(pre.b - pre.a > 3.5 ? 1 : 0.5, pre.b - pre.a > 3.5 ? 1 : 2);
    const m = ave(), g = x => lerp(pre.f(x), m, ease(u));
    plot.between(g, () => 0, pre.a, pre.b, rgba(COL.water, .55));
    plot.stroke(Array.from({ length: 161 }, (_, i) => { const x = pre.a + (pre.b - pre.a) * i / 160; return [x, g(x)]; }), COL.water, 2);
    plot.fn(pre.f, pre.view.x[0], pre.view.x[1], COL.cyan, 3.5);
    plot.line(pre.a, 0, pre.a, pre.f(pre.a), rgba(COL.muted, .7), 1.5, [4, 4]); plot.line(pre.b, 0, pre.b, pre.f(pre.b), rgba(COL.muted, .7), 1.5, [4, 4]);
    if (u > 0.95) {
      plot.line(pre.view.x[0], m, pre.view.x[1], m, COL.amber, 2.5, [8, 5]);
      plot.text('f_ave = ' + fmt(m, 4), pre.b, m, COL.amber, 'left', 'bottom');
      cs().forEach(c => { plot.line(c, 0, c, m, COL.pink, 2, [4, 3]); plot.dot(c, m, COL.pink, 6); plot.text('c = ' + fmt(c, 3), c, -0.06 * (pre.view.y[1] - pre.view.y[0]), COL.pink, 'center', 'top', 12); });
    }
    if (guess != null) { plot.rect(pre.a, 0, pre.b, guess, null, COL.lime, 2.5); plot.text('h = ' + fmt(guess), pre.a, guess, COL.lime, 'right', 'bottom'); }
    const I = simpson(pre.f, pre.a, pre.b, 800);
    $('#pm-read').innerHTML = `
      <div class="kv"><span>Área bajo f en [${fmt(pre.a)}, ${fmt(pre.b)}]</span><b>${fmt(I, 4)}</b></div>
      <div class="kv"><span>f_ave = área / (b − a)</span><b class="c-amber">${fmt(I, 4)} / ${fmt(pre.b - pre.a)} = ${pre.aveStr} ≈ ${fmt(m, 4)}</b></div>
      <div class="kv"><span>Valor medio: f(c) = f_ave en</span><b class="c-pink">${cs().map(c => 'c ≈ ' + fmt(c, 3)).join(' y ')}</b></div>
      ${guess != null ? `<div class="kv"><span>Tu rectángulo (b − a)·h</span><b class="c-lime">${fmt((pre.b - pre.a) * guess, 4)} ${Math.abs((pre.b - pre.a) * guess - I) < I * 0.02 ? '✔ ¡igual al área!' : (pre.b - pre.a) * guess > I ? '(sobra agua)' : '(falta agua)'}</b></div>` : ''}`;
    $('#pm-form').innerHTML = `<p class="fx">f<sub>ave</sub> = ${FR(1, 'b − a')} ${INT('a', 'b', 'f(x)')}</p><p class="sub">${pre.note}</p>`;
  }
  chips($('#pm-pre'), PRE.map(p => p.name), k => { pre = PRE[k]; plot.setView(pre.view); u = 0; uS.set(0, false); guess = null; draw(); });
  const uS = slider($('#pm-u'), { min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { u = v; draw(); } });
  plot.onDrag((x, y) => { guess = clamp(y, 0, pre.view.y[1]); draw(); });
  let busy = false;
  $('#pm-play').addEventListener('click', async () => {
    if (busy) return; busy = true; const from = u, to = u < .5 ? 1 : 0;
    await anim(2200, t => { u = lerp(from, to, t); uS.set(u, false); draw(); }); busy = false;
  });
  (ON_SHOW.promedio = ON_SHOW.promedio || []).push(() => { plot.resize(); draw(); });
  draw();

  /* ---------- RMS: el voltímetro ---------- */
  let A = 155, ph = 0, lvl = 0;
  const T = 1 / 60;
  const wave = new Plot($('#rms-cv'), { x: [0, T * 1000], y: [-420, 420] }, { aspect: 0.5, draw: () => drawRms() });
  const sq = new Plot($('#rms-cv2'), { x: [0, T * 1000], y: [-8000, 170000] }, { aspect: 0.42, draw: () => drawRms() });
  const E = tms => A * Math.sin(120 * PI * tms / 1000);
  function drawRms() {
    const rms = A / Math.SQRT2, tm = T * 1000;
    wave.clear(); wave.grid(2, 2, { ystep: 100, xlabel: v => v + ' ms' });
    wave.line(0, rms, tm, rms, COL.amber, 2, [7, 5]); wave.line(0, -rms, tm, -rms, rgba(COL.amber, .5), 1.5, [7, 5]);
    wave.fn(E, 0, tm, COL.cyan, 3);
    const t = ph * tm; wave.line(t, 0, t, E(t), COL.pink, 2); wave.dot(t, E(t), COL.pink, 6);
    wave.text('E(t) = ' + fmt(A, 0) + '·sen(120πt)', 0.3, 380, COL.cyan, 'left');
    wave.text('V_RMS = ' + fmt(rms, 1), tm * .99, rms, COL.amber, 'right', 'bottom');
    const top = Math.max(A * A * 1.1, 1000); sq.setView({ x: [0, tm], y: [-top * .05, top] });
    sq.clear(); sq.grid(2, 2, { ystep: niceStep(top), xlabel: v => v + ' ms' });
    const g = x => lerp(E(x) ** 2, A * A / 2, ease(lvl));
    sq.between(g, () => 0, 0, tm, rgba(COL.water, .5));
    sq.fn(x => E(x) ** 2, 0, tm, COL.violet, 2.5);
    sq.line(0, A * A / 2, tm, A * A / 2, COL.amber, 2, [7, 5]);
    sq.text('E²(t)', 0.3, top * .9, COL.violet, 'left'); sq.text('promedio de E² = A²/2 = ' + fmt(A * A / 2, 0), tm * .99, A * A / 2, COL.amber, 'right', 'bottom');
    $('#rms-volt').textContent = fmt(rms, 1);
    $('#rms-inst').textContent = fmt(E(t), 0);
  }
  function niceStep(m) { const raw = m / 4, p = 10 ** Math.floor(Math.log10(raw)), k = raw / p; return (k < 1.5 ? 1 : k < 3.5 ? 2 : 5) * p; }
  const aS = slider($('#rms-a'), { min: 0, max: 400, value: A, fmt: v => v + ' V', onInput: v => { A = v; drawRms(); } });
  $('#rms-220').addEventListener('click', async () => { const from = A, to = Math.round(220 * Math.SQRT2); await anim(1200, t => { A = Math.round(lerp(from, to, ease(t))); aS.set(A, false); drawRms(); }); });
  $('#rms-155').addEventListener('click', () => { A = 155; aS.set(155, false); drawRms(); });
  const lS = slider($('#rms-lvl'), { min: 0, max: 1, step: 0.01, value: 0, fmt: v => Math.round(v * 100) + '%', onInput: v => { lvl = v; drawRms(); } });
  $('#rms-play').addEventListener('click', async () => { const from = lvl, to = lvl < .5 ? 1 : 0; await anim(2000, t => { lvl = lerp(from, to, t); lS.set(lvl, false); drawRms(); }); });
  let last = 0;
  const loop = now => { if (!REDUCED && $('#rms-cv').offsetParent && now - last > 33) { last = now; ph = (ph + 0.006) % 1; drawRms(); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  (ON_SHOW.promedio = ON_SHOW.promedio || []).push(() => { wave.resize(); sq.resize(); drawRms(); });
  drawRms();

  guide($('#pm-guide'), {
    key: 'g-promedio', id: 'e9', title: 'Ejercicio guiado · Guía, ejercicios 9 y 10',
    steps: [
      { t: '<b>9a)</b> f(x) = (x − 3)² en [2, 5]. Primero el área: ∫₂⁵ (x − 3)² dx = [(x − 3)³/3]₂⁵. ¿Cuánto vale?', go: () => { $$('#pm-pre .chip')[0].click(); }, ask: { ans: 3, canon: '3', label: 'área =' } },
      { t: 'f_ave = área / (b − a). ¿Cuánto vale f_ave?', ask: { ans: 1, canon: '1', label: 'f_ave =' }, after: 'Pulsa "Nivelar el agua": la región se aplana en un rectángulo de altura 1 y la MISMA área 3.' },
      { t: '<b>9b)</b> Busca c con f(c) = 1: (c − 3)² = 1 ⇒ c − 3 = ±1. ¿Cuál es la solución MAYOR?', go: () => { $('#pm-play').click(); }, goLabel: 'Nivelar el agua', ask: { ans: 4, canon: '4 (la otra es c = 2)', label: 'c =' }, after: 'c = 2 o c = 4. Los dos están en [2, 5]: el teorema garantiza AL MENOS uno. Son los puntos rosados.' },
      { t: '<b>10a)</b> E(t) = 155 sen(120πt). El promedio de sen² en un ciclo completo es 1/2, así que V_RMS = √(155²/2) = 155/√2. ¿Cuánto vale?', ask: { ans: 155 / Math.SQRT2, canon: '155/√2 ≈ 109.6 V' }, after: 'Por eso el voltímetro de tu casa marca ≈ 110 V aunque el pico sea 155 V. Mira el voltímetro de abajo.' },
      { t: '<b>10b)</b> Para tener V_RMS = 220 V: A/√2 = 220 ⇒ A = 220√2. ¿Cuánto vale A?', go: () => $('#rms-220').click(), goLabel: 'Ajustar a 220 V RMS', ask: { ans: 220 * Math.SQRT2, canon: '220√2 ≈ 311 V' } }
    ]
  });
})();
