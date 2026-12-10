#!/usr/bin/env python3
"""One-time helper: make internal links root-absolute so pages work from any folder depth."""
import re, sys
from pathlib import Path
MOVED = {"500-kva-transformer.html": "/sizes/500-kva-transformer/"}
def fix(s):
    s = re.sub(r'(href|src|action)="(assets/[^"]*)"', r'\1="/\2"', s)
    s = re.sub(r'(href|action)="index\.html(#[^"]*)?"', lambda m: f'{m.group(1)}="/{m.group(2) or ""}"', s)
    for old, new in MOVED.items():
        s = re.sub(rf'href="/?{re.escape(old)}(#[^"]*)?"', lambda m: f'href="{new}{m.group(1) or ""}"', s)
        s = s.replace(f"https://kva-transformer-quotes.com/{old}", "https://kva-transformer-quotes.com" + new)
    s = re.sub(r'(href|action)="([a-z0-9-]+\.(?:html|php|xml|txt))([?#][^"]*)?"', lambda m: f'{m.group(1)}="/{m.group(2)}{m.group(3) or ""}"', s)
    return s
for f in sys.argv[1:]:
    p = Path(f); a = p.read_text(encoding="utf-8"); b = fix(a)
    if a != b: p.write_text(b, encoding="utf-8"); print("updated", f)
