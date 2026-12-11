'use strict';
/* ======================================================
   TEMA 2 · DISCOS Y ARANDELAS  (guía ej. 2 y 3)
   Figura del ej. 2: cuadrado O(0,0) A(1,0) B(1,1) C(0,1),
   recta y = x y curva y = ∜x.  R1 bajo la recta, R3 entre recta y curva, R2 sobre la curva.
   ====================================================== */
const SQ_VIEW = { x: [-0.35, 2.3], y: [-0.35, 2.3] };
const SQ_CURVES = [
  { f: x => x, a: 0, b: 1, c: 'cyan' },
  { f: x => Math.pow(Math.max(0, x), .25), a: 0, b: 1, c: 'pink' }
];
const SQ_LABELS = [['O', -0.12, -0.12], ['A', 1.08, -0.13], ['B', 1.1, 1.08], ['C', -0.13, 1.08]];
const q4 = x => Math.pow(Math.max(0, x), .25);
const DISC_PRE = [
  { name: '2a · R1 alrededor de OA', v: 'x', a: 0, b: 1, hi: x => x, lo: () => 0, axis: { t: 'h', k: 0 }, view: { x: [-0.35, 1.5], y: [-1.2, 1.3] },
    exact: PI / 3, exactStr: 'π/3', f: `π ${INT(0, 1, '(x)²')}`, note: 'Rebanada vertical ⟂ al eje OA (eje x): discos de radio R = x. Sale un cono.', curves: SQ_CURVES, labels: SQ_LABELS },
  { name: '2b · R1 alrededor de AB', v: 'y', a: 0, b: 1, hi: () => 1, lo: y => y, axis: { t: 'v', k: 1 }, view: { x: [-0.35, 2.3], y: [-0.3, 1.3] },
    exact: PI / 3, exactStr: 'π/3', f: `π ${INT(0, 1, '(1 − y)²', 'dy')}`, note: 'El eje AB es vertical (x = 1): rebanadas horizontales, en dy. Radio = distancia de la recta x = y al eje: R = 1 − y.', curves: SQ_CURVES, labels: SQ_LABELS },
  { name: '2c · R2 alrededor de OA', v: 'x', a: 0, b: 1, hi: () => 1, lo: q4, axis: { t: 'h', k: 0 }, view: { x: [-0.35, 1.5], y: [-1.2, 1.3] },
    exact: PI / 3, exactStr: 'π/3', f: `π ${INT(0, 1, '[1² − (∜x)²]')}`, note: 'R2 no toca el eje: hay hueco. Arandelas con R = 1 (lado BC) y r = ∜x.', curves: SQ_CURVES, labels: SQ_LABELS },
  { name: '2d · R2 alrededor de AB', v: 'y', a: 0, b: 1, hi: y => y ** 4, lo: () => 0, axis: { t: 'v', k: 1 }, view: { x: [-0.35, 2.3], y: [-0.3, 1.3] },
    exact: 13 * PI / 45, exactStr: '13π/45', f: `π ${INT(0, 1, '[1² − (1 − y⁴)²]', 'dy')}`, note: 'Despeja la curva: y = ∜x ⇔ x = y⁴. Lejos del eje está OC (R = 1), cerca la curva (r = 1 − y⁴).', curves: SQ_CURVES, labels: SQ_LABELS },
  { name: '2e · R3 alrededor de BC', v: 'x', a: 0, b: 1, hi: q4, lo: x => x, axis: { t: 'h', k: 1 }, view: { x: [-0.35, 1.5], y: [-0.3, 2.3] },
    exact: 4 * PI / 15, exactStr: '4π/15', f: `π ${INT(0, 1, '[(1 − x)² − (1 − ∜x)²]')}`, note: 'El eje BC es y = 1, ARRIBA de la región: los radios se miden hacia arriba. R = 1 − x (la recta, más lejos), r = 1 − ∜x.', curves: SQ_CURVES, labels: SQ_LABELS },
  { name: '3a · y = tan x, eje x', v: 'x', a: 0, b: PI / 4, hi: Math.tan, lo: () => 0, axis: { t: 'h', k: 0 }, view: { x: [-0.3, 1.2], y: [-1.15, 1.2] },
    exact: (4 * PI - PI * PI) / 4, exactStr: '¼(4π − π²)', f: `π ${INT(0, 'π/4', 'tan²x')} = π ${INT(0, 'π/4', '(sec²x − 1)')}`, note: 'Truco: tan²x = sec²x − 1, y la antiderivada de sec²x es tan x.', curves: [{ f: Math.tan, a: 0, b: 1.1, c: 'pink' }] },
  { name: '3b · y = x²+1, y = 9−x², eje y = −1', v: 'x', a: -2, b: 2, hi: x => 9 - x * x, lo: x => x * x + 1, axis: { t: 'h', k: -1 }, view: { x: [-3, 3], y: [-11.5, 10] }, grid: 2,
    exact: 256 * PI, exactStr: '256π', f: `π ${INT(-2, 2, '[(9 − x² + 1)² − (x² + 1 + 1)²]')}`, note: 'Al eje y = −1 se le SUMA 1 a cada altura: R = (9 − x²) − (−1), r = (x² + 1) − (−1).', curves: [{ f: x => 9 - x * x, a: -3, b: 3, c: 'pink' }, { f: x => x * x + 1, a: -3, b: 3, c: 'cyan' }] }
];
const discLab = revLab('dc', DISC_PRE, { tab: 'discos', mode: 1 });
(() => {
  const L = (k, o = { mode: 1, spin: true }) => () => discLab.load(k, o);
  guide($('#dc-guide'), {
    key: 'g-discos', id: 'e2', title: 'Ejercicio guiado · Guía, ejercicio 2 (la figura del cuadrado)',
    intro: 'Tres preguntas antes de integrar: ① ¿dónde está el eje? ② ¿la rebanada es ⟂ al eje? (discos/arandelas) ③ ¿la región toca el eje? (si no, hay hueco: arandela).',
    steps: [
      { t: '<b>a) R1 alrededor de OA.</b> OA es el eje x. La rebanada vertical (dx) es ⟂ al eje y R1 toca el eje: discos de radio R = x. Calcula π∫₀¹ x² dx.', go: L(0), ask: { ans: PI / 3, canon: 'π/3' }, after: 'π·[x³/3]₀¹ = π/3. ¡Es un cono de radio 1 y altura 1! (⅓·π·1²·1).' },
      { t: '<b>b) R1 alrededor de AB.</b> AB es la recta x = 1 (vertical). Ahora la rebanada ⟂ es HORIZONTAL (dy). Radio: de la recta x = y al eje x = 1, R = 1 − y. Calcula π∫₀¹ (1 − y)² dy.', go: L(1), ask: { ans: PI / 3, canon: 'π/3' }, after: 'Otra vez un cono, ahora acostado: π/3.' },
      { t: '<b>c) R2 alrededor de OA.</b> R2 está entre y = ∜x y y = 1, y NO toca el eje x: arandelas. R = 1, r = ∜x. Calcula π∫₀¹ (1 − √x) dx.', go: L(2), ask: { ans: PI / 3, canon: 'π/3' }, after: 'π[x − (2/3)x^{3/2}]₀¹ = π(1 − 2/3) = π/3. (Observa que (∜x)² = √x.)' },
      { t: '<b>d) R2 alrededor de AB.</b> Eje vertical x = 1 → rebanadas en dy. Despeja la curva: x = y⁴. Distancia al eje: lado OC (x = 0) → R = 1; curva → r = 1 − y⁴. Calcula π∫₀¹ [1 − (1 − y⁴)²] dy.', go: L(3), ask: { ans: 13 * PI / 45, canon: '13π/45' }, after: '1 − (1 − y⁴)² = 2y⁴ − y⁸ → π(2/5 − 1/9) = <b>13π/45</b>.' },
      { t: '<b>e) R3 alrededor de BC.</b> BC es y = 1, arriba de R3. Rebanada vertical, arandelas: R = 1 − x (la recta está más lejos de y = 1), r = 1 − ∜x. Calcula π∫₀¹ [(1 − x)² − (1 − ∜x)²] dx.', go: L(4), ask: { ans: 4 * PI / 15, canon: '4π/15' }, after: '∫(1 − x)² = 1/3, ∫(1 − ∜x)² = 1 − 8/5 + 2/3 = 1/15 → π(1/3 − 1/15) = <b>4π/15</b>.' }
    ]
  });
  guide($('#dc-guide2'), {
    key: 'g-discos', id: 'e3', title: 'Ejercicio guiado · Guía, ejercicio 3',
    steps: [
      { t: '<b>a) y = tan x, y = 0, x = π/4, alrededor del eje x.</b> Discos con R = tan x. V = π∫₀^{π/4} tan²x dx. Usa tan²x = sec²x − 1. ¿Cuánto da?', go: L(5), ask: { ans: (4 * PI - PI * PI) / 4, canon: '¼(4π − π²) ≈ 0.7765' }, after: 'π[tan x − x]₀^{π/4} = π(1 − π/4) = ¼(4π − π²).' },
      { t: '<b>b) Cortes.</b> y = x² + 1 y y = 9 − x² se cortan cuando x² + 1 = 9 − x² ⇒ x² = 4. ¿Cuál es el corte positivo?', go: L(6), ask: { ans: 2, canon: '2', label: 'x =' } },
      { t: '<b>Radios hacia el eje y = −1.</b> En x = 0: R = 9 − (−1) y r = 1 − (−1). ¿Cuánto vale R en x = 0?', ask: { ans: 10, canon: '10', label: 'R(0) =' }, after: 'En general R = 10 − x² y r = x² + 2. Fíjate en el corchete R de la gráfica: empieza en el eje rosado, no en el eje x.' },
      { t: '<b>Integral.</b> V = π∫₋₂² [(10 − x²)² − (x² + 2)²] dx = π∫₋₂² (96 − 24x²) dx. ¿Cuánto vale V?', ask: { ans: 256 * PI, canon: '256π ≈ 804.25' }, after: 'π[96x − 8x³]₋₂² = π(384 − 128) = <b>256π</b>.' }
    ]
  });
})();
