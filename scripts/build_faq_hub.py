#!/usr/bin/env python3
"""Build the FAQ index at /faq/ from the list below.
When a size or type gets an FAQ page, add one entry here and run:
    python3 scripts/build_faq_hub.py
The answer count is read from the target page, so it never goes stale.
"""
import json, re
from pathlib import Path

SITE = "https://kva-transformer-quotes.com"
GROUPS = [  # (key, heading, intro, note shown while the group is empty or still growing)
    ("size", "FAQs by Transformer Size",
     "Questions about one specific kVA rating: its amps, protection, conductors, weight, price and lead time.",
     "More sizes are on the way: 112.5, 150, 1,000 and 1,500 kVA are next."),
    ("type", "FAQs by Transformer Type",
     "Questions that depend on what kind of transformer it is rather than its size.",
     "Pad-mount, dry-type, pole-mount and step-up FAQs will appear here as each guide is built."),
]
FAQ_PAGES = [  # group, sort key, label, URL, title, description, source file
    ("size", 500, "500 kVA", "/sizes/500-kva-transformer/faq/", "500 kVA Transformer Questions",
     "Amps, kW, dimensions, weight, oil volume, impedance, losses, fuses, breakers, cable and grounding sizes, price and lead time.",
     "sizes/500-kva-transformer/faq/index.html"),
    ("size", 75, "75 kVA", "/sizes/75-kva-transformer/faq/", "75 kVA Transformer Questions",
     "Amps, panel size, breaker, wire and ground sizes, weight, clearances, heat, noise, price and lead time.",
     "sizes/75-kva-transformer/faq/index.html"),
    ("size", 2000, "2000 kVA", "/sizes/2000-kva-transformer/faq/", "2000 kVA Transformer Questions",
     "Amps, 3,000 A main, cable and ground sizes, weight, oil volume, fault current, losses, price and lead time.",
     "sizes/2000-kva-transformer/faq/index.html"),
    ("size", 2500, "2500 kVA", "/sizes/2500-kva-transformer/faq/", "2500 kVA Transformer Questions",
     "Amps, 4,000 A main, cable and ground sizes, weight, oil volume, fault current, losses, price and lead time.",
     "sizes/2500-kva-transformer/faq/index.html"),
    ("size", 3000, "3000 kVA", "/sizes/3000-kva-transformer/faq/", "3000 kVA Transformer Questions",
     "Amps, 4,000 or 5,000 A main, 3000 vs 3750 kVA, weight, oil volume, fault current, DOE rules, price and lead time.",
     "sizes/3000-kva-transformer/faq/index.html"),
]

def count(src):
    return len(re.findall(r"<details\b", Path(src).read_text(encoding="utf-8")))

out = []
items = []
for key, heading, intro, note in GROUPS:
    rows = sorted([p for p in FAQ_PAGES if p[0] == key], key=lambda p: p[1])
    out.append(f'      <div class="faq-hub-group" id="by-{key}">\n        <h2>{heading}</h2>\n        <p class="faq-hub-intro">{intro}</p>')
    if rows:
        out.append('        <ul class="faq-hub-list">')
        for _, _, label, url, title, desc, src in rows:
            n = count(src)
            items.append((title, url))
            out.append(f'          <li><a class="faq-hub-link" href="{url}">\n'
                       f'            <span class="faq-hub-body"><span class="faq-hub-meta">{label} &middot; {n} answers</span>'
                       f'<h3>{title}</h3><span class="faq-hub-desc">{desc}</span></span>\n'
                       f'            <span class="faq-hub-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>\n'
                       f'          </a></li>')
        out.append('        </ul>')
    out.append(f'        <p class="faq-hub-note">{note}</p>\n      </div>')
block = "<!-- faq-hub:start -->\n" + "\n".join(out) + "\n<!-- faq-hub:end -->"
schema = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "kVA Transformer FAQ",
          "url": SITE + "/faq/", "mainEntity": {"@type": "ItemList", "itemListElement": [
              {"@type": "ListItem", "position": i + 1, "name": t, "url": SITE + u} for i, (t, u) in enumerate(items)]}}
p = Path("faq/index.html")
s = p.read_text(encoding="utf-8")
s = re.sub(r"<!-- faq-hub:start -->.*?<!-- faq-hub:end -->", lambda m: block, s, flags=re.S)
s = re.sub(r'<script type="application/ld\+json" id="faq-hub-schema">.*?</script>',
           lambda m: '<script type="application/ld+json" id="faq-hub-schema">' + json.dumps(schema, ensure_ascii=False) + "</script>", s, flags=re.S)
p.write_text(s, encoding="utf-8")
print(f"faq hub: {len(items)} FAQ pages")
