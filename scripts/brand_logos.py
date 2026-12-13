#!/usr/bin/env python3
"""Fill every manufacturer logo slot on the site from the files in assets/img/.
A slot is <span class="blogo" data-logo="SLUG" data-name="Brand">...</span>.
If assets/img/transformer-brands-logo-SLUG.svg (or .webp) exists, the slot gets the logo;
otherwise it stays empty (hidden), or shows a plain text wordmark if the slot has data-wm,
so no page ever requests a missing file.
Run from the repo root after adding a logo:  python3 scripts/brand_logos.py   (--check: report only)
"""
import re, sys, html
from pathlib import Path

IMG = Path("assets/img")
H = 28  # display height in px; width follows the logo's aspect ratio

def logo_for(slug):
    for ext in ("svg", "webp"):
        f = IMG / f"transformer-brands-logo-{slug}.{ext}"
        if f.exists():
            if ext == "svg":
                vb = re.search(r'viewBox="([-\d.\s]+)"', f.read_text())
                w, h = (float(x) for x in vb.group(1).split()[2:4]) if vb else (4, 1)
            else:
                from PIL import Image
                w, h = Image.open(f).size
            return f"/assets/img/{f.name}", max(1, round(H * w / h))
    return None, None

SLOT = re.compile(r'<span class="blogo" data-logo="([a-z0-9-]+)" data-name="([^"]+)"( data-wm)?>(?:<img [^>]*>|<span class="wm">[^<]*</span>)?</span>')

def fill(m):
    slug, name = m.group(1), html.unescape(m.group(2))
    src, w = logo_for(slug)
    wm = bool(m.group(3))
    inner = (f'<img src="{src}" alt="Transformer brands: {html.escape(name)} logo" width="{w}" height="{H}" loading="lazy">'
             if src else (f'<span class="wm">{html.escape(name)}</span>' if wm else ""))
    return f'<span class="blogo" data-logo="{slug}" data-name="{m.group(2)}"{" data-wm" if wm else ""}>{inner}</span>'

check = "--check" in sys.argv
changed = []
for p in sorted(Path(".").rglob("*.html")):
    if p.parts[0] in ("reports", "scripts", ".github"): continue
    s = p.read_text(encoding="utf-8")
    if 'class="blogo"' not in s: continue
    out = SLOT.sub(fill, s)
    if out != s:
        changed.append(str(p))
        if not check: p.write_text(out, encoding="utf-8")
print(("would update: " if check else "updated: ") + (", ".join(changed) or "nothing"))
if check and changed: sys.exit(1)
