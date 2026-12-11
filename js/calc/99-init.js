'use strict';
/* arranque: pestañas, menú y botón de reinicio (se carga al final) */
$$('.tab').forEach(t => t.addEventListener('click', () => { location.hash = t.dataset.tab; }));
addEventListener('hashchange', () => showTab(location.hash.slice(1)));
showTab(location.hash.slice(1));
renderMenu();
$('#theme-btn').addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light'));
$('#theme-btn').textContent = currentTheme() === 'light' ? '☾ Modo oscuro' : '☀ Modo claro';
$('#reset-ask').addEventListener('click', () => { $('#reset-box').hidden = false; });
$('#reset-no').addEventListener('click', () => { $('#reset-box').hidden = true; });
$('#reset-yes').addEventListener('click', () => {
  try { localStorage.removeItem(XP_KEY); localStorage.removeItem(PROG_KEY); } catch (e) {}
  location.hash = ''; location.reload();
});
