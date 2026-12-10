#!/usr/bin/env python3
"""Rewrite the Sizes dropdown and footer links on every page from one list.
Run from the repo root after adding a page: python3 scripts/apply_chrome.py
"""
import re
from pathlib import Path

SIZES_MENU = [  # (URL, label) shown under "Sizes" in the main nav
    ("/sizes/", "All transformer sizes"),
    ("/sizes/75-kva-transformer/", "75 kVA Transformer"),
    ("/sizes/500-kva-transformer/", "500 kVA Transformer"),
]
# Self-heal for stale browser caches: the deploy stamps __BUILD__ and writes /version.txt.
# If a cached page is older than the live site, it reloads once to fetch the new copy.
FRESH = ('  <script data-fresh>(function(){var b="__BUILD__";if(b.charAt(0)==="_"||!window.fetch)return;'
         'fetch("/version.txt",{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(v){v=v.trim();'
         'var k="kvaReload"+v;if(v&&v!==b&&!sessionStorage.getItem(k)){sessionStorage.setItem(k,"1");location.reload();}})'
         '.catch(function(){})})();</script>\n')
# Sitewide head tags: placed right after <head> on every page, rewritten on each run.
# Edit this block to change tracking everywhere at once.
HEAD_TAGS = (
    '  <!-- site-head:start -->\n'
    '  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-TBL6HNBX"></script>\n'
    '  <script>\n'
    '    window.dataLayer = window.dataLayer || [];\n'
    '    function gtag(){dataLayer.push(arguments);}\n'
    "    gtag('js', new Date());\n"
    '  </script>\n'
    '  <!-- site-head:end -->\n')
FOOTER = [
    ("/", "Home"), ("/sizes/", "Transformer Sizes"), ("/sizes/75-kva-transformer/", "75 kVA Transformer"),
    ("/sizes/500-kva-transformer/", "500 kVA Transformer"), ("/faq/", "Transformer FAQ"), ("/about.html", "About"), ("/contact.html", "Contact"),
    ("/privacy-policy.html", "Privacy Policy"), ("/terms.html", "Terms &amp; Conditions"), ("/sitemap.html", "Sitemap"),
]

def url_for(p: Path) -> str:
    s = p.as_posix()
    if s == "index.html": return "/"
    if s.endswith("/index.html"): return "/" + s[: -len("index.html")]
    return "/" + s

def pages():
    for p in sorted(Path(".").rglob("*.html")):
        if p.parts[0] in ("reports", "scripts", ".github") or "http-equiv=\"refresh\"" in p.read_text(encoding="utf-8"):
            continue
        yield p

for p in list(pages()) + [Path("scripts/sitemap-page.html")]:
    me = "/sitemap.html" if p.name == "sitemap-page.html" else url_for(p)
    src = p.read_text(encoding="utf-8")
    in_sizes = me.startswith("/sizes/")
    cur = lambda u: ' aria-current="page"' if u == me else ""
    menu = "\n".join(f'          <a href="{u}"{cur(u)}>{l}</a>' for u, l in SIZES_MENU)
    dropdown = (f'      <div class="dropdown">\n        <button class="dropdown-toggle" aria-expanded="false" aria-haspopup="true"'
                f'{" aria-current=\"page\"" if in_sizes else ""}>Sizes</button>\n        <div class="dropdown-menu">\n{menu}\n        </div>\n      </div>')
    out = re.sub(r'      <div class="dropdown">.*?\n        </div>\n      </div>', lambda m: dropdown, src, count=1, flags=re.S)
    # Top-level FAQ link in the main nav, right after the Sizes dropdown
    out = re.sub(r'      <a href="/faq/"[^>]*>FAQ</a>\n', '', out)
    out = out.replace('      <a href="/about.html"', f'      <a href="/faq/"{cur("/faq/")}>FAQ</a>\n      <a href="/about.html"', 1)
    foot = "\n".join(f'      <a href="{u}">{l}</a>' for u, l in FOOTER)
    out = re.sub(r'(<nav class="footer-links" aria-label="Footer">\n).*?(\n    </nav>)', lambda m: m.group(1) + foot + m.group(2), out, count=1, flags=re.S)
    out = re.sub(r'  <script data-fresh>.*?</script>\n', '', out)
    out = out.replace("</head>", FRESH + "</head>", 1)
    out = re.sub(r'  <!-- site-head:start -->.*?<!-- site-head:end -->\n', '', out, flags=re.S)
    out = re.sub(r'(<meta charset="UTF-8">\n)', lambda m: m.group(1) + HEAD_TAGS, out, count=1)
    if out != src:
        p.write_text(out, encoding="utf-8"); print("updated", p)
