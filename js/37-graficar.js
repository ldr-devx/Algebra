'use strict';
/* ======================================================
   MISIÓN 17: GRAFICAR RECTAS CON UNA TABLA (tema 3-2)
   "El puente de bloques": tabla -> puntos en el plano -> recta.
   Reutiliza planeSVG, lineEq y fl (30 y 31).
   ====================================================== */
const grN = n => n < 0 ? MIN + Math.abs(n) : String(n);
const GR = {
  lv: [
    { m: Q(2), b: Q(-1), xs: [-2, -1, 0, 1, 2], tag: 'Pendiente entera' },
    { m: Q(-1), b: Q(3), xs: [-2, 0, 1, 3, 5], tag: 'Pendiente negativa' },
    { m: Q(1, 2), b: Q(1), xs: [-4, -2, 0, 2, 4], tag: 'Pendiente fraccionaria: x de 2 en 2' },
    { m: Q(0), b: Q(-3), xs: [-4, -1, 0, 2, 5], tag: 'Recta horizontal' },
    { m: Q(-3), b: Q(4), xs: [-1, 0, 1, 2, 3], tag: 'Viene en forma estándar: primero despeja y', std: { A: 3, C: 4 } },
    { m: Q(-2, 3), b: Q(2), xs: [-3, 0, 3, 6], tag: 'Fraccionaria negativa: x de 3 en 3' }
  ],
  i: 0, phase: 'table', ys: [], placed: new Set(), hover: null, miss: null, missT: 0, done: regSet('gr')
};
const grL = () => GR.lv[GR.i];
const grSay = (t, c = '') => { const el = $('#gr-msg'); el.textContent = t; el.className = 'msg ' + c; };
const grStd = l => `${l.std.A}x + y = ${l.std.C}`;
const grSub = (l, x) => l.std ? `${l.std.A}(${grN(x)}) + y = ${l.std.C}, así que y = ${l.std.C} − ${l.std.A}(${grN(x)})` : `y = ${qs(l.m)}·(${grN(x)}) ${l.b.n < 0 ? MIN : '+'} ${qs(absQ(l.b))}`;

