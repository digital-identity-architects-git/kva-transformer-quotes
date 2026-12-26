#!/usr/bin/env python3
"""Check the house SEO rules on each money page: the keyword in the H1, the benefits H2,
the "Why Choose Us" H3, the H6 CTA, and the first and last 150 words of visible copy.
Run from the repo root: python3 scripts/check_seo.py
"""
import html, re, sys
PAGES = {
    "index.html": "kva transformer",
    "sizes/index.html": "kva transformer size",
    "sizes/75-kva-transformer/index.html": "75 kva transformer",
    "sizes/500-kva-transformer/index.html": "500 kva transformer",
    "sizes/500-kva-transformer/faq/index.html": "500 kva transformer",
    "sizes/75-kva-transformer/faq/index.html": "75 kva transformer",
    "sizes/2000-kva-transformer/faq/index.html": "2000 kva transformer",
    "sizes/2500-kva-transformer/faq/index.html": "2500 kva transformer",
    "sizes/3000-kva-transformer/faq/index.html": "3000 kva transformer",
    "used-transformers/index.html": "used transformers for sale",
    "sizes/500-kva-transformer/types/index.html": "500 kva transformer types",
    "sizes/500-kva-transformer/price/index.html": "500 kva transformer price",
    "sizes/75-kva-transformer/brands/index.html": "75 kva transformer brands",
    "sizes/75-kva-transformer/price/index.html": "75 kva transformer price",
    "sizes/2500-kva-transformer/index.html": "2500 kva transformer",
    "sizes/150-kva-transformer/index.html": "150 kva transformer",
    "sizes/500-kva-transformer/pad-mount/index.html": "500 kva pad mounted transformer",
    "faq/index.html": "kva transformer faq",
    "learn/index.html": "transformer buying guides",
    "learn/transformer-lead-times/index.html": "transformer lead times",
    "types/index.html": "transformer types",
    "brands/index.html": "transformer brands",
    "learn/what-is-kva-on-a-transformer/index.html": "kva on a transformer",
    "learn/how-to-calculate-transformer-kva/index.html": "calculate transformer kva",
    "voltages/index.html": "transformer voltage configurations",
    "sizes/2000-kva-transformer/index.html": "2000 kva transformer",
    "sizes/2000-kva-transformer/price/index.html": "2000 kva transformer price",
    "sizes/3000-kva-transformer/index.html": "3000 kva transformer",
    "sizes/3000-kva-transformer/price/index.html": "3000 kva transformer price",
    "learn/transformer-quotes-by-state/index.html": "transformer quotes by state",
    "learn/transformer-applications/index.html": "transformer applications",
}
def txt(x): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip().lower()
bad = 0
for p, kw in PAGES.items():
    s = open(p, encoding="utf-8").read()
    main = re.search(r"<main.*?</main>", s, re.S).group(0)
    main = re.sub(r"<(svg|script|style|form)\b.*?</\1>", " ", main, flags=re.S)
    words = txt(main).split()
    checks = {
        "H1": any(kw in txt(h) for h in re.findall(r"<h1[^>]*>(.*?)</h1>", s, re.S)),
        "H2 benefits": any("benefits" in txt(h) and kw in txt(h) for h in re.findall(r"<h2[^>]*>(.*?)</h2>", s, re.S)),
        "H3 why": any("why choose us" in txt(h) and kw in txt(h) for h in re.findall(r"<h3[^>]*>(.*?)</h3>", s, re.S)),
        "H6": any(kw in txt(h) for h in re.findall(r"<h6[^>]*>(.*?)</h6>", s, re.S)),
        "first 150": kw in " ".join(words[:150]),
        "last 150": kw in " ".join(words[-150:]),
    }
    fails = [k for k, v in checks.items() if not v]
    bad |= bool(fails)
    print(f"{'FAIL' if fails else 'ok  '} {p} [{kw}] {', '.join(fails)}")
sys.exit(bad)
