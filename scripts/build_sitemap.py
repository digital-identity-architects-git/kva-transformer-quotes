#!/usr/bin/env python3
"""Build sitemap.xml (for search engines), sitemap.xsl (styled view of the XML)
and sitemap.html (designed page for people) from one list of pages.

Run from the repository root: python3 scripts/build_sitemap.py
The deploy runs it automatically, so all three always match what's live.
Titles and descriptions are read from each page's <title> and meta description.
"""
import html
import re
import subprocess
from datetime import date
from pathlib import Path

SITE = "https://kva-transformer-quotes.com"

# file, URL path, priority, change frequency, section. Order = order shown.
PAGES = [
    ("index.html", "/", "1.0", "weekly", "Start here"),
    ("sizes/index.html", "/sizes/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/75-kva-transformer/index.html", "/sizes/75-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/index.html", "/sizes/500-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/faq/index.html", "/sizes/500-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/types/index.html", "/sizes/500-kva-transformer/types/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/price/index.html", "/sizes/500-kva-transformer/price/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/2500-kva-transformer/index.html", "/sizes/2500-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("faq/index.html", "/faq/", "0.7", "monthly", "Transformer FAQ"),
    ("learn/index.html", "/learn/", "0.6", "weekly", "Learn"),
    ("learn/transformer-lead-times/index.html", "/learn/transformer-lead-times/", "0.7", "monthly", "Learn"),
    ("contact.html", "/contact.html", "0.7", "monthly", "Company"),
    ("about.html", "/about.html", "0.6", "monthly", "Company"),
    ("sitemap.html", "/sitemap.html", "0.3", "weekly", "Site information"),
    ("privacy-policy.html", "/privacy-policy.html", "0.3", "yearly", "Site information"),
    ("terms.html", "/terms.html", "0.3", "yearly", "Site information"),
    ("affiliate-disclosure.html", "/affiliate-disclosure.html", "0.3", "yearly", "Site information"),
]
SECTION_NOTES = {
    "Start here": "Request quotes, size your transformer and see how the manufacturer network works.",
    "Transformer sizes": "Size-by-size guides with amps, dimensions, breaker and wire sizing, pricing and lead times.",
    "Transformer FAQ": "Every FAQ page on the site, sorted by transformer size and type.",
    "Company": "Who we are, how we're paid and how to reach us.",
    "Site information": "Policies and this sitemap.",
}
FREQ_LABEL = {"daily": "Daily", "weekly": "Weekly", "monthly": "Monthly", "yearly": "Yearly"}


def lastmod(path: str) -> str:
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", path],
                             capture_output=True, text=True, check=True).stdout.strip()
        return out or date.today().isoformat()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return date.today().isoformat()


def page_meta(file: str):
    if file == "sitemap.html":
        return "Sitemap", "Every page on kVA Transformer Quotes, grouped by topic."
    src = Path(file).read_text(encoding="utf-8")
    t = re.search(r"<title>(.*?)</title>", src, re.S)
    d = re.search(r'<meta name="description" content="(.*?)"', src, re.S)
    title = html.unescape(t.group(1)).split(" | ")[0].strip() if t else file
    desc = html.unescape(d.group(1)).strip() if d else ""
    return title, desc


def nice_date(iso: str) -> str:
    y, m, d = map(int, iso.split("-"))
    return date(y, m, d).strftime("%b %-d, %Y")


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def build_xml(rows):
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for r in rows:
        lines += ["  <url>", f"    <loc>{SITE}{r['path']}</loc>", f"    <lastmod>{r['mod']}</lastmod>",
                  f"    <changefreq>{r['freq']}</changefreq>", f"    <priority>{r['prio']}</priority>", "  </url>"]
    lines.append("</urlset>")
    Path("sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")


