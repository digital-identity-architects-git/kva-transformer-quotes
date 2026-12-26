#!/usr/bin/env python3
"""Keep FAQPage JSON-LD in step with the visible FAQ.
For every page with <script type="application/ld+json" id="faq-schema">, rebuild it from the
<details><summary>question</summary><p>answer</p></details> items on the page.
Run from the repo root: python3 scripts/build_faq_schema.py
"""
import html, json, re
from pathlib import Path

def text(s):
    s = re.sub(r'<sup class="cite".*?</sup>', "", s, flags=re.S)  # citation numbers are not answer text
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s))).strip()

for p in sorted(Path(".").rglob("*.html")):
    if p.parts[0] in ("reports", "scripts"): continue
    src = p.read_text(encoding="utf-8")
    if 'id="faq-schema"' not in src: continue
    qa = re.findall(r"<details[^>]*>\s*<summary>(.*?)</summary>(.*?)</details>", src, re.S)
    data = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": text(q), "acceptedAnswer": {"@type": "Answer", "text": text(a)}} for q, a in qa]}
    block = '<script type="application/ld+json" id="faq-schema">\n' + json.dumps(data, indent=1, ensure_ascii=False) + "\n  </script>"
    out = re.sub(r'<script type="application/ld\+json" id="faq-schema">.*?</script>', lambda m: block, src, count=1, flags=re.S)
    if out != src: p.write_text(out, encoding="utf-8"); print(f"{p}: {len(qa)} questions")