function grDraw() {
  const l = grL(), pts = [];
  [...GR.placed].forEach(k => pts.push({ x: l.xs[k], y: fl(GR.ys[k]), cls: 'pt', label: `(${grN(l.xs[k])}, ${qs(GR.ys[k])})` }));
  const lines = GR.phase === 'done' ? [{ m: fl(l.m), b: fl(l.b), cls: 'l2 grow' }] : [];
  $('#gr-svg').innerHTML = planeSVG({
    lines, pts,
    extra: (sx, sy) => {
      let g = '';
      if (GR.hover && GR.phase === 'plot') g += `<circle class="ghost" cx="${sx(GR.hover.x)}" cy="${sy(GR.hover.y)}" r="7"/>`;
      if (GR.miss) { const x = sx(GR.miss.x), y = sy(GR.miss.y); g += `<path class="miss" d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}"/>`; }
      return g;
    }
  });
  $('#gr-hover').textContent = GR.phase === 'plot' ? (GR.hover ? `Apuntas a (${grN(GR.hover.x)}, ${grN(GR.hover.y)})` : 'Mueve el cursor o toca el plano.') : '';
  $('#gr-left').textContent = GR.phase === 'plot' ? `Puntos colocados: ${GR.placed.size} de ${l.xs.length}` : '';
}
function grLevels() {
  $('#gr-levels').innerHTML = GR.lv.map((l, i) => `<button class="lv${GR.done.has(i) ? ' done' : ''}" data-i="${i}" aria-current="${i === GR.i}" aria-label="Nivel ${i + 1}">${i + 1}</button>`).join('');
  $$('#gr-levels .lv').forEach(b => b.addEventListener('click', () => grInit(+b.dataset.i)));
}
function grInit(i) {
  GR.i = i; const l = grL();
  GR.phase = 'table'; GR.placed = new Set(); GR.hover = null; GR.miss = null;
  GR.ys = l.xs.map(x => l.m.mul(Q(x)).add(l.b));
  $('#gr-tag').textContent = `Nivel ${i + 1} de ${GR.lv.length} · ${l.tag}`;
  $('#gr-eq').innerHTML = l.std ? grStd(l) : lineEq(l.m, l.b);
  $('#gr-tbody').innerHTML = l.xs.map((x, k) => `<tr><td>${grN(x)}</td><td><input type="text" class="gr-y" data-k="${k}" inputmode="text" autocomplete="off" aria-label="y cuando x = ${grN(x)}"></td><td class="gr-pt" data-k="${k}">?</td></tr>`).join('');
  $$('.gr-y').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') grCheck(); }));
  $('#gr-check').disabled = false; $('#gr-win').hidden = true; $('#gr-plotbox').hidden = true;
  grSay(l.std ? 'Esta recta viene en forma estándar. Despeja y o sustituye cada x para llenar la tabla.' : 'Sustituye cada x en la ecuación y escribe el valor de y.');
  grLevels(); grDraw();
}
function grCheck() {
  if (GR.phase !== 'table') return;
  const l = grL(); let bad = -1;
  $$('.gr-y').forEach((inp, k) => {
    const v = parseQ(inp.value), ok = !!v && v.eq(GR.ys[k]);
    inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok);
    if (!ok && bad < 0) bad = k;
  });
  if (bad >= 0) { grSay(`Revisa la fila x = ${grN(l.xs[bad])}. Sustituye: ${grSub(l, l.xs[bad])}.`, 'bad'); return; }
  GR.phase = 'plot';
  $$('.gr-y').forEach(inp => { inp.disabled = true; });
  $$('.gr-pt').forEach((td, k) => { td.textContent = `(${grN(l.xs[k])}, ${qs(GR.ys[k])})`; });
  $('#gr-check').disabled = true; $('#gr-plotbox').hidden = false;
  grSay('Tabla lista: cada fila es un punto (x, y). Ahora toca el plano en cada uno de esos puntos.', 'ok');
  grDraw();
}
function grCoord(e) {
  const r = $('#gr-svg').getBoundingClientRect();
  const px = (e.clientX - r.left) * 360 / r.width, py = (e.clientY - r.top) * 360 / r.height;
  const x = Math.round(-10 + (px - 24) / 312 * 20), y = Math.round(10 - (py - 24) / 312 * 20);
  return x < -10 || x > 10 || y < -10 || y > 10 ? null : { x, y };
}
function grPlace(x, y) {
  if (GR.phase === 'table') { grSay('Primero completa la tabla: sin valores de y no hay puntos que colocar.', 'info'); return; }
  if (GR.phase === 'done') return;
  const l = grL(), k = l.xs.findIndex((xx, i) => xx === x && GR.ys[i].eq(Q(y)));
  if (k >= 0) {
    if (GR.placed.has(k)) { grSay(`El punto (${grN(x)}, ${grN(y)}) ya está colocado.`, 'info'); return; }
    GR.placed.add(k); $(`.gr-pt[data-k="${k}"]`).classList.add('on');
    if (GR.placed.size === l.xs.length) { grFinish(); return; }
    grSay(`Punto (${grN(x)}, ${grN(y)}) colocado.${GR.placed.size === 2 ? ' Con dos puntos ya se podría trazar la recta; los demás sirven para comprobar.' : ''}`, 'ok');
    grDraw(); return;
  }
  GR.miss = { x, y }; clearTimeout(GR.missT); GR.missT = setTimeout(() => { GR.miss = null; grDraw(); }, 900);
  const swapped = l.xs.some((xx, i) => xx === y && GR.ys[i].eq(Q(x)) && x !== y);
  const col = l.xs.indexOf(x);
  if (swapped) grSay(`Cuidado con el orden: en (x, y) primero te mueves en horizontal (x) y luego en vertical (y). Tocaste (${grN(x)}, ${grN(y)}).`, 'bad');
  else if (col >= 0) grSay(`La x = ${grN(x)} está bien, pero en la tabla su y vale ${qs(GR.ys[col])}. ${GR.ys[col].isInt() ? 'Sube o baja hasta ahí.' : ''}`, 'bad');
  else grSay(`(${grN(x)}, ${grN(y)}) no está en tu tabla. Busca primero una x de la tabla en el eje horizontal.`, 'bad');
  grDraw();
}
function grFinish() {
  const l = grL(), first = !GR.done.has(GR.i);
  GR.phase = 'done'; GR.hover = null; GR.done.add(GR.i); if (first) addXP(10);
  grLevels(); grDraw();
  grSay('¡Puente construido!', 'ok');
  const w = $('#gr-win'); w.hidden = false;
  w.innerHTML = `<b class="big">Puente construido</b>
    <p>Todos los puntos quedaron sobre una misma línea recta: así se ve la ecuación ${l.std ? grStd(l) + ' (es decir, ' + lineText(l.m, l.b) + ')' : lineText(l.m, l.b)}.</p>
    <p>Fíjate en la tabla: ${l.m.isZero() ? 'y nunca cambia, por eso la recta es horizontal.' : `por cada 1 que avanza x, y ${l.m.n > 0 ? 'sube' : 'baja'} ${qs(absQ(l.m))}. Ese cambio constante es la pendiente, y por eso los puntos quedan alineados.`}</p>` +
    (GR.i < GR.lv.length - 1 ? '<button class="btn primary" type="button" id="gr-next" style="margin-top:10px">Siguiente nivel</button>' : '<p style="margin-top:8px">Último nivel completado.</p>');
  const nb = $('#gr-next'); if (nb) nb.addEventListener('click', () => grInit(GR.i + 1));
}