def build_html(rows, sections, updated):
    tmpl = Path("scripts/sitemap-page.html").read_text(encoding="utf-8")
    blocks = []
    for sec in sections:
        items = [r for r in rows if r["section"] == sec]
        cards = []
        for r in items:
            pct = int(float(r["prio"]) * 100)
            cards.append(f"""          <a class="sm-card" href="{esc(r['href'])}">
            <span class="sm-path">{esc(r['path'])}</span>
            <strong>{esc(r['title'])}</strong>
            <p>{esc(r['desc'])}</p>
            <span class="sm-meta"><span>Updated {esc(nice_date(r['mod']))}</span><span class="sm-freq">{FREQ_LABEL[r['freq']]}</span><span class="sm-prio" title="Search priority {r['prio']}"><i style="width:{pct}%"></i></span></span>
          </a>""")
        blocks.append(f"""      <section class="sm-section">
        <div class="sm-head"><h2>{esc(sec)}</h2><span>{len(items)} page{'s' if len(items) != 1 else ''}</span></div>
        <p class="sm-note">{esc(SECTION_NOTES.get(sec, ''))}</p>
        <div class="sm-grid">
{chr(10).join(cards)}
        </div>
      </section>""")
    out = (tmpl.replace("{{SECTIONS}}", "\n".join(blocks))
               .replace("{{COUNT}}", str(len(rows)))
               .replace("{{GUIDES}}", str(sum(r["section"] == "Transformer sizes" for r in rows)))
               .replace("{{UPDATED}}", nice_date(updated)))
    Path("sitemap.html").write_text(out, encoding="utf-8")


def build_xsl(rows, sections):
    tmpl = Path("scripts/sitemap-xsl.xsl").read_text(encoding="utf-8")
    title_when = "\n".join(f'            <xsl:when test="s:loc=\'{SITE}{r["path"]}\'">{esc(r["title"])}</xsl:when>' for r in rows)
    desc_when = "\n".join(f'            <xsl:when test="s:loc=\'{SITE}{r["path"]}\'">{esc(r["desc"])}</xsl:when>' for r in rows)
    sec_blocks = []
    for sec in sections:
        locs = " or ".join(f"s:loc='{SITE}{r['path']}'" for r in rows if r["section"] == sec)
        sec_blocks.append(f"""          <section class="sm-section">
            <div class="sm-head"><h2>{esc(sec)}</h2></div>
            <p class="sm-note">{esc(SECTION_NOTES.get(sec, ''))}</p>
            <div class="sm-grid"><xsl:apply-templates select="s:urlset/s:url[{locs}]"/></div>
          </section>""")
    out = (tmpl.replace("{{TITLE_WHEN}}", title_when).replace("{{DESC_WHEN}}", desc_when)
               .replace("{{SECTIONS}}", "\n".join(sec_blocks)).replace("{{NSECTIONS}}", str(len(sections))))
    Path("sitemap.xsl").write_text(out, encoding="utf-8")


def main() -> None:
    files = [p[0] for p in PAGES]
    missing = [f for f in files if f != "sitemap.html" and not Path(f).is_file()]
    if missing:
        raise SystemExit(f"Pages listed in the sitemap but missing: {', '.join(missing)}")
    def is_page(p):  # skip redirect stubs and non-site folders
        return p.parts[0] not in ("reports", "scripts", ".github") and 'http-equiv="refresh"' not in p.read_text(encoding="utf-8")
    unlisted = sorted({p.as_posix() for p in Path(".").rglob("*.html") if is_page(p)} - set(files))
    if unlisted:
        raise SystemExit(f"Pages not in the sitemap (add them to PAGES): {', '.join(unlisted)}")

    rows = []
    for file, path, prio, freq, section in PAGES:
        title, desc = page_meta(file)
        rows.append({"file": file, "path": path, "href": path,
                     "prio": prio, "freq": freq, "section": section, "title": title, "desc": desc,
                     "mod": lastmod(file) if file != "sitemap.html" else date.today().isoformat()})
    content_mods = [r["mod"] for r in rows if r["file"] != "sitemap.html"]
    updated = max(content_mods)
    for r in rows:
        if r["file"] == "sitemap.html":
            r["mod"] = updated
    sections = list(dict.fromkeys(r["section"] for r in rows))
    build_xml(rows)
    build_html(rows, sections, updated)
    build_xsl(rows, sections)
    print(f"sitemap.xml, sitemap.xsl, sitemap.html: {len(rows)} URLs in {len(sections)} sections")


if __name__ == "__main__":
    main()
