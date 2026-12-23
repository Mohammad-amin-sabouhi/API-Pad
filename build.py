#!/usr/bin/env python3 -I
"""Assemble the single-file API Pad UI: inject CSS, body, JS and base64 fonts into head.html.

Usage:  python3 build.py        (from the project root, next to src/ and assets/)
Output: dist/app.html           (copy it to go/assets/ before building the exe)
"""
import base64, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
ASSETS = ROOT / 'assets'
DIST = ROOT / 'dist'
DIST.mkdir(parents=True, exist_ok=True)

head = (SRC / 'head.html').read_text(encoding='utf-8')
style = (SRC / 'style.css').read_text(encoding='utf-8')
body = (SRC / 'body.html').read_text(encoding='utf-8')

js_parts = ['icons.js', 'presets.js', 'app1.js', 'i18n.js', 'app2.js', 'app3.js']
script = '\n'.join((SRC / p).read_text(encoding='utf-8') for p in js_parts)

vazir = base64.b64encode((ASSETS / 'Vazirmatn-Variable.woff2').read_bytes()).decode()
jbm = base64.b64encode((ASSETS / 'JetBrainsMono-Variable.woff2').read_bytes()).decode()

out = (head
       .replace('__STYLE__', style)
       .replace('__BODY__', body)
       .replace('__SCRIPT__', script)
       .replace('__VAZIR_B64__', vazir)
       .replace('__JBM_B64__', jbm))

# sanity: no leftover tokens
for tok in ['__STYLE__', '__BODY__', '__SCRIPT__', '__VAZIR_B64__', '__JBM_B64__']:
    assert tok not in out, f'leftover token {tok}'

target = DIST / 'app.html'
target.write_text(out, encoding='utf-8')
print('built', target, f'{target.stat().st_size/1024:.1f} KB')

# also write the JS bundle for a syntax check with node
(DIST / 'bundle.js').write_text(script, encoding='utf-8')
print('bundle for syntax check:', (DIST / 'bundle.js'))
