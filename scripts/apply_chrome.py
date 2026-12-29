#!/usr/bin/env python3
"""One header and one footer for every page.
Rebuilds the whole site header (logo, menu, Sizes dropdown, Get a Quote) and footer on every page from
the lists below, adds them to any page that is missing them, and keeps the shared head tags in place.
Run from the repo root after adding or editing a page:  python3 scripts/apply_chrome.py
The deploy runs it too, so nothing reaches the server with a different header or footer.
--check only reports pages that would change.
"""
import re, sys
from pathlib import Path

SIZES_MENU = [  # (URL, label) shown under "Sizes" in the main nav
    ("/sizes/", "All transformer sizes"),
    ("/sizes/75-kva-transformer/", "75 kVA Transformer"),
    ("/sizes/500-kva-transformer/", "500 kVA Transformer"),
    ("/sizes/2000-kva-transformer/", "2000 kVA Transformer"),
    ("/sizes/2500-kva-transformer/", "2500 kVA Transformer"),
    ("/sizes/3000-kva-transformer/", "3000 kVA Transformer"),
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
    ("/sizes/500-kva-transformer/", "500 kVA Transformer"), ("/sizes/2000-kva-transformer/", "2000 kVA Transformer"), ("/sizes/2500-kva-transformer/", "2500 kVA Transformer"), ("/sizes/3000-kva-transformer/", "3000 kVA Transformer"), ("/used-transformers/", "Used Transformers"), ("/types/", "Transformer Types"), ("/brands/", "Transformer Brands"), ("/voltages/", "Voltage Configurations"), ("/how-to-buy-a-transformer/", "How to Buy a Transformer"), ("/transformer-calculator/", "Transformer Calculator"), ("/faq/", "Transformer FAQ"), ("/learn/", "Learn"), ("/about.html", "About"), ("/contact.html", "Contact"),
    ("/privacy-policy.html", "Privacy Policy"), ("/affiliate-disclosure.html", "Affiliate Disclosure"), ("/terms.html", "Terms &amp; Conditions"), ("/sitemap.html", "Sitemap"),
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

# Sub-pages listed under each size guide in the Sizes menu, found automatically when the folder exists.
SIZE_CHILDREN = [("price/", "Price"), ("brands/", "Brands"), ("types/", "Types"), ("faq/", "FAQ")]
def size_children(u):
    if u == "/sizes/": return []
    return [(u + c, l) for c, l in SIZE_CHILDREN if Path(u.strip("/"), c, "index.html").exists()]

MAIN_NAV = [("/", "Home"), ("SIZES", None), ("/transformer-calculator/", "Calculator"), ("/faq/", "FAQ"), ("/learn/", "Learn"), ("/about.html", "About"), ("/contact.html", "Contact")]

def quote_target(src, me):
    """The header's Get a Quote button jumps to the page's own quote form when it has one."""
    if me == "/contact.html": return "#form"
    for anchor in ("quote", "quote-cta"):
        if f'id="{anchor}"' in src: return "#" + anchor
    return "/contact.html#form"

def header_html(me, src):
    cur = lambda u: ' aria-current="page"' if u == me else ""
    links = []
    for u, label in MAIN_NAV:
        if u == "SIZES":
            items = []
            for su, sl in SIZES_MENU:
                items.append(f'          <a href="{su}"{cur(su)}>{sl}</a>')
                for cu, cl in size_children(su):
                    items.append(f'          <a class="sub" href="{cu}"{cur(cu)}>{sl.replace(" Transformer", "")} {cl}</a>')
            menu = "\n".join(items)
            in_sizes = ' aria-current="page"' if me.startswith("/sizes/") else ""
            links.append(f'      <div class="dropdown">\n        <button class="dropdown-toggle" aria-expanded="false" aria-haspopup="true"{in_sizes}>Sizes</button>\n'
                         f'        <div class="dropdown-menu">\n{menu}\n        </div>\n      </div>')
        else:
            links.append(f'      <a href="{u}"{cur(u)}>{label}</a>')
    links.append(f'      <a class="btn btn-small" href="{quote_target(src, me)}">Get a Quote</a>')
    return ('<header class="site-header">\n  <div class="container header-inner">\n'
            '    <a class="logo" href="/">\n      <img src="/assets/logo-mark.png" width="50" height="56" alt="">\n'
            '      <span class="logo-text"><strong>KVA</strong><span>Transformer Quotes</span></span>\n    </a>\n'
            '    <nav class="nav" aria-label="Main">\n' + "\n".join(links) + '\n    </nav>\n  </div>\n</header>')

def footer_html():
    foot = "\n".join(f'      <a href="{u}">{l}</a>' for u, l in FOOTER)
    return ('<footer class="site-footer">\n  <div class="container footer-grid">\n'
            '    <p>&copy; <span id="year"></span> kVA Transformer Quotes &middot; Independent affiliate of transformer manufacturers and distributors. We may earn referral fees and commissions; see our <a href="/affiliate-disclosure.html">Affiliate Disclosure</a>.</p>\n'
            '    <nav class="footer-links" aria-label="Footer">\n' + foot + '\n    </nav>\n  </div>\n</footer>')

check = "--check" in sys.argv
changed = []
for p in list(pages()) + [Path("scripts/sitemap-page.html")]:
    me = "/sitemap.html" if p.name == "sitemap-page.html" else url_for(p)
    src = p.read_text(encoding="utf-8")
    out = src
    # Header: replace whatever is there, or add it right after <body>
    hdr = header_html(me, src)
    if re.search(r'<header class="site-header">.*?</header>', out, re.S):
        out = re.sub(r'<header class="site-header">.*?</header>', lambda m: hdr, out, count=1, flags=re.S)
    else:
        out = re.sub(r'(<body[^>]*>\n?)', lambda m: m.group(1) + "\n" + hdr + "\n", out, count=1)
    # Footer: replace, or add before the closing scripts
    ftr = footer_html()
    if re.search(r'<footer class="site-footer">.*?</footer>', out, re.S):
        out = re.sub(r'<footer class="site-footer">.*?</footer>', lambda m: ftr, out, count=1, flags=re.S)
    else:
        # At body level, after everything else, so it never lands inside a page's layout wrapper
        out = out.replace("</body>", "\n" + ftr + "\n</body>", 1)
    # The shared script runs the mobile menu, dropdown and footer year
    # It must come after the footer (it fills in the footer year)
    tag = '<script src="/assets/script.js"></script>'
    if tag in out and out.index(tag) < out.index('<footer class="site-footer">'):
        out = out.replace(tag + "\n", "", 1).replace(tag, "", 1)
    if tag not in out:
        out = out.replace("</body>", tag + "\n</body>", 1)
    # Pages with their own design (no styles.css) get only the scoped header/footer styles
    if 'href="/assets/styles.css"' not in out and 'href="/assets/chrome.css"' not in out:
        out = out.replace("</head>", '<link rel="stylesheet" href="/assets/chrome.css">\n</head>', 1)
    out = re.sub(r'  <script data-fresh>.*?</script>\n', '', out)
    out = out.replace("</head>", FRESH + "</head>", 1)
    out = re.sub(r'  <!-- site-head:start -->.*?<!-- site-head:end -->\n', '', out, flags=re.S)
    out = re.sub(r'(<meta charset="utf-8">\n)', lambda m: m.group(1) + HEAD_TAGS, out, count=1, flags=re.I)
    if out != src:
        changed.append(str(p))
        if not check: p.write_text(out, encoding="utf-8")
        print(("would update " if check else "updated ") + str(p))
if check and changed:
    sys.exit("Header/footer out of date on the pages above: run python3 scripts/apply_chrome.py")
