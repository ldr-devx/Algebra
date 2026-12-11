'use strict';
/* ======================================================
   BANCOS DE PRÁCTICA · Cálculo integral
   36 ejercicios por tema, con semilla fija (salen siempre los mismos).
   Formato compatible con js/61-practice-ui.js:
     {q, fields:[{ph}], check(v) -> {ok,msg}, canon, expl}  o  {q, choices, check, canon, expl}
   Las respuestas se escriben como expresión: 32/3, 4π, 13π/45, 155/√2, ln(2+√3), 1.04e5 ...
   ====================================================== */
function prRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rInt = (r, a, b) => a + Math.floor(r() * (b - a + 1));
function rShuf(r, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const OK = (m = '¡Correcto!') => ({ ok: true, msg: m });
const NO = m => ({ ok: false, msg: m });
/* respuesta numérica (acepta expresiones) */
function exV(q, ans, canon, expl, tol = 0.005) {
  return { q, fields: [{ ph: 'p. ej. 32/3, 4π, √2' }], canon, expl,
    check: v => { const x = evalExpr(v[0]); if (isNaN(x)) return NO('No entiendo esa expresión. Usa números, π, √, ln, fracciones.'); return near(x, ans, tol) ? OK(Math.abs(x - ans) > 1e-6 * Math.abs(ans) ? '¡Correcto (redondeado)! Exacto: ' + canon + '.' : '¡Correcto!') : NO('No coincide. Revisa el montaje de la integral y los límites.'); } };
}
/* opción múltiple (la primera es la correcta; se barajan) */
function exC(r, q, opts, expl) {
  const order = rShuf(r, opts.map((_, i) => i)), choices = order.map(i => opts[i]), correct = order.indexOf(0);
  return { q, choices, correct, canon: opts[0], expl, check: v => (+v[0] === correct ? OK() : NO('Esa no es. Mira la explicación si lo necesitas.')) };
}
function build(r, plan) { const out = []; plan.forEach(([c, fn]) => { for (let i = 0; i < c; i++) out.push(fn(r, i)); }); return out; }
const mcFrom = list => (r, i) => { const [q, o, e] = list[i % list.length]; return exC(r, q, o, e); };
const Rpi = (q) => qpi(q) + (q.n ? ' ≈ ' + fmt(q.val() * PI, 4) : '');
const Rq = q => qs(q) + (q.d !== 1 ? ' ≈ ' + fmt(q.val(), 4) : '');

/* ---------- 1 · área entre curvas ---------- */
function bankArea(r) {
  return build(r, [
    [8, (r, i) => { const k = [4, 5, 6, 5, 6, 7, 8, 7][i], m = [1, 2, 3, 1, 1, 2, 2, 4][i], A = Q((k - m) ** 3, 6);
      return exV(`Calcula el área entre y = ${k}x − x² y y = ${m === 1 ? '' : m}x.`, A.val(), Rq(A), `Cortes: ${k}x − x² = ${m}x ⇒ x = 0 y x = ${k - m}. A = ∫₀^${k - m} (${k - m}x − x²) dx = ${k - m}³/6 = ${qs(A)}.`); }],
    [6, (r, i) => { const c = i + 1, A = Q(4 * c ** 3, 3);
      return exV(`Calcula el área entre y = x² y la recta y = ${c * c}.`, A.val(), Rq(A), `Cortes en x = ±${c}. A = ∫₋${c}^${c} (${c * c} − x²) dx = 4·${c}³/3 = ${qs(A)}.`); }],
    [6, (r, i) => { const q = [1, 2, 3, 1, 2, 3][i], p = q * q, A = Q(8 * q ** 3, 3);
      return i < 3 ? exV(`Calcula el área entre y = ${p} − x² y y = x² − ${p}.`, A.val(), Rq(A), `Cortes x = ±${q}. Altura: (${p} − x²) − (x² − ${p}) = 2(${p} − x²). A = 2·4·${q}³/3 = ${qs(A)}.`)
        : exV(`¿Cuál es la ALTURA del rectángulo típico entre y = ${p} − x² (arriba) y y = x² − ${p} en x = 0?`, 2 * p, String(2 * p), `y_S − y_I = ${p} − (−${p}) = ${2 * p}.`); }],
    [6, (r, i) => { const c = [2, 6, 12, 2, 6, 12][i], d = Math.sqrt(1 + 4 * c), A = Q(d ** 3, 6), y1 = (1 - d) / 2, y2 = (1 + d) / 2;
      return i < 3 ? exV(`Rebanando en dy, calcula el área entre x = y² y x = y + ${c}.`, A.val(), Rq(A), `Cortes: y² = y + ${c} ⇒ y = ${y1} y y = ${y2}. A = ∫ (y + ${c} − y²) dy = ${d}³/6 = ${qs(A)}.`)
        : exV(`Para la región entre x = y² y x = y + ${c}, ¿cuál es el límite SUPERIOR de integración en y?`, y2, String(y2), `y² − y − ${c} = 0 ⇒ y = ${y1} o y = ${y2}.`); }],
    [6, (r, i) => { const k = [2, 4, 6, 3, 5, 8][i], h = Q(k, 4); let s = Q(0);
      for (let j = 0; j < 4; j++) { const x = h.mul(Q(2 * j + 1, 2)); s = s.add(Q(k).mul(x).sub(x.mul(x)).mul(h)); }
      return exV(`Aproxima con n = 4 rectángulos de PUNTO MEDIO el área bajo y = ${k}x − x² en [0, ${k}].`, s.val(), Rq(s), `Δx = ${qs(h)}, puntos medios x = ${qs(h.mul(Q(1, 2)))}, ${qs(h.mul(Q(3, 2)))}, ... Suma = Σ f(xᵢ)Δx = ${qs(s)} (el exacto es ${qs(Q(k ** 3, 6))}).`); }],
    [4, mcFrom([
      ['¿Cuándo conviene rebanar en dy (Caso II)?', ['Cuando las curvas son más fáciles como x = g(y) o en dx harían falta varias integrales', 'Siempre que la región esté sobre el eje x', 'Cuando la región es simétrica respecto al eje y', 'Nunca: dx siempre funciona igual de bien'], 'Elige la dirección en la que la curva "de arriba" (o "de la derecha") no cambia.'],
      ['En A = ∫ (y_S − y_I) dx, ¿qué representa (y_S − y_I)·Δx?', ['El área de un rectángulo típico', 'La pendiente entre las curvas', 'El área total', 'El ancho de la región'], 'Altura por ancho: un rectángulo de la suma de Riemann.'],
      ['Si en dx la curva de abajo cambia en x = c, ¿qué haces?', ['Partir la integral en dos en x = c (o cambiar a dy)', 'Tomar valor absoluto de todo', 'Usar solo la curva de arriba', 'Multiplicar por 2'], 'Cada tramo con su propia curva inferior.'],
      ['Al aumentar n en la suma de Riemann, ¿qué pasa?', ['La suma se acerca al área exacta', 'La suma crece sin límite', 'El error aumenta', 'La suma vale siempre lo mismo'], 'El límite cuando n → ∞ es la integral definida.']
    ])]
  ]);
}

/* ---------- 2 · discos y arandelas ---------- */
function bankDiscos(r) {
  return build(r, [
    [6, (r, i) => { const b = i + 1, V = Q(b * b, 2);
      return exV(`Gira y = √x, 0 ≤ x ≤ ${b}, alrededor del eje x. Volumen:`, V.val() * PI, Rpi(V), `Discos: V = π∫₀^${b} (√x)² dx = π·${b}²/2 = ${qpi(V)}.`); }],
    [6, (r, i) => { const b = i + 1, V = Q(b ** 5, 5);
      return exV(`Gira y = x², 0 ≤ x ≤ ${b}, alrededor del eje x. Volumen:`, V.val() * PI, Rpi(V), `V = π∫₀^${b} x⁴ dx = π·${b}⁵/5 = ${qpi(V)}.`); }],
    [6, (r, i) => { const k = i + 1, V = Q(2 * k ** 5, 15);
      return exV(`Región entre y = ${k === 1 ? '' : k}x y y = x². Gírala alrededor del eje x (arandelas). Volumen:`, V.val() * PI, Rpi(V), `Cortes x = 0 y x = ${k}. R = ${k}x, r = x². V = π∫₀^${k} (${k * k}x² − x⁴) dx = ${qpi(V)}.`); }],
    [6, (r, i) => { const q = [1, 2, 1, 2, 1, 2][i], c = [1, 1, 2, 2, 3, 3][i], k = q * q;
      const R = P(k + c), rr = P(c, 0, 1), V = pInt(pSub(pMul(R, R), pMul(rr, rr)), -q, q);
      return exV(`Región entre y = x² y y = ${k}. Gírala alrededor de y = −${c}. Volumen:`, V.val() * PI, Rpi(V), `R = ${k} + ${c} = ${k + c}, r = x² + ${c}. V = π∫₋${q}^${q} [${(k + c) ** 2} − (x² + ${c})²] dx = ${qpi(V)}.`); }],
    [6, (r, i) => { const R = [3, 2, 4, 1, 5, 3][i], h = [4, 6, 3, 9, 6, 2][i], V = Q(R * R * h, 3);
      return exV(`Gira y = (${R}/${h})x, 0 ≤ x ≤ ${h}, alrededor del eje x (un cono de radio ${R} y altura ${h}). Volumen:`, V.val() * PI, Rpi(V), `π∫₀^${h} (${R}x/${h})² dx = π·${R}²·${h}/3 = ${qpi(V)}. ¡Es ⅓πr²h!`); }],
    [6, mcFrom([
      ['Giras la región entre y = √x y y = x² alrededor del eje x. ¿Qué rebanada obtienes?', ['Arandela: R = √x, r = x²', 'Disco: R = √x', 'Arandela: R = x², r = √x', 'Envolvente: p = x'], 'La región no toca el eje (salvo en los extremos): hay hueco. R es la curva más lejana.'],
      ['Giras alrededor de y = 2 (eje arriba de la región). ¿Cómo se mide el radio de la curva y = f(x)?', ['2 − f(x)', 'f(x) − 2', 'f(x) + 2', 'f(x)'], 'Radio = distancia al eje = (eje) − (curva) si el eje está arriba.'],
      ['Giras alrededor de x = −1 con rebanadas horizontales. ¿Cuál es el radio de la curva x = g(y)?', ['g(y) + 1', 'g(y) − 1', '1 − g(y)', 'g(y)'], 'Distancia de x = g(y) a x = −1: g(y) − (−1).'],
      ['¿Cuándo una rebanada da un DISCO y no una arandela?', ['Cuando la región toca el eje de giro en toda la rebanada', 'Cuando el eje es el eje x', 'Cuando la región es pequeña', 'Siempre que se usa dx'], 'Sin hueco: r = 0.'],
      ['Para discos/arandelas, la rebanada debe ser…', ['Perpendicular al eje de giro', 'Paralela al eje de giro', 'Siempre vertical', 'Siempre horizontal'], 'Perpendicular → disco o arandela. Paralela → envolvente.'],
      ['¿Qué fórmula da el volumen por arandelas?', ['V = π∫ (R² − r²) dx', 'V = π∫ (R − r)² dx', 'V = 2π∫ R·r dx', 'V = π∫ R² dx − r'], '¡Ojo! (R − r)² ≠ R² − r².']
    ])]
  ]);
}

/* ---------- 3 · envolventes ---------- */
function bankEnvolventes(r) {
  return build(r, [
    [8, (r, i) => { const k = i + 1, V = Q(k ** 4, 6);
      return exV(`Gira la región bajo y = ${k === 1 ? '' : k}x − x² (y ≥ 0) alrededor del eje y. Volumen (envolventes):`, V.val() * PI, Rpi(V), `p = x, h = ${k}x − x². V = 2π∫₀^${k} x(${k}x − x²) dx = 2π(${k}⁴/3 − ${k}⁴/4) = ${qpi(V)}.`); }],
    [6, (r, i) => { const b = [1, 2, 3, 1, 2, 3][i], V = Q(b ** 4, 2);
      return i < 3 ? exV(`Gira la región bajo y = x², 0 ≤ x ≤ ${b}, alrededor del eje y. Volumen:`, V.val() * PI, Rpi(V), `V = 2π∫₀^${b} x·x² dx = 2π·${b}⁴/4 = ${qpi(V)}.`)
        : exV(`Para la región bajo y = x², 0 ≤ x ≤ ${b}, girando alrededor del eje y, ¿cuánto vale p·h en x = ${b}?`, b ** 3, String(b ** 3), `p = x = ${b}, h = x² = ${b * b}.`); }],
    [6, (r, i) => { const c = i + 1, V = Q(c ** 4, 2);
      return exV(`Región entre x = y² y x = ${c * c} (con y ≥ 0). Gírala alrededor del eje x usando envolventes. Volumen:`, V.val() * PI, Rpi(V), `Rebanadas horizontales: p = y, h = ${c * c} − y². V = 2π∫₀^${c} y(${c * c} − y²) dy = ${qpi(V)}.`); }],
    [6, (r, i) => { const c = i + 1, V = Q(2 * c, 3).sub(Q(1, 2));
      return exV(`Gira la región bajo y = x², 0 ≤ x ≤ 1, alrededor de la recta x = ${c}. Volumen:`, V.val() * PI, Rpi(V), `p = ${c} − x (distancia a x = ${c}), h = x². V = 2π∫₀¹ (${c} − x)x² dx = 2π(${c}/3 − 1/4) = ${qpi(V)}.`); }],
    [10, mcFrom([
      ['Para envolventes, la rebanada debe ser…', ['Paralela al eje de giro', 'Perpendicular al eje de giro', 'Siempre vertical', 'Siempre horizontal'], 'Paralela: al girar forma un tubo.'],
      ['Al desenrollar una envolvente de radio p, altura h y grosor Δx se obtiene…', ['Una lámina de 2πp × h × Δx', 'Un disco de radio p', 'Un cubo de lado h', 'Un cono'], 'El largo es la circunferencia 2πp.'],
      ['Giras alrededor del eje y la región bajo y = 2x² − x³. ¿Por qué conviene envolventes?', ['Con discos tendrías que despejar x de un cúbico', 'Porque la región toca el eje x', 'Porque es más rápido de dibujar', 'Porque con discos da otro resultado'], 'Ambos métodos dan lo mismo; envolventes evita despejar x.'],
      ['Giras alrededor de x = 3 con rebanadas verticales (región con x < 3). ¿Cuál es p?', ['3 − x', 'x − 3', 'x', 'x + 3'], 'p = distancia de la rebanada al eje.'],
      ['Giras alrededor del eje x con envolventes. ¿Con qué variable integras?', ['y (rebanadas horizontales)', 'x (rebanadas verticales)', 'θ', 'r'], 'Paralela al eje x ⇒ horizontal ⇒ dy.'],
      ['Fórmula de envolventes cilíndricas:', ['V = 2π∫ p·h dx', 'V = π∫ p² dx', 'V = π∫ (p² − h²) dx', 'V = 2∫ p·h dx'], '2πp·h·Δx por rebanada.'],
      ['Si con discos y con envolventes obtienes resultados distintos para el MISMO sólido…', ['Hay un error: los dos métodos deben coincidir', 'Es normal', 'Hay que promediarlos', 'Se toma el mayor'], 'Es el mismo volumen; cambia solo la forma de rebanar.'],
      ['Región entre x = 1/y, x = 0, y = 1, y = 3, eje x. ¿Cuánto vale p·h?', ['1', 'y', '1/y', 'y²'], 'p = y, h = 1/y.'],
      ['En envolventes alrededor del eje y, h(x) es…', ['La altura de la rebanada: f_arriba − f_abajo', 'La distancia al eje', 'El radio mayor', 'Siempre f(x)'], 'h es el largo de la rebanada (paralela al eje).'],
      ['Giras alrededor de y = −2 con rebanadas horizontales. ¿Cuál es p?', ['y + 2', 'y − 2', '2 − y', 'y'], 'Distancia de la altura y a la recta y = −2.']
    ])]
  ]);
}

/* ---------- 4 · secciones transversales ---------- */
function bankSecciones(r) {
  const S3 = Math.sqrt(3);
  return build(r, [
    [6, (r, i) => { const R = i + 1, V = Q(16 * R ** 3, 3);
      return exV(`Base: disco de radio ${R}. Secciones ⟂ al eje x: CUADRADOS. Volumen:`, V.val(), Rq(V), `Lado 2√(${R * R} − x²), A = 4(${R * R} − x²). V = 16r³/3 = ${qs(V)}.`); }],
    [6, (r, i) => { const R = i + 1, v = 4 * S3 * R ** 3 / 3;
      return exV(`Base: disco de radio ${R}. Secciones ⟂ al eje x: TRIÁNGULOS EQUILÁTEROS. Volumen:`, v, `4√3·${R}³/3 ≈ ${fmt(v, 4)}`, `Lado 2w, A = (√3/4)(2w)² = √3(r² − x²). V = √3·4r³/3.`); }],
    [6, (r, i) => { const R = i + 1, V = Q(2 * R ** 3, 3);
      return exV(`Base: disco de radio ${R}. Secciones ⟂ al eje x: SEMICÍRCULOS (diámetro sobre la base). Volumen:`, V.val() * PI, Rpi(V), `Radio del semicírculo w = √(r² − x²), A = πw²/2. V = (π/2)(4r³/3) = ${qpi(V)}.`); }],
    [6, (r, i) => { const L = [3, 6, 2, 4, 5, 3][i], h = [4, 2, 9, 3, 6, 10][i], V = Q(L * L * h, 3);
      return exV(`Pirámide de base cuadrada de lado ${L} y altura ${h}. Volumen (con secciones horizontales):`, V.val(), Rq(V), `s(y) = ${L}(1 − y/${h}), V = ∫₀^${h} s² dy = L²h/3 = ${qs(V)}.`); }],
    [6, (r, i) => { const q = i + 1, V = Q(16 * q ** 5, 15);
      return exV(`La base es la región entre y = ${q * q} − x² y el eje x. Secciones ⟂ al eje x: cuadrados. Volumen:`, V.val(), Rq(V), `Lado = ${q * q} − x², V = ∫₋${q}^${q} (${q * q} − x²)² dx = 16·${q}⁵/15 = ${qs(V)}.`); }],
    [6, mcFrom([
      ['Sección cuadrada sobre una cuerda de largo 2w. Área:', ['4w²', 'w²', '2w²', 'πw²'], 'Lado = 2w ⇒ (2w)².'],
      ['Sección semicircular con diámetro 2w. Área:', ['πw²/2', 'πw²', '2πw', 'π(2w)²/2'], 'Radio w, medio círculo.'],
      ['En V = ∫ A(x) dx, el volumen es…', ['El área bajo la gráfica de A(x)', 'La pendiente de A(x)', 'A(b) − A(a)', 'El máximo de A(x)'], 'Integrar A es sumar rebanadas A·Δx.'],
      ['Base: disco x² + y² ≤ r². La media cuerda a la abscisa x es…', ['√(r² − x²)', 'r − x', 'r² − x²', '√(r + x)'], 'Pitágoras.'],
      ['Triángulo equilátero de lado s. Área:', ['(√3/4)s²', 's²/2', '(√3/2)s', 's²'], 'Base s, altura (√3/2)s.'],
      ['En una pirámide de altura h y base L, el lado a la altura y es…', ['L(1 − y/h)', 'Ly/h', 'L − y', 'L/h'], 'Disminuye linealmente: L en y = 0 y 0 en y = h.']
    ])]
  ]);
}

/* ---------- 5 · longitud de arco ---------- */
function bankArco(r) {
  return build(r, [
    [6, (r, i) => { const m = [3, 4, 1, 2, 12, 5][i], a = 0, b = [4, 3, 5, 2, 1, 2][i], v = (b - a) * Math.sqrt(1 + m * m);
      return exV(`Longitud de la recta y = ${m}x + 1 entre x = 0 y x = ${b} (usa la fórmula de arco).`, v, `${b}√${1 + m * m} ≈ ${fmt(v, 4)}`, `f' = ${m}, L = ∫₀^${b} √(1 + ${m * m}) dx = ${b}√${1 + m * m}. Igual que Pitágoras.`); }],
    [6, (r, i) => { const mm = [2, 3, 4, 5, 6, 7][i], b = mm * mm - 1, V = Q(2 * (mm ** 3 - 1), 3);
      return exV(`Longitud de y = (2/3)x^{3/2} en [0, ${b}].`, V.val(), Rq(V), `f' = √x ⇒ √(1 + x). L = (2/3)[(1 + x)^{3/2}]₀^${b} = (2/3)(${mm}³ − 1) = ${qs(V)}.`); }],
    [6, (r, i) => { const b = i + 1, v = 8 / 27 * ((1 + 9 * b / 4) ** 1.5 - 1);
      return exV(`Longitud de y = x^{3/2} en [0, ${b}]. (Redondea a 3 decimales.)`, v, `(8/27)[(1 + 9·${b}/4)^{3/2} − 1] ≈ ${fmt(v, 4)}`, `f' = (3/2)√x ⇒ √(1 + 9x/4). Sustitución u = 1 + 9x/4.`); }],
    [6, (r, i) => {
      if (i < 3) { const [lab, v, can] = [['π/4', Math.log(Math.SQRT2 + 1), 'ln(√2 + 1)'], ['π/3', Math.log(2 + Math.sqrt(3)), 'ln(2 + √3)'], ['π/6', Math.log(Math.sqrt(3)), 'ln(√3)']][i];
        return exV(`Longitud de y = ln(sec x) en [0, ${lab}].`, v, `${can} ≈ ${fmt(v, 4)}`, `f' = tan x, √(1 + tan²x) = sec x, L = ln|sec x + tan x| evaluado.`); }
      const b = i - 1, v = b * b / 4 - 1 / 4 + Math.log(b) / 2;
      return exV(`Longitud de y = x²/4 − ln(x)/2 en [1, ${b}].`, v, `${qs(Q(b * b - 1, 4))} + ln(${b})/2 ≈ ${fmt(v, 4)}`, `f' = x/2 − 1/(2x); 1 + f'² = (x/2 + 1/(2x))², ¡cuadrado perfecto! L = [x²/4 + ln(x)/2]₁^${b}.`);
    }],
    [6, (r, i) => { const [nm, f, a, b] = [['x²', x => x * x, 0, 2], ['x³', x => x ** 3, 0, 2], ['√x', Math.sqrt, 0, 4], ['x²', x => x * x, -1, 1], ['1/x', x => 1 / x, 1, 3], ['x² /2', x => x * x / 2, 0, 4]][i];
      const m = (a + b) / 2, v = Math.hypot(m - a, f(m) - f(a)) + Math.hypot(b - m, f(b) - f(m));
      return exV(`Aproxima la longitud de y = ${nm} en [${a}, ${b}] con una poligonal de n = 2 segmentos (puntos en x = ${a}, ${m}, ${b}).`, v, fmt(v, 4), `Suma √(Δx² + Δy²) de los dos segmentos. La poligonal SIEMPRE da un poco menos que la curva.`); }],
    [6, mcFrom([
      ['La longitud de arco de y = f(x) en [a, b] es…', ['∫ √(1 + f\'(x)²) dx', '∫ (1 + f\'(x)) dx', '∫ √(1 + f(x)²) dx', '∫ f\'(x) dx'], 'Cada pedacito mide √(Δx² + Δy²).'],
      ['¿De dónde sale √(1 + f\'²)?', ['De Pitágoras: √(Δx² + Δy²) = √(1 + (Δy/Δx)²)·Δx', 'De la regla de la cadena', 'Del teorema del valor medio para integrales', 'Del volumen de un cilindro'], 'Factor común Δx dentro de la raíz.'],
      ['Si x = g(y) en [c, d], la longitud es…', ['∫ √(1 + g\'(y)²) dy', '∫ √(1 + g(y)²) dy', '∫ g\'(y) dy', '∫ √(1 + y²) dy'], 'Misma idea, cambiando el papel de x e y.'],
      ['¿Por qué la poligonal da MENOS que la longitud real?', ['La recta es el camino más corto entre dos puntos', 'Por errores de redondeo', 'Porque Δx es negativo', 'No es cierto, da más'], 'Cada cuerda es más corta que el arco que corta.'],
      ['La integral ∫ √(1 + cos²x) dx…', ['No tiene antiderivada elemental: se calcula numéricamente', 'Vale sen x', 'Vale x + sen x', 'Es 0'], 'Muchas integrales de arco solo se pueden aproximar.'],
      ['Para y = ln(sec x), 1 + f\'² es…', ['sec²x', 'tan²x', '1 + sec²x', 'cos²x'], 'f\' = tan x y 1 + tan²x = sec²x.']
    ])]
  ]);
}

/* ---------- 6 · superficie de revolución ---------- */
function bankSuperficie(r) {
  return build(r, [
    [6, (r, i) => { const k = [1, 2, 3, 1, 2, 3][i], h = [2, 1, 1, 3, 2, 2][i], v = PI * k * h * h * Math.sqrt(1 + k * k);
      return exV(`Área de la superficie al girar y = ${k === 1 ? '' : k}x, 0 ≤ x ≤ ${h}, alrededor del eje x (superficie lateral de un cono).`, v, `${fmt(k * h * h, 0)}π√${1 + k * k} ≈ ${fmt(v, 4)}`, `S = 2π∫₀^${h} ${k}x√(1 + ${k * k}) dx = π·${k}·${h}²√${1 + k * k}. Coincide con πrℓ (r = ${k * h}, ℓ = ${h}√${1 + k * k}).`); }],
    [6, (r, i) => { const R = i + 1, V = Q(4 * R * R);
      return exV(`Área de la esfera de radio ${R} (gira y = √(${R * R} − x²), −${R} ≤ x ≤ ${R}, alrededor del eje x).`, V.val() * PI, Rpi(V), `r√(1 + f'²) = √(r² − x²)·${R}/√(r² − x²) = ${R}. S = 2π·${R}·${2 * R} = ${qpi(V)}.`); }],
    [6, (r, i) => { const R = [2, 3, 4, 5, 3, 4][i], a = [0, 1, 0, 1, -1, 2][i], b = a + [1, 1, 2, 2, 2, 1][i], V = Q(2 * R * (b - a));
      return exV(`Gira y = √(${R * R} − x²) solo entre x = ${a} y x = ${b} alrededor del eje x (una "zona" de esfera). Área:`, V.val() * PI, Rpi(V), `Como en la esfera, el integrando vale ${R}: S = 2π·${R}·(${b} − ${a}) = ${qpi(V)}. ¡Solo depende del ANCHO de la zona! (Arquímedes)`); }],
    [6, (r, i) => { const b = [1, 2, 3, 1, 2, 3][i], v = i < 3 ? PI / 27 * ((1 + 9 * b ** 4) ** 1.5 - 1) : PI / 6 * ((4 * b * b + 1) ** 1.5 - 1);
      return i < 3 ? exV(`Gira y = x³, 0 ≤ x ≤ ${b}, alrededor del eje x. Área:`, v, `π/27·[(1 + 9·${b ** 4})^{3/2} − 1] ≈ ${fmt(v, 4)}`, `S = 2π∫ x³√(1 + 9x⁴) dx, u = 1 + 9x⁴.`)
        : exV(`Gira y = √x, 0 ≤ x ≤ ${b * b}, alrededor del eje x. Área:`, v, `π/6·[(${4 * b * b + 1})^{3/2} − 1] ≈ ${fmt(v, 4)}`, `S = 2π∫ √x·√(1 + 1/(4x)) dx = 2π∫ √(x + 1/4) dx.`); }],
    [6, (r, i) => { const b = [1, 2, 3, 0.5, 1.5, 2.5][i], v = PI / 6 * ((1 + 4 * b * b) ** 1.5 - 1);
      return exV(`Gira y = x², 0 ≤ x ≤ ${b}, alrededor del eje y. Área:`, v, `π/6·[(1 + ${4 * b * b})^{3/2} − 1] ≈ ${fmt(v, 4)}`, `Alrededor del eje y, r = x: S = 2π∫₀^${b} x√(1 + 4x²) dx.`); }],
    [6, mcFrom([
      ['Fórmula del área de superficie al girar y = f(x) alrededor del eje x:', ['S = 2π∫ f(x)√(1 + f\'(x)²) dx', 'S = π∫ f(x)² dx', 'S = 2π∫ f(x) dx', 'S = ∫ √(1 + f\'²) dx'], 'Circunferencia 2πr por el pedacito de arco.'],
      ['Cada banda de la superficie aproximada es…', ['Un tronco de cono', 'Un disco', 'Un cilindro macizo', 'Un cubo'], 'Un segmento girado forma un tronco de cono.'],
      ['Alrededor del eje y, el radio en la fórmula de superficie es…', ['x', 'y', 'f\'(x)', '1'], 'Distancia de la curva al eje y.'],
      ['¿Qué diferencia hay con el volumen?', ['La superficie usa la longitud del arco (√(1 + f\'²)), el volumen no', 'Ninguna', 'La superficie usa R² − r²', 'La superficie no usa π'], 'Medir la piel requiere el arco inclinado, no Δx.'],
      ['Si usas Δx en vez de ΔL en las bandas, obtienes…', ['Un valor demasiado pequeño (ignoras la inclinación)', 'El valor exacto', 'Un valor infinito', 'El volumen'], 'ΔL ≥ Δx siempre.'],
      ['El área de una esfera de radio r es…', ['4πr²', '(4/3)πr³', '2πr', 'πr²'], 'S = 2π∫₋ᵣʳ r dx = 4πr².']
    ])]
  ]);
}

/* ---------- 7 · valor promedio y RMS ---------- */
function bankPromedio(r) {
  return build(r, [
    [6, (r, i) => { const b = i + 1, V = Q(b * b, 3);
      return exV(`Valor promedio de f(x) = x² en [0, ${b}].`, V.val(), Rq(V), `(1/${b})∫₀^${b} x² dx = (1/${b})(${b}³/3) = ${qs(V)}.`); }],
    [6, (r, i) => { const m = [2, 3, -1, 4, 1, 5][i], c = [1, -2, 6, 0, 3, -1][i], a = [0, 1, 0, 2, -2, 1][i], b = a + [4, 2, 6, 2, 4, 3][i], V = Q(m * (a + b) + 2 * c, 2);
      return exV(`Valor promedio de f(x) = ${m}x ${c < 0 ? '− ' + (-c) : '+ ' + c} en [${a}, ${b}].`, V.val(), Rq(V), `Para una recta, el promedio es el valor en el punto medio x = ${qs(Q(a + b, 2))}: ${qs(V)}.`); }],
    [6, (r, i) => { const p = [3, 1, 2, 4, 0, 5][i];
      return i % 2 === 0 ? exV(`f(x) = (x − ${p})² en [${p - 1}, ${p + 2}]. Calcula f_ave.`, 1, '1', `∫ (x − ${p})² dx = [(x − ${p})³/3] = 8/3 + 1/3 = 3; dividido entre 3: f_ave = 1.`)
        : exV(`f(x) = (x − ${p})² en [${p - 1}, ${p + 2}] tiene f_ave = 1. Halla el número c MAYOR con f(c) = f_ave.`, p + 1, String(p + 1), `(c − ${p})² = 1 ⇒ c = ${p - 1} o c = ${p + 1}.`); }],
    [6, (r, i) => { const A = [155, 170, 100, 311, 50, 120][i], v = A / Math.SQRT2;
      return exV(`E(t) = ${A} sen(120πt). Calcula el voltaje RMS.`, v, `${A}/√2 ≈ ${fmt(v, 3)} V`, `El promedio de sen² en un ciclo es 1/2: V_RMS = √(A²/2) = A/√2.`); }],
    [6, (r, i) => { const R = [220, 120, 110, 230, 240, 100][i], v = R * Math.SQRT2;
      return exV(`¿Qué amplitud A necesita E(t) = A sen(120πt) para tener ${R} V RMS?`, v, `${R}√2 ≈ ${fmt(v, 3)} V`, `A/√2 = ${R} ⇒ A = ${R}√2.`); }],
    [6, (r, i) => { const b = [1, 2, 3, 4, 2, 1][i];
      if (i < 4) { const V = Q(b ** 3, 4); return exV(`Valor promedio de f(x) = x³ en [0, ${b}].`, V.val(), Rq(V), `(1/${b})·${b}⁴/4 = ${qs(V)}.`); }
      return exV(`Valor promedio de f(x) = sen x en [0, ${b === 2 ? 'π/2' : 'π'}].`, b === 2 ? 2 / PI : 2 / PI, '2/π ≈ 0.6366', b === 2 ? '(1/(π/2))·∫₀^{π/2} sen x dx = (2/π)·1.' : '(1/π)·∫₀^π sen x dx = 2/π.'); }]
  ]);
}

/* ---------- 8 · trabajo ---------- */
function bankTrabajo(r) {
  return build(r, [
    [8, (r, i) => { const W0 = [2, 3, 1, 4, 6, 2, 5, 8][i], L0 = 30, L1 = [42, 40, 35, 50, 40, 40, 45, 50][i], a = [35, 32, 31, 40, 35, 34, 36, 42][i], b = [40, 38, 34, 45, 40, 38, 44, 48][i];
      const x1 = Q(L1 - L0, 100), k = Q(2 * W0).div(x1.mul(x1)), Wq = k.mul(Q((b - L0) ** 2 - (a - L0) ** 2, 10000)).div(Q(2));
      return exV(`Se necesitan ${W0} J para estirar un resorte de su largo natural de 30 cm a ${L1} cm. ¿Cuánto trabajo cuesta estirarlo de ${a} a ${b} cm? (en J)`, Wq.val(), Rq(Wq), `${W0} = ½k(${qs(x1)})² ⇒ k = ${qs(k)} N/m. W = ½k[(${(b - L0) / 100})² − (${(a - L0) / 100})²] = ${qs(Wq)} J.`); }],
    [6, (r, i) => { const F = [10, 20, 15, 30, 40, 25][i], x = [5, 10, 3, 6, 8, 5][i], x2 = [10, 15, 9, 12, 10, 20][i];
      const k = Q(F * 100, x), Wq = k.mul(Q(x2 * x2, 10000)).div(Q(2));
      return exV(`Una fuerza de ${F} N mantiene un resorte estirado ${x} cm. ¿Cuánto trabajo cuesta estirarlo ${x2} cm desde su largo natural? (en J)`, Wq.val(), Rq(Wq), `k = ${F}/${x / 100} = ${qs(k)} N/m. W = ½k(${x2 / 100})² = ${qs(Wq)} J.`); }],
    [4, (r, i) => { const F = [50, 120, 30, 200][i], d = [4, 2.5, 10, 0.5][i];
      return exV(`Empujas una caja con fuerza constante de ${F} N a lo largo de ${d} m. Trabajo (J):`, F * d, String(F * d), 'Fuerza constante: W = F·d.'); }],
    [6, (r, i) => { const R = [3, 2, 4, 1, 2, 3][i], H = [10, 6, 5, 8, 4, 6][i], s = [0, 1, 0, 2, 3, 1][i], v = 62.5 * PI * R * R * (H * H / 2 + s * H);
      return exV(`Un tanque cilíndrico vertical (radio ${R} pies, alto ${H} pies) está lleno de agua (δ = 62.5 lb/pie³). Trabajo para bombearla ${s ? `hasta ${s} pies por encima de la tapa` : 'por la tapa'} (lb·pie):`, v, `δπ·${R}²·(${H}²/2 + ${s}·${H}) ≈ ${fmt(v, 0)}`, `W = δπR²∫₀^${H} (y + ${s}) dy, y = profundidad.`); }],
    [6, (r, i) => { const L = [20, 50, 10, 30, 40, 100][i], w = [2, 0.5, 3, 1, 1.5, 0.2][i], v = w * L * L / 2;
      return exV(`Una cuerda de ${L} pies y ${w} lb/pie cuelga de lo alto de un edificio. ¿Trabajo para subirla toda? (lb·pie)`, v, fmt(v, 2), `Un pedazo a distancia y del techo pesa ${w}·Δy y sube y: W = ∫₀^${L} ${w}·y dy = ${w}·${L}²/2.`); }],
    [6, mcFrom([
      ['En la ley de Hooke F = kx, x es…', ['El estiramiento desde el largo NATURAL', 'El largo total del resorte', 'El tiempo', 'La masa'], 'Siempre medido desde la posición natural, en metros.'],
      ['En el bombeo de un tanque, ΔW de una capa es…', ['(peso de la capa)·(distancia que sube)', '(fuerza)·(tiempo)', 'δ·(volumen total)', '(área)·(altura del tanque)'], 'Cada capa sube una distancia distinta: por eso se integra.'],
      ['Por qué no basta W = F·d para vaciar un tanque?', ['Cada capa de agua recorre una distancia distinta', 'Porque el agua no pesa', 'Porque el tanque es redondo', 'Sí basta'], 'Distancias distintas ⇒ sumar capas ⇒ integral.'],
      ['En un resorte, el trabajo de a a b es…', ['El área bajo F(x) = kx entre a y b', 'k(b − a)', 'kb − ka', 'F(b)·(b − a)'], 'Fuerza variable ⇒ área bajo la gráfica.'],
      ['Si la salida del tanque está 2 pies sobre la tapa y la capa está a profundidad y, la distancia es…', ['y + 2', 'y − 2', '2', 'y'], 'Primero sube hasta la tapa (y) y luego 2 más.'],
      ['Unidades de trabajo en el sistema inglés:', ['lb·pie', 'N', 'J/s', 'lb/pie³'], 'Fuerza (lb) × distancia (pie).']
    ])]
  ]);
}

/* ---------- 9 · fuerza hidrostática ---------- */
function bankHidro(r) {
  const RG = 9800;
  return build(r, [
    [8, (r, i) => { const w = [2, 3, 1, 4, 2, 5, 3, 1][i], H = [2, 1, 3, 2, 4, 1, 2, 2][i], d = [2, 0, 1, 3, 0, 2, 5, 4][i], v = RG * w * H * (2 * d + H) / 2;
      return exV(`Placa rectangular vertical de ${w} m de ancho y ${H} m de alto, con el borde superior a ${d} m de profundidad (ρ = 1000 kg/m³, g = 9.8). Fuerza (N):`, v, `${fmt(v, 0)} N`, `F = ρg∫_${d}^${d + H} h·${w} dh = 9800·${w}·[h²/2] = ${fmt(v, 0)} N.`); }],
    [6, (r, i) => { const b = [4, 6, 2, 3, 6, 8][i], H = [3, 3, 3, 6, 2, 3][i], v = RG * b * H * H / 6;
      return exV(`Placa triangular con la base de ${b} m EN la superficie y el vértice ${H} m abajo. Fuerza (N):`, v, `${fmt(v, 0)} N`, `L(h) = ${b}(1 − h/${H}). F = ρg∫₀^${H} h·${b}(1 − h/${H}) dh = ρg·${b}·${H}²/6.`); }],
    [6, (r, i) => { const b = [6, 3, 4, 6, 2, 9][i], H = [9, 3, 6, 3, 4, 6][i], d = [3, 1, 2, 0, 1, 2][i], v = RG * b * (d * H / 2 + H * H / 3);
      return exV(`Placa triangular con el vértice ARRIBA a ${d} m de profundidad, alto ${H} m y base ${b} m abajo. Fuerza (N):`, v, `${fmt(v, 0)} N`, `L(h) = ${b}(h − ${d})/${H}. F = ρg·${b}·(${d}·${H}/2 + ${H}²/3).`); }],
    [6, (r, i) => { const h = [2, 5, 10, 0.5, 20, 3.5][i];
      return exV(`Presión del agua a ${h} m de profundidad (ρ = 1000, g = 9.8), en Pa:`, RG * h, `${fmt(RG * h, 0)} Pa`, 'P = ρgh.'); }],
    [4, (r, i) => { const R = i + 1, v = RG * 2 * R ** 3 / 3;
      return exV(`Placa semicircular de radio ${R} m, con el diámetro en la superficie. Fuerza (N):`, v, `(2/3)·${R}³·ρg ≈ ${fmt(v, 0)} N`, `L(h) = 2√(r² − h²). F = ρg∫₀^${R} 2h√(${R * R} − h²) dh = ρg·(2/3)r³.`); }],
    [6, mcFrom([
      ['¿Por qué se rebana la placa en franjas HORIZONTALES?', ['En cada franja horizontal la profundidad (y la presión) es casi constante', 'Porque son más fáciles de dibujar', 'Porque la placa es horizontal', 'No importa la dirección'], 'La presión depende solo de la profundidad.'],
      ['La presión a profundidad h es…', ['ρgh', 'ρg/h', 'ρh', 'gh/ρ'], 'Crece linealmente con la profundidad.'],
      ['En F = ρg∫ h·L(h) dh, L(h) es…', ['El ancho de la placa a la profundidad h', 'La profundidad', 'La presión', 'El alto total'], 'Ancho de la franja horizontal.'],
      ['Si bajas una placa 1 m más, la fuerza…', ['Aumenta', 'Disminuye', 'No cambia', 'Se vuelve cero'], 'Cada franja está más honda.'],
      ['El peso específico δ se relaciona con la densidad así:', ['δ = ρg', 'δ = ρ/g', 'δ = ρ', 'δ = g/ρ'], 'Peso por unidad de volumen.'],
      ['Para el agua en el sistema inglés, δ ≈', ['62.5 lb/pie³', '9800 N/m³', '1000 kg/m³', '32 pie/s²'], 'Es el valor que usa la guía.']
    ])]
  ]);
}

const BANKS = {
  area: bankArea(prRng(9101)), discos: bankDiscos(prRng(9202)), envolventes: bankEnvolventes(prRng(9303)),
  secciones: bankSecciones(prRng(9404)), arco: bankArco(prRng(9505)), superficie: bankSuperficie(prRng(9606)),
  promedio: bankPromedio(prRng(9707)), trabajo: bankTrabajo(prRng(9808)), hidro: bankHidro(prRng(9909))
};
