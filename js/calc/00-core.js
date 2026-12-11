'use strict';
/* ======================================================
   TALLER DE CÁLCULO INTEGRAL · núcleo
   Utilidades compartidas: DOM, XP, avance, pestañas,
   evaluador de respuestas (acepta π, √, ln, fracciones),
   integración numérica y formato de fórmulas en HTML.
   ====================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIN = '−';
const PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

/* ---------- colores leídos del CSS (para canvas) ---------- */
const COL = {};
function readColors() {
  const cs = getComputedStyle(document.documentElement);
  ['bg', 'panel', 'panel2', 'line', 'fg', 'muted', 'lime', 'cyan', 'pink', 'amber', 'violet', 'water'].forEach(k => { COL[k] = cs.getPropertyValue('--' + k).trim() || '#888'; });
}
readColors();
function rgba(hex, a) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
function hexRgb(hex) { const n = parseInt(hex.replace('#', ''), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
/* RGB.cyan, RGB.amber…: se leen al dibujar, así siguen al tema activo */
const RGB = new Proxy({}, { get: (_, k) => hexRgb(COL[k] || '#888888') });

/* ---------- tema claro / oscuro ---------- */
const THEME_KEY = 'taller-tema';
function currentTheme() { return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'; }
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  readColors();
  const b = $('#theme-btn'); if (b) { b.textContent = t === 'light' ? '☾ Modo oscuro' : '☀ Modo claro'; b.setAttribute('aria-pressed', String(t === 'light')); }
  const id = location.hash.slice(1) || 'inicio';
  (ON_SHOW[id] || []).forEach(f => f());   /* redibuja los lienzos visibles con la nueva paleta */
}

/* ---------- números racionales exactos (para respuestas exactas) ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
class Rat {
  constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); this.n = n / g; this.d = d / g; }
  add(o) { return new Rat(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return this.add(o.neg()); }
  mul(o) { return new Rat(this.n * o.n, this.d * o.d); }
  div(o) { return new Rat(this.n * o.d, this.d * o.n); }
  neg() { return new Rat(-this.n, this.d); }
  val() { return this.n / this.d; }
}
const Q = (n, d = 1) => new Rat(n, d);
const qs = q => (q.n < 0 ? MIN : '') + (q.d === 1 ? Math.abs(q.n) : Math.abs(q.n) + '/' + q.d);
/* k·π con k racional: "13π/45" */
const qpi = q => { if (q.n === 0) return '0'; const s = q.n < 0 ? MIN : '', a = Math.abs(q.n); return s + (a === 1 ? '' : a) + 'π' + (q.d === 1 ? '' : '/' + q.d); };

/* ---------- polinomios con coeficientes racionales: [c0, c1, c2, ...] ---------- */
const P = (...c) => c.map(v => v instanceof Rat ? v : Q(v));
const pAdd = (a, b) => { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || Q(0)).add(b[i] || Q(0))); return r; };
const pNeg = a => a.map(c => c.neg());
const pSub = (a, b) => pAdd(a, pNeg(b));
const pMul = (a, b) => { const r = Array.from({ length: a.length + b.length - 1 }, () => Q(0)); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(x.mul(y)); })); return r; };
const pScale = (a, k) => a.map(c => c.mul(k instanceof Rat ? k : Q(k)));
const pEval = (a, x) => a.reduce((s, c, i) => s + c.val() * x ** i, 0);
function pAt(a, x) { /* x racional */ let s = Q(0), p = Q(1); a.forEach(c => { s = s.add(c.mul(p)); p = p.mul(x); }); return s; }
function pInt(a, lo, hi) { /* ∫ exacto entre racionales */
  const A = [Q(0), ...a.map((c, i) => c.div(Q(i + 1)))];
  const L = lo instanceof Rat ? lo : Q(lo), H = hi instanceof Rat ? hi : Q(hi);
  return pAt(A, H).sub(pAt(A, L));
}
/* texto bonito de un polinomio en la variable v */
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = n => String(n).split('').map(d => SUP[d]).join('');
function pStr(a, v = 'x') {
  let out = '';
  for (let i = a.length - 1; i >= 0; i--) {
    const c = a[i]; if (!c || c.n === 0) continue;
    const neg = c.n < 0, ab = new Rat(Math.abs(c.n), c.d);
    const coef = (ab.n === 1 && ab.d === 1 && i > 0) ? '' : (ab.d === 1 ? String(ab.n) : (i > 0 ? `(${ab.n}/${ab.d})` : `${ab.n}/${ab.d}`));
    const term = coef + (i > 0 ? v + (i > 1 ? sup(i) : '') : '');
    out += out ? (neg ? ' − ' : ' + ') + term : (neg ? MIN : '') + term;
  }
  return out || '0';
}

/* ---------- integración numérica (Simpson) ---------- */
function simpson(f, a, b, n = 400) {
  if (n % 2) n++;
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}
const deriv = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

