#!/usr/bin/env python3
"""Une css/ y js/ en un solo archivo por taller: dist/taller-algebra.html y dist/taller-calculo.html (funcionan sin carpetas)."""
import re, pathlib
root = pathlib.Path(__file__).parent
out = root / 'dist'; out.mkdir(exist_ok=True)
def css(m):
    return '<style>\n' + (root / m.group(1)).read_text(encoding='utf8') + '\n</style>'
def js(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf8') + '\n</script>'
for src, dst in [('index.html', 'taller-algebra.html'), ('calculo.html', 'taller-calculo.html')]:
    html = (root / src).read_text(encoding='utf8')
    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">', css, html)
    html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
    html = html.replace('href="calculo.html"', 'href="taller-calculo.html"').replace('href="index.html"', 'href="taller-algebra.html"')
    (out / dst).write_text(html, encoding='utf8')
    print('Listo:', out / dst, len(html) // 1024, 'KB')
