'use strict';
/* ======================================================
   MISIÓN 18: TASA DE CAMBIO Y MODELOS LINEALES (temas 3-4 y 4-2)
   "El laboratorio de pronósticos": historia -> tasa (m) -> valor
   inicial (b) -> modelo y = mx + b -> pronóstico.
   ====================================================== */
const TC = {
  lv: [
    { tag: 'La suscripción del juego', story: 'Una plataforma de juegos cobra una inscripción y después una cuota fija cada mes. Este es tu total pagado:', xu: 'mes', xp: 'meses', yu: 'dólares', m: Q(3), b: Q(5), data: [[1, 8], [2, 11], [4, 17]], xMax: 14, yMax: 50, xStep: 2, yStep: 10, ask: { x: 12, q: '¿Cuánto habrás pagado en total después de 12 meses?' } },
    { tag: 'La batería que se descarga', story: 'Mientras juegas, el celular se descarga siempre al mismo ritmo. Anotaste la batería dos veces:', xu: 'hora', xp: 'horas', yu: '%', m: Q(-6), b: Q(90), data: [[2, 78], [5, 60]], xMax: 16, yMax: 100, xStep: 2, yStep: 20, ask: { y: 0, q: '¿Después de cuántas horas llega a 0%?' } },
    { tag: 'El brote de bambú', story: 'Un brote de bambú crece lo mismo cada día:', xu: 'día', xp: 'días', yu: 'cm', m: Q(2), b: Q(3), data: [[2, 7], [5, 13]], xMax: 12, yMax: 30, xStep: 2, yStep: 5, ask: { x: 10, q: '¿Cuánto medirá a los 10 días?' } },
    { tag: 'El taxi', story: 'Un taxi cobra una tarifa de arranque y un precio fijo por kilómetro. Estos son tres viajes:', xu: 'km', xp: 'km', yu: 'dólares', m: Q(2), b: Q(4), data: [[2, 8], [5, 14], [8, 20]], xMax: 16, yMax: 36, xStep: 2, yStep: 6, ask: { y: 30, q: 'Tienes $30 exactos. ¿Cuántos km puedes recorrer?' } },
    { tag: 'El tanque que se vacía', story: 'Un tanque de agua se vacía a ritmo constante:', xu: 'minuto', xp: 'minutos', yu: 'litros', m: Q(-6), b: Q(400), data: [[10, 340], [30, 220]], xMax: 70, yMax: 400, xStep: 10, yStep: 50, ask: { x: 50, q: '¿Cuántos litros quedarán a los 50 minutos?' } },
    { tag: 'Ahorrando para un juego', story: 'Ahorras para un juego de $60. Ya tenías algo guardado y cada semana guardas lo mismo:', xu: 'semana', xp: 'semanas', yu: 'dólares', m: Q(4), b: Q(16), data: [[3, 28], [7, 44]], xMax: 12, yMax: 60, xStep: 2, yStep: 10, ask: { y: 60, q: '¿En qué semana llegas exactamente a $60?' } },
    { tag: 'El robot explorador (tasa fraccionaria)', story: 'Un robot avanza a velocidad constante, pero no salió desde la línea de salida:', xu: 'minuto', xp: 'minutos', yu: 'metros', m: Q(5, 2), b: Q(1), data: [[2, 6], [6, 16]], xMax: 12, yMax: 32, xStep: 2, yStep: 4, ask: { x: 10, q: '¿A cuántos metros de la salida estará a los 10 minutos?' } }
  ],
  i: 0, step: 0, done: regSet('tc')
};
const tcL = () => TC.lv[TC.i];
const tcUnit = l => `${l.yu} por ${l.xu}`;
const tcAns = l => l.ask.x != null ? l.m.mul(Q(l.ask.x)).add(l.b) : Q(l.ask.y).sub(l.b).div(l.m);
const tcSay = (t, c = '') => { const el = $('#tc-msg'); el.textContent = t; el.className = 'msg ' + c; };