/* ---------- formato numérico ---------- */
function fmt(v, d = 3) {
  if (!isFinite(v)) return '—';
  const a = Math.abs(v);
  let s;
  if (a !== 0 && (a >= 1e7 || a < 1e-3)) s = v.toExponential(2).replace('e+', '×10^').replace('e-', '×10^-');
  else if (a >= 1000) s = String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');   /* 117 600 (espacio fino: nunca punto) */
  else s = (+v.toFixed(d)).toString();
  return s.replace('-', MIN);
}

/* ---------- evaluador de respuestas ----------
   Acepta: 32/3, 10.67, 4π, 4pi, 13π/45, (4π−π²)/4, 155/√2, ln(√2+1),
   sqrt(2), 3.07e4, 117,600 (miles), 2·3, 2^3, x² ...  Sin eval(). */
function evalExpr(src) {
  if (src == null) return NaN;
  let s = String(src).trim().toLowerCase();
  if (!s) return NaN;
  s = s.replace(/[\s\u202f]+/g, '').replace(/[\[{]/g, '(').replace(/[\]}]/g, ')');
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  s = s.replace(/,/g, '.').replace(/[−–—]/g, '-').replace(/[×·*]/g, '*').replace(/÷/g, '/')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt').replace(/pi|π/g, 'π')
    .replace(/x10\^/g, 'e');
  let i = 0;
  const peek = () => s[i];
  const FN = { sqrt: Math.sqrt, raiz: Math.sqrt, ln: Math.log, log: Math.log10, sin: Math.sin, sen: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), exp: Math.exp };
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const w = term(); v = op === '+' ? v + w : v - w; } return v; }
  function term() {
    let v = factor();
    for (;;) {
      const c = peek();
      if (c === '*' || c === '/') { i++; const w = factor(); v = c === '*' ? v * w : v / w; }
      else if (c && (c === '(' || c === 'π' || /[a-z]/.test(c) || /[\d.]/.test(c))) { v *= factor(); } /* multiplicación implícita */
      else return v;
    }
  }
  function factor() { if (peek() === '-') { i++; return -factor(); } if (peek() === '+') { i++; return factor(); } return power(); }
  function power() { const b = atom(); if (peek() === '^') { i++; const e = factor(); return b ** e; } return b; }
  function atom() {
    const c = peek();
    if (c === '(') { i++; const v = expr(); if (peek() === ')') i++; else throw 0; return v; }
    if (c === 'π') { i++; return PI; }
    if (/[\d.]/.test(c)) {
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e-?\d+)?/); if (!m) throw 0;
      i += m[0].length; return parseFloat(m[0]);
    }
    const m = s.slice(i).match(/^[a-z]+/);
    if (m) {
      const name = m[0]; if (name === 'e' ) { i++; return Math.E; }
      const f = FN[name]; if (!f) throw 0; i += name.length;
      if (peek() === '(') return f(atom());
      return f(power());
    }
    throw 0;
  }
  try { const v = expr(); if (i < s.length) return NaN; return v; } catch (e) { return NaN; }
}
/* ¿coincide la respuesta? tolerancia relativa (0.5 % por defecto: acepta respuestas redondeadas) */
function near(v, ans, tol = 0.005) {
  if (!isFinite(v)) return false;
  return Math.abs(v - ans) <= tol * Math.max(1e-9, Math.abs(ans)) + 1e-9;
}

/* ---------- fórmulas en HTML ---------- */
const INT = (a, b, body, d = 'dx') => `<span class="int"><span class="lim"><i>${b}</i><b>∫</b><i>${a}</i></span><span class="ib">${body}</span>${d ? ` <span class="dd">${d}</span>` : ''}</span>`;
const FR = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
const SQ = x => `<span class="sq">√<span>${x}</span></span>`;

/* ---------- XP y avance ---------- */
const XP_KEY = 'taller-calculo-xp', PROG_KEY = 'taller-calculo-prog';
let xp = 0;
try { xp = +localStorage.getItem(XP_KEY) || 0; } catch (e) {}
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800); }
function renderXP() {
  $('#lvl').textContent = 'Nivel ' + (Math.floor(xp / 50) + 1);
  $('#xpn').textContent = xp + ' XP';
  $('#xpbar').style.width = ((xp % 50) / 50 * 100) + '%';
}
function addXP(n) { xp += n; try { localStorage.setItem(XP_KEY, xp); } catch (e) {} renderXP(); toast('+' + n + ' XP'); }
renderXP();
let stored = {};
try { stored = JSON.parse(localStorage.getItem(PROG_KEY) || '{}') || {}; } catch (e) {}
const PROG = {};
function saveProg() {
  try { localStorage.setItem(PROG_KEY, JSON.stringify(Object.fromEntries(Object.entries(PROG).map(([k, v]) => [k, [...v]])))); } catch (e) {}
  renderMenu();
}
function regSet(k) {
  const st = new Set(Array.isArray(stored[k]) ? stored[k] : []), add = st.add.bind(st);
  st.add = v => { add(v); saveProg(); return st; };
  PROG[k] = st; return st;
}
const psz = k => PROG[k] ? PROG[k].size : 0;