$('#gr-check').addEventListener('click', grCheck);
$('#gr-reset').addEventListener('click', () => grInit(GR.i));
$('#gr-hint').addEventListener('click', () => {
  const l = grL();
  if (GR.phase === 'table') {
    const k = $$('.gr-y').findIndex((inp, i) => { const v = parseQ(inp.value); return !v || !v.eq(GR.ys[i]); });
    if (k >= 0) grSay(`Para x = ${grN(l.xs[k])}: ${grSub(l, l.xs[k])}. Calcula y escribe el resultado.`, 'info');
  } else if (GR.phase === 'plot') {
    const k = l.xs.findIndex((_, i) => !GR.placed.has(i));
    grSay(`Siguiente punto (${grN(l.xs[k])}, ${qs(GR.ys[k])}): parte del origen, muévete ${Math.abs(l.xs[k])} ${l.xs[k] < 0 ? 'a la izquierda' : 'a la derecha'} y luego ${Math.abs(fl(GR.ys[k]))} ${GR.ys[k].n < 0 ? 'hacia abajo' : 'hacia arriba'}.`, 'info');
  }
});
const grSvg = $('#gr-svg');
grSvg.addEventListener('click', e => { const c = grCoord(e); if (c) grPlace(c.x, c.y); });
grSvg.addEventListener('mousemove', e => {
  if (GR.phase !== 'plot') return;
  const c = grCoord(e);
  if ((c && GR.hover && c.x === GR.hover.x && c.y === GR.hover.y) || (!c && !GR.hover)) return;
  GR.hover = c; grDraw();
});
grSvg.addEventListener('mouseleave', () => { if (GR.hover) { GR.hover = null; grDraw(); } });
$('#gr-form').addEventListener('submit', e => {
  e.preventDefault();
  const x = parseQ($('#gr-px').value), y = parseQ($('#gr-py').value);
  if (!x || !y || !x.isInt() || !y.isInt()) { grSay('Escribe dos números enteros para x y para y.', 'bad'); return; }
  grPlace(x.n, y.n);
});
grInit(0);
