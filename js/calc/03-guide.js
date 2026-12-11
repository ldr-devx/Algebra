'use strict';
/* ======================================================
   EJERCICIO GUIADO (los problemas de la guía, paso a paso)
   guide(el, {key, id, title, intro, steps:[...]})
   paso = { t: html,                    enunciado del paso
            go: () => {},               opcional: botón "Verlo en la gráfica"
            ask: {ans, canon, label, ph, tol},   opcional: respuesta numérica
            after: html }               se muestra al completar el paso
   El avance se guarda en regSet(key) como "id-k".
   ====================================================== */
function guide(el, g) {
  const solved = PROG[g.key] || regSet(g.key);
  const asks = g.steps.filter(s => s.ask).length;
  const m = MENU.find(x => 'g-' + x.tab === g.key); if (m) m.tot += asks;
  el.classList.add('guide');
  el.innerHTML = `<h3>${g.title}</h3>${g.intro ? `<p class="gintro">${g.intro}</p>` : ''}<ol class="gsteps"></ol>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm g-restart" type="button">Ocultar pasos y empezar de nuevo</button></div>`;
  const ol = $('.gsteps', el);
  const open = new Set();
  ol.innerHTML = g.steps.map((s, k) => `
    <li class="gstep" data-k="${k}" hidden>
      <div class="gt">${s.t}</div>
      ${s.go ? `<button class="btn sm g-go" type="button">${s.goLabel || 'Verlo en la gráfica'}</button>` : ''}
      ${s.ask ? `<div class="row g-ask"><label class="pr-f">${s.ask.label ? `<span>${s.ask.label}</span>` : ''}<input type="text" autocomplete="off" spellcheck="false" placeholder="${s.ask.ph || 'p. ej. 32/3, 4π, 1.04e5'}"></label>
        <button class="btn primary sm g-check" type="button">Comprobar</button><button class="btn ghost sm g-show" type="button">Ver respuesta</button></div>
        <p class="msg g-msg" aria-live="polite"></p>` : `<div class="row"><button class="btn sm g-next" type="button">Entendido, siguiente paso</button></div>`}
      ${s.after ? `<div class="g-after" hidden>${s.after}</div>` : ''}
    </li>`).join('');
  const li = k => $(`.gstep[data-k="${k}"]`, ol);
  function done(k) {
    open.add(k);
    const L = li(k); L.classList.add('done');
    const af = $('.g-after', L); if (af) af.hidden = false;
    const nx = $('.g-next', L); if (nx) nx.hidden = true;
    if (k + 1 < g.steps.length) { li(k + 1).hidden = false; }
  }
  g.steps.forEach((s, k) => {
    const L = li(k);
    if (s.go) $('.g-go', L).addEventListener('click', () => { s.go(); L.closest('.mission').querySelector('.viz-anchor')?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); });
    if (s.ask) {
      const inp = $('input', L), msg = $('.g-msg', L);
      const check = () => {
        const v = evalExpr(inp.value);
        if (!inp.value.trim()) { msg.textContent = 'Escribe una respuesta primero.'; msg.className = 'msg g-msg bad'; return; }
        if (isNaN(v)) { msg.textContent = 'No entiendo esa expresión. Prueba con números, π, √, ln, fracciones: 32/3, 4π, ln(√2+1).'; msg.className = 'msg g-msg bad'; return; }
        if (near(v, s.ask.ans, s.ask.tol)) {
          const first = !solved.has(g.id + '-' + k);
          solved.add(g.id + '-' + k);
          msg.textContent = '¡Correcto! ' + (Math.abs(v - s.ask.ans) > 1e-6 * Math.abs(s.ask.ans) ? 'Valor exacto: ' + s.ask.canon + '.' : '') + (first ? ' +3 XP' : '');
          msg.className = 'msg g-msg ok'; if (first) addXP(3); done(k);
        } else { msg.textContent = s.ask.hint || 'Todavía no. Revisa el paso anterior y la gráfica.'; msg.className = 'msg g-msg bad'; }
      };
      $('.g-check', L).addEventListener('click', check);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      $('.g-show', L).addEventListener('click', () => { msg.textContent = 'Respuesta: ' + s.ask.canon; msg.className = 'msg g-msg info'; done(k); });
      if (solved.has(g.id + '-' + k)) { inp.value = s.ask.canon; msg.textContent = 'Ya lo resolviste.'; msg.className = 'msg g-msg ok'; }
    } else $('.g-next', L).addEventListener('click', () => done(k));
  });
  /* mostrar hasta el primer paso pendiente */
  li(0).hidden = false;
  for (let k = 0; k < g.steps.length; k++) {
    const s = g.steps[k];
    if (s.ask && solved.has(g.id + '-' + k)) done(k); else break;
  }
  $('.g-restart', el).addEventListener('click', () => {
    $$('.gstep', ol).forEach((L, k) => { L.hidden = k > 0; L.classList.remove('done'); const af = $('.g-after', L); if (af) af.hidden = true; const nx = $('.g-next', L); if (nx) nx.hidden = false; const m = $('.g-msg', L); if (m) { m.textContent = ''; } const i = $('input', L); if (i) i.value = ''; });
  });
}
