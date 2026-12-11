#!/usr/bin/env python3
"""Une css/, js/ y el logo en un solo archivo por página (funcionan sin carpetas):
dist/salvacursos.html (inicio), dist/taller-algebra.html y dist/taller-calculo.html."""
import re, base64, pathlib
root = pathlib.Path(__file__).parent
out = root / 'dist'; out.mkdir(exist_ok=True)
PAGES = [('index.html', 'salvacursos.html'), ('algebra.html', 'taller-algebra.html'), ('calculo.html', 'taller-calculo.html')]
img = lambda p: 'data:image/png;base64,' + base64.b64encode((root / p).read_bytes()).decode()
logo, fav = img('assets/salvavidas.png'), img('assets/favicon.png')
def css(m):
    return '<style>\n' + (root / m.group(1)).read_text(encoding='utf8') + '\n</style>'
def js(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf8') + '\n</script>'
for src, dst in PAGES:
    html = (root / src).read_text(encoding='utf8')
    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)
    html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
    html = html.replace('assets/salvavidas.png', logo).replace('assets/favicon.png', fav)
    for a, b in PAGES:
        html = html.replace(f'href="{a}"', f'href="{b}"').replace(f"'{a}'", f"'{b}'")
    (out / dst).write_text(html, encoding='utf8')
    print('Listo:', out / dst, len(html) // 1024, 'KB')
