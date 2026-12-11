'use strict';
/* ======================================================
   TEMA 3 · ENVOLVENTES CILÍNDRICAS (guía ej. 4)
   La rebanada es PARALELA al eje: al girar forma un cilindro hueco
   que se puede desenrollar en una lámina de 2πp × h × Δ.
   ====================================================== */
const SHELL_PRE = [
  { name: '4a · xy = 1, y = 1 a 3, eje x', v: 'y', a: 1, b: 3, hi: y => 1 / y, lo: () => 0, axis: { t: 'h', k: 0 }, view: { x: [-0.4, 1.6], y: [-3.4, 3.5] },
    exact: 4 * PI, exactStr: '4π', f: `2π ${INT(1, 3, 'y · (1/y)', 'dy')}`, note: 'Rebanada horizontal (dy) ∥ al eje x. Radio p = y, altura h = x = 1/y. ¡El producto p·h vale 1 siempre!',
    curves: [{ f: y => 1 / y, a: 0.75, b: 3.4, y: true, c: 'pink' }] },
  { name: '4b · x = 1 + (y−2)², x = 2, eje x', v: 'y', a: 1, b: 3, hi: () => 2, lo: y => 1 + (y - 2) ** 2, axis: { t: 'h', k: 0 }, view: { x: [-0.3, 2.6], y: [-3.4, 3.5] },
    exact: 16 * PI / 3, exactStr: '16π/3', f: `2π ${INT(1, 3, 'y · [2 − 1 − (y − 2)²]', 'dy')}`, note: 'La parábola se abre a la derecha con vértice en (1, 2). p = y, h = 2 − x(y).',
    curves: [{ f: y => 1 + (y - 2) ** 2, a: 0.6, b: 3.4, y: true, c: 'pink' }] },
  { name: 'y = 2x² − x³, eje y (clásico)', v: 'x', a: 0, b: 2, hi: x => 2 * x * x - x ** 3, lo: () => 0, axis: { t: 'v', k: 0 }, view: { x: [-2.4, 2.4], y: [-0.4, 1.6] },
    exact: 16 * PI / 5, exactStr: '16π/5', f: `2π ${INT(0, 2, 'x · (2x² − x³)')}`, note: '¿Por qué envolventes? Con discos tendrías que despejar x de un CÚBICO. Con envolventes: p = x, h = 2x² − x³. Fácil.',
    curves: [{ f: x => 2 * x * x - x ** 3, a: -0.2, b: 2.1, c: 'pink' }] },
  { name: 'Guía 2b, ahora con envolventes', v: 'x', a: 0, b: 1, hi: x => x, lo: () => 0, axis: { t: 'v', k: 1 }, view: { x: [-0.35, 2.3], y: [-0.3, 1.3] },
    exact: PI / 3, exactStr: 'π/3', f: `2π ${INT(0, 1, '(1 − x) · x')}`, note: 'El MISMO sólido del ejercicio 2b, con rebanadas verticales ∥ al eje x = 1: p = 1 − x, h = x. Mismo resultado: π/3.',
    curves: SQ_CURVES, labels: SQ_LABELS }
];
const shellLab = revLab('sh', SHELL_PRE, { tab: 'envolventes', mode: 1 });
(() => {
  const L = (k, o = { mode: 1, spin: true }) => () => shellLab.load(k, o);
  guide($('#sh-guide'), {
    key: 'g-envolventes', id: 'e4', title: 'Ejercicio guiado · Guía, ejercicio 4',
    intro: 'Envolventes: la rebanada es PARALELA al eje. Cada una forma un tubo; desenrollado es una lámina de largo 2πp, alto h y grosor Δ: ΔV = 2π·p·h·Δ.',
    steps: [
      { t: '<b>a) xy = 1, x = 0, y = 1, y = 3, alrededor del eje x.</b> El eje es horizontal y queremos envolventes ⇒ rebanadas horizontales, en dy. Mira una envolvente y pulsa "Desenrollar".', go: () => { L(0)(); setTimeout(() => $('#sh-unplay').click(), 2700); }, goLabel: 'Ver y desenrollar' },
      { t: 'Radio p = distancia de la rebanada al eje x = y. Altura h = largo de la rebanada = x = 1/y. ¿Cuánto vale p·h?', ask: { ans: 1, canon: '1', label: 'p·h =' } },
      { t: 'V = 2π∫₁³ y·(1/y) dy = 2π∫₁³ 1 dy. ¿Cuánto vale?', ask: { ans: 4 * PI, canon: '4π ≈ 12.566' }, after: '2π·(3 − 1) = <b>4π</b>. Coincide con la clave.' },
      { t: '<b>b) x = 1 + (y − 2)², x = 2, alrededor del eje x.</b> Cortes: 1 + (y − 2)² = 2 ⇒ (y − 2)² = 1 ⇒ y = 1 o y = 3. Altura de la rebanada en y = 2:', go: L(1), ask: { ans: 1, canon: '1', label: 'h(2) =' }, after: 'h(y) = 2 − [1 + (y − 2)²] = 1 − (y − 2)². En y = 2 la rebanada es la más larga.' },
      { t: 'V = 2π∫₁³ y[1 − (y − 2)²] dy. Sugerencia: u = y − 2. ¿Cuánto vale V?', ask: { ans: 16 * PI / 3, canon: '16π/3 ≈ 16.755' }, after: 'Con u = y − 2: 2π∫₋₁¹ (u + 2)(1 − u²) du = 2π·(8/3) = <b>16π/3</b> (la parte impar se cancela).' }
    ]
  });
})();