function tcSVG(l, st) {
  const W = 360, H = 320, L = 48, R = 14, T = 14, B = 42;
  const sx = v => L + v / l.xMax * (W - L - R), sy = v => H - B - v / l.yMax * (H - B - T);
  let g = `<defs><clipPath id="tc-clip"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - B - T}"/></clipPath></defs>`;
  for (let v = 0; v <= l.xMax; v += l.xStep) g += `<line class="g g5" x1="${sx(v)}" y1="${T}" x2="${sx(v)}" y2="${H - B}"/><text x="${sx(v)}" y="${H - B + 15}" text-anchor="middle">${v}</text>`;
  for (let v = 0; v <= l.yMax; v += l.yStep) g += `<line class="g g5" x1="${L}" y1="${sy(v)}" x2="${W - R}" y2="${sy(v)}"/><text x="${L - 6}" y="${sy(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<line class="ax" x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}"/><line class="ax" x1="${L}" y1="${T}" x2="${L}" y2="${H - B}"/>`;
  g += `<text class="lb" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">x = ${l.xp}</text><text class="lb" transform="translate(13 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle">y = ${l.yu}</text>`;
  const m = fl(l.m), b = fl(l.b);
  if (st >= 3) g += `<line clip-path="url(#tc-clip)" class="l2 grow" x1="${sx(0)}" y1="${sy(b)}" x2="${sx(l.xMax)}" y2="${sy(m * l.xMax + b)}"/>`;
  if (st >= 1) {
    const [[x1, y1], [x2, y2]] = l.data;
    g += `<polyline class="tri" points="${sx(x1)},${sy(y1)} ${sx(x2)},${sy(y1)} ${sx(x2)},${sy(y2)}"/>`;
    g += `<text class="lb" x="${(sx(x1) + sx(x2)) / 2}" y="${sy(y1) + (y2 > y1 ? 15 : -7)}" text-anchor="middle">+${x2 - x1} ${l.xp}</text>`;
    g += `<text class="lb" x="${sx(x2) + 6}" y="${(sy(y1) + sy(y2)) / 2 + 4}">${y2 > y1 ? '+' : MIN}${Math.abs(y2 - y1)}</text>`;
  }
  if (st >= 2) g += `<circle class="pt2" cx="${sx(0)}" cy="${sy(b)}" r="6"/><text class="lb" x="${sx(0) + 9}" y="${sy(b) - 8}">inicio (0, ${qs(l.b)})</text>`;
  l.data.forEach(([x, y]) => { g += `<circle class="pt" cx="${sx(x)}" cy="${sy(y)}" r="5.5"/><text class="lb" x="${Math.min(sx(x) + 8, W - 70)}" y="${sy(y) - 8}">(${x}, ${y})</text>`; });
  if (st >= 4) {
    const a = tcAns(l), px = l.ask.x != null ? l.ask.x : fl(a), py = l.ask.x != null ? fl(a) : l.ask.y;
    g += `<circle class="pt3" cx="${sx(px)}" cy="${sy(py)}" r="7"/><text class="lb" x="${Math.min(sx(px) + 9, W - 90)}" y="${sy(py) + (py > l.yMax * .8 ? 18 : -10)}">pronóstico (${qs(l.ask.x != null ? Q(l.ask.x) : a)}, ${qs(l.ask.x != null ? a : Q(l.ask.y))})</text>`;
  }
  return g;
}

function tcModels(l) {
  const ok = lineText(l.m, l.b), alt = [lineText(l.b, l.m), lineText(l.m, l.b.neg()), lineText(l.m.neg(), l.b)];
  const opts = [ok, ...alt.filter((s, i, a) => s !== ok && a.indexOf(s) === i)];
  const k = TC.i % opts.length;
  return [...opts.slice(k), ...opts.slice(0, k)];
}

