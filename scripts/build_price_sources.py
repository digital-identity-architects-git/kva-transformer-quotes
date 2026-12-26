#!/usr/bin/env python3
"""Number price citations and write the "Price sources" section on every page that cites one.

In a page, cite a price with an empty marker naming keys from scripts/price_sources.json:
    $25,964–$47,190<sup class="cite" data-src="bear-pad"></sup>
and place this pair once, where the source list should go:
    <!-- price-sources:start kva="500" --><!-- price-sources:end -->
Then run from the repo root: python3 scripts/build_price_sources.py   (--check reports stale pages)
Sources are numbered in order of first use. Safe to run again.
"""
import html, json, re, sys
from pathlib import Path

SRC = json.load(open("scripts/price_sources.json", encoding="utf-8"))
SUP = re.compile(r'<sup class="cite" data-src="([^"]+)">.*?</sup>', re.S)
BLK = re.compile(r'<!-- price-sources:start([^>]*?) -->.*?<!-- price-sources:end -->', re.S)
EXT = ' target="_blank" rel="noopener"'
AFF = ' target="_blank" rel="sponsored noopener" data-aff="zoro"'

def item(n, key):
    who, url, title, what = SRC[key]
    t = html.escape(title)
    if url:
        t = f'<a href="{html.escape(url)}"{AFF if "zoro.com" in url else EXT}>{t}</a>'
    return f'    <li id="src-{n}"><b>{html.escape(who)}</b>, {t}. {html.escape(what)}</li>'

def intro(kva):
    what = f"{kva} kVA prices" if kva else "prices"
    return (f"The {what} on this page are US national figures: asking prices from sellers that serve buyers across the country, "
            'checked against public utility bids<sup class="cite" data-src="bid-bay bid-guc openfactory"></sup> and the federal price index'
            '<sup class="cite" data-src="fred"></sup>. They cover the transformer alone, in US dollars.')

LOCAL = ('What you pay locally depends on freight distance, sales tax, your utility\'s spec and who has stock nearby. '
         'The <a href="/learn/transformer-quotes-by-state/">state-by-state guide</a> covers those. Ranges marked ≈ or called estimates, '
         'and all installed costs, are our own estimates built on the prices below.')
DATED = ('Checked December 2026 from published listings, catalog exports and search results, unless a line gives another date. '
         'Asking prices aren\'t sold prices, and sellers change them without notice, so confirm before you budget.')

stale = []
for p in sorted(Path(".").rglob("*.html")):
    if p.parts[0] in ("reports", "scripts"): continue
    s = p.read_text(encoding="utf-8")
    m = BLK.search(s)
    if not m:
        if SUP.search(s): sys.exit(f"{p}: has price citations but no price-sources block")
        continue
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
    faq = attrs.get("layout") == "faq"
    head = "Price Sources: Where These National Figures Come From"
    body = f'  <p>{intro(attrs.get("kva"))}</p>\n  <p>{LOCAL}</p>\n  <ol class="src-list">\n@@LIST@@\n  </ol>\n  <p class="caption src-date">{DATED}</p>'
    if faq:
        block = f'<section class="section" id="price-sources">\n  <div class="container narrow">\n  <h2>{head}</h2>\n{body}\n  </div>\n</section>'
    else:
        block = f'<section id="price-sources">\n  <span class="kicker">Sources</span>\n  <h2>{head}</h2>\n{body}\n</section>'
    out = s[:m.start()] + f'<!-- price-sources:start{m.group(1)} -->\n{block}\n<!-- price-sources:end -->' + s[m.end():]
    order = []
    def num(mm):
        links = []
        for k in mm.group(1).split():
            if k not in SRC: sys.exit(f"{p}: unknown source {k}")
            if k not in order: order.append(k)
            n = order.index(k) + 1
            links.append(f'<a href="#src-{n}" aria-label="Source {n}">{n}</a>')
        return f'<sup class="cite" data-src="{mm.group(1)}">{", ".join(links)}</sup>'
    out = SUP.sub(num, out)
    out = out.replace("@@LIST@@", "\n".join(item(i + 1, k) for i, k in enumerate(order)))
    if out != s:
        stale.append(str(p))
        if "--check" not in sys.argv: p.write_text(out, encoding="utf-8")
    print(f"{p}: {len(order)} sources, {len(SUP.findall(out))} citations")
if "--check" in sys.argv and stale: sys.exit("stale: " + ", ".join(stale))