/* ---------- menú y pestañas ---------- */
const MENU = [
  { tab: 'area', n: 1, t: 'Área entre curvas', s: 'Rebanar, sumar, llegar al límite', tot: 0, get: () => psz('g-area') },
  { tab: 'discos', n: 2, t: 'Discos y arandelas', s: 'Girar la región: el sólido de revolución', tot: 0, get: () => psz('g-discos') },
  { tab: 'envolventes', n: 3, t: 'Envolventes cilíndricas', s: 'Capas de cebolla que se desenrollan', tot: 0, get: () => psz('g-envolventes') },
  { tab: 'secciones', n: 4, t: 'Secciones transversales', s: 'Rebanadas de forma conocida', tot: 0, get: () => psz('g-secciones') },
  { tab: 'arco', n: 5, t: 'Longitud de arco', s: 'Medir una curva con reglas rectas', tot: 0, get: () => psz('g-arco') },
  { tab: 'superficie', n: 6, t: 'Superficie de revolución', s: 'La piel del sólido, banda por banda', tot: 0, get: () => psz('g-superficie') },
  { tab: 'promedio', n: 7, t: 'Valor promedio y RMS', s: 'Nivelar el agua · el voltímetro', tot: 0, get: () => psz('g-promedio') },
  { tab: 'trabajo', n: 8, t: 'Trabajo', s: 'Resortes y tanques que se vacían', tot: 0, get: () => psz('g-trabajo') },
  { tab: 'hidro', n: 9, t: 'Fuerza hidrostática', s: 'Más hondo, más empuje', tot: 0, get: () => psz('g-hidro') }
];
function renderMenu() {
  const grid = $('#menu-grid'); if (!grid) return;
  let c = 0, t = 0;
  grid.innerHTML = MENU.map(m => {
    const g = Math.min(m.get(), m.tot); c += g; t += m.tot;
    return `<button class="mcard${m.tot && g >= m.tot ? ' full' : ''}" data-go="${m.tab}"><span class="num">${m.n}</span><span class="tt">${m.t}</span><span class="st">${m.s}</span><span class="bar"><i style="width:${m.tot ? g / m.tot * 100 : 0}%"></i></span><span class="cnt">${g} de ${m.tot} actividades</span></button>`;
  }).join('');
  $$('#menu-grid .mcard').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.go; window.scrollTo(0, 0); }));
  const pct = t ? Math.round(c / t * 100) : 0;
  $('#menu-pct').textContent = pct + '%'; $('#menu-bar').style.width = pct + '%';
}
const TABS = ['inicio', ...MENU.map(m => m.tab)];
const ON_SHOW = {};   /* cada lección registra aquí su función de dibujo al mostrarse */
function showTab(id) {
  if (!TABS.includes(id)) id = 'inicio';
  if (id === 'inicio') renderMenu();
  $$('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
  $$('.mission').forEach(m => { m.hidden = m.dataset.tab !== id; });
  if (ON_SHOW[id]) requestAnimationFrame(() => ON_SHOW[id].forEach(f => f()));
}

/* ---------- animación genérica: anim(ms, t => ...) devuelve una promesa ---------- */
function anim(ms, step) {
  return new Promise(res => {
    if (REDUCED) { step(1); res(); return; }
    const t0 = performance.now();
    const fr = now => { const t = Math.min(1, (now - t0) / ms); step(t); if (t < 1) requestAnimationFrame(fr); else res(); };
    requestAnimationFrame(fr);
  });
}

/* ---------- controles: deslizador con etiqueta ---------- */
function slider(el, { min, max, step = 1, value, fmt: f = v => v, onInput }) {
  el.innerHTML = `<input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output></output>`;
  const inp = $('input', el), out = $('output', el);
  const upd = () => { out.textContent = f(+inp.value); onInput && onInput(+inp.value); };
  inp.addEventListener('input', upd); out.textContent = f(+inp.value);
  return { get v() { return +inp.value; }, set(v, fire = true) { inp.value = v; out.textContent = f(+inp.value); if (fire) onInput && onInput(+inp.value); }, inp,
    setRange(a, b, s) { inp.min = a; inp.max = b; if (s) inp.step = s; } };
}
/* grupo de botones tipo "chip" (uno activo) */
function chips(el, items, onPick, start = 0) {
  el.innerHTML = items.map((it, k) => `<button class="chip" type="button" data-k="${k}" aria-pressed="${k === start}">${it}</button>`).join('');
  const set = k => { $$('.chip', el).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); };
  el.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; set(+b.dataset.k); onPick(+b.dataset.k); });
  return { set };
}