function tcRender() {
  const l = tcL(), st = TC.step, ans = tcAns(l);
  $('#tc-svg').innerHTML = tcSVG(l, st);
  const steps = [
    { h: '1 · Tasa de cambio (m)', q: `¿Cuánto cambia y por cada 1 ${l.xu} que pasa? Responde en ${tcUnit(l)}.`, done: `m = ${qs(l.m)} ${tcUnit(l)}` },
    { h: '2 · Valor inicial (b)', q: `¿Cuánto valía y al empezar, cuando x = 0?`, done: `b = ${qs(l.b)} ${l.yu}` },
    { h: '3 · El modelo', q: 'Con m y b ya puedes escribir la ecuación. ¿Cuál es el modelo correcto?', done: lineText(l.m, l.b) },
    { h: '4 · Pronóstico', q: l.ask.q + (l.ask.y != null ? ' (iguala y y despeja x)' : ' (sustituye x en el modelo)'), done: `${qs(ans)} ${l.ask.x != null ? l.yu : l.xp}` }
  ];
  $('#tc-steps').innerHTML = steps.map((s, k) => `<div class="stp${k < st ? ' ok' : k === st ? ' on' : ''}"${k > st ? ' aria-disabled="true"' : ''}>
      <h4>${s.h}${k < st ? ' ✓' : ''}</h4>
      <p class="sub">${k < st ? '<b class="stp-done">' + s.done + '</b>' : s.q}</p>
      ${k === st && k !== 2 ? `<form class="row tc-form" style="margin-top:8px" autocomplete="off"><input type="text" id="tc-in" placeholder="ej. 4, −3 ó 5/2" aria-label="Respuesta del paso ${k + 1}"><button class="btn primary" type="submit">Comprobar</button></form>` : ''}
      ${k === st && k === 2 ? `<div class="pr-choices" style="margin-top:8px">${tcModels(l).map(o => `<button class="btn ghost tc-opt" type="button" data-o="${o}">${o}</button>`).join('')}</div>` : ''}
    </div>`).join('');
  const f = $('.tc-form'); if (f) { f.addEventListener('submit', e => { e.preventDefault(); tcCheck($('#tc-in').value); }); }
  $$('.tc-opt').forEach(b => b.addEventListener('click', () => tcCheck(b.dataset.o)));
  $('#tc-read').textContent = st >= 1 ? `Tasa: ${qs(l.m)} ${tcUnit(l)}${st >= 2 ? ` · Inicio: ${qs(l.b)} ${l.yu}` : ''}` : 'Los puntos verdes son los datos de la historia.';
}
function tcLevels() {
  $('#tc-levels').innerHTML = TC.lv.map((l, i) => `<button class="lv${TC.done.has(i) ? ' done' : ''}" data-i="${i}" aria-current="${i === TC.i}" aria-label="Nivel ${i + 1}">${i + 1}</button>`).join('');
  $$('#tc-levels .lv').forEach(b => b.addEventListener('click', () => tcInit(+b.dataset.i)));
}
function tcInit(i) {
  TC.i = i; TC.step = 0; const l = tcL();
  $('#tc-tag').textContent = `Nivel ${i + 1} de ${TC.lv.length} · ${l.tag}`;
  $('#tc-story').textContent = l.story;
  $('#tc-tbl').innerHTML = `<thead><tr><th>x (${l.xp})</th><th>y (${l.yu})</th></tr></thead><tbody>${l.data.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody>`;
  $('#tc-win').hidden = true;
  tcSay('Empieza por la tasa de cambio: compara dos filas de la tabla.');
  tcLevels(); tcRender();
}
function tcCheck(raw) {
  const before = TC.step, l = tcL(), [[x1, y1], [x2, y2]] = l.data;
  if (TC.step === 2) {
    if (raw === lineText(l.m, l.b)) { TC.step++; tcSay('Exacto: m multiplica a x (lo que cambia) y b va sola (lo que ya había al inicio).', 'ok'); tcRender(); }
    else if (raw === lineText(l.b, l.m)) tcSay('Los cambiaste de lugar. La tasa (lo que se repite cada ' + l.xu + ') es la que multiplica a x.', 'bad');
    else tcSay('Revisa los signos: ¿la cantidad sube o baja? ¿El valor inicial es positivo?', 'bad');
    return;
  }
  const v = parseQ(raw);
  if (!v) { tcSay('Escribe un número: entero, fracción como 5/2 o decimal.', 'bad'); return; }
  if (TC.step === 0) {
    if (v.eq(l.m)) { TC.step++; tcSay(`¡Bien! (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${qs(l.m)}. ${l.m.n < 0 ? 'Es negativa porque la cantidad baja.' : 'Es positiva porque la cantidad sube.'}`, 'ok'); }
    else if (!l.m.isZero() && v.eq(ONE.div(l.m))) tcSay('Lo pusiste al revés. La tasa es (cambio en y) ÷ (cambio en x), no al contrario.', 'bad');
    else if (v.eq(l.m.neg())) tcSay(`Casi: revisa el signo. ¿La cantidad sube o baja cuando pasa el tiempo?`, 'bad');
    else if (v.eq(Q(y2, x2)) || v.eq(Q(y1, x1))) tcSay('Ojo: no es y ÷ x. Es lo que CAMBIA y dividido entre lo que CAMBIA x.', 'bad');
    else if (v.eq(Q(y2 - y1))) tcSay(`Ese es el cambio total en y, pero pasaron ${x2 - x1} ${l.xp}. Divide entre ${x2 - x1}.`, 'bad');
    else tcSay('No coincide. Usa dos filas: (y₂ − y₁) ÷ (x₂ − x₁).', 'bad');
  } else if (TC.step === 1) {
    if (v.eq(l.b)) { TC.step++; tcSay(`Correcto: retrocediendo ${x1} ${l.xp} desde (${x1}, ${y1}) llegas a (0, ${qs(l.b)}).`, 'ok'); }
    else if (v.eq(Q(y1))) tcSay(`Ese es el valor en x = ${x1}, no en x = 0. Retrocede ${x1} ${x1 === 1 ? l.xu : l.xp}.`, 'bad');
    else if (v.eq(Q(y1).add(l.m.mul(Q(x1))))) tcSay('Retrocediste en la dirección equivocada. Para ir hacia atrás haz y₁ − m·x₁.', 'bad');
    else tcSay(`No coincide. Pista: b = y₁ − m·x₁ = ${y1} − (${qs(l.m)})(${x1}).`, 'bad');
  } else if (TC.step === 3) {
    const a = tcAns(l);
    if (v.eq(a)) { TC.step++; tcWin(); }
    else if (l.ask.x != null && v.eq(l.m.mul(Q(l.ask.x)))) tcSay(`Te faltó sumar el valor inicial b = ${qs(l.b)}.`, 'bad');
    else tcSay(l.ask.x != null ? `Sustituye x = ${l.ask.x}: y = ${qs(l.m)}(${l.ask.x}) ${l.b.n < 0 ? MIN : '+'} ${qs(absQ(l.b))}.` : `Iguala: ${l.ask.y} = ${qs(l.m)}x ${l.b.n < 0 ? MIN : '+'} ${qs(absQ(l.b))} y despeja x.`, 'bad');
  }
  if (TC.step !== before) tcRender();
}
function tcWin() {
  const l = tcL(), first = !TC.done.has(TC.i), a = tcAns(l);
  TC.done.add(TC.i); if (first) addXP(12); tcLevels();
  tcSay('¡Pronóstico correcto!', 'ok');
  const w = $('#tc-win'); w.hidden = false;
  w.innerHTML = `<b class="big">Pronóstico listo</b>
    <p>Modelo: <b>${lineText(l.m, l.b)}</b></p>
    <p><b>m = ${qs(l.m)}</b> ${tcUnit(l)}: lo que ${l.m.n > 0 ? 'aumenta' : 'disminuye'} y cada ${l.xu}. <b>b = ${qs(l.b)}</b> ${l.yu}: lo que había al empezar (x = 0).</p>
    <p>Respuesta: ${l.ask.x != null ? `después de ${l.ask.x} ${l.xp}, y = ${qs(a)} ${l.yu}` : `y llega a ${l.ask.y} ${l.yu} cuando x = ${qs(a)} ${l.xp}`}.</p>` +
    (TC.i < TC.lv.length - 1 ? '<button class="btn primary" type="button" id="tc-next" style="margin-top:10px">Siguiente historia</button>' : '<p style="margin-top:8px">Última historia completada.</p>');
  const nb = $('#tc-next'); if (nb) nb.addEventListener('click', () => tcInit(TC.i + 1));
}
$('#tc-reset').addEventListener('click', () => tcInit(TC.i));
$('#tc-hint').addEventListener('click', () => {
  const l = tcL(), [[x1, y1], [x2, y2]] = l.data;
  const h = [
    `Toma (${x1}, ${y1}) y (${x2}, ${y2}). En y cambió ${y2 - y1} y en x pasaron ${x2 - x1} ${l.xp}. Divide: (${y2} − ${y1}) ÷ (${x2} − ${x1}).`,
    `Desde x = ${x1} retrocede ${x1} ${x1 === 1 ? l.xu : l.xp}. Cada ${l.xu} hacia atrás deshace la tasa: b = ${y1} − (${qs(l.m)})(${x1}).`,
    'En y = mx + b, m (la tasa) multiplica a x y b (el inicio) va sola.',
    l.ask.x != null ? `Reemplaza x por ${l.ask.x} en ${lineText(l.m, l.b)}.` : `Escribe ${l.ask.y} = ${lineText(l.m, l.b).slice(4)} y despeja x: primero resta b, luego divide entre m.`
  ];
  if (TC.step < 4) tcSay(h[TC.step], 'info');
});
tcInit(0);
