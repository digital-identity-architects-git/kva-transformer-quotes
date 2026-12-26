#!/usr/bin/env python3
"""Build the XML sitemaps (for search engines), sitemap.xsl (styled view of every XML file)
and sitemap.html (designed page for people) from one list of pages.

XML files: sitemap_index.xml lists page-sitemap.xml, size-sitemap.xml and post-sitemap.xml.
sitemap.xml is a copy of the index, so anything already submitted keeps working.
Each URL carries the images its page shows (Google image sitemap extension).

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
    ("sizes/75-kva-transformer/price/index.html", "/sizes/75-kva-transformer/price/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/75-kva-transformer/brands/index.html", "/sizes/75-kva-transformer/brands/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/75-kva-transformer/faq/index.html", "/sizes/75-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("sizes/150-kva-transformer/index.html", "/sizes/150-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/index.html", "/sizes/500-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/faq/index.html", "/sizes/500-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/types/index.html", "/sizes/500-kva-transformer/types/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/price/index.html", "/sizes/500-kva-transformer/price/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/500-kva-transformer/pad-mount/index.html", "/sizes/500-kva-transformer/pad-mount/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/2000-kva-transformer/index.html", "/sizes/2000-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/2000-kva-transformer/price/index.html", "/sizes/2000-kva-transformer/price/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/2000-kva-transformer/faq/index.html", "/sizes/2000-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("sizes/2500-kva-transformer/index.html", "/sizes/2500-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/2500-kva-transformer/faq/index.html", "/sizes/2500-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("sizes/3000-kva-transformer/index.html", "/sizes/3000-kva-transformer/", "0.9", "monthly", "Transformer sizes"),
    ("sizes/3000-kva-transformer/price/index.html", "/sizes/3000-kva-transformer/price/", "0.8", "monthly", "Transformer sizes"),
    ("sizes/3000-kva-transformer/faq/index.html", "/sizes/3000-kva-transformer/faq/", "0.7", "monthly", "Transformer sizes"),
    ("faq/index.html", "/faq/", "0.7", "monthly", "Transformer FAQ"),
    ("learn/index.html", "/learn/", "0.6", "weekly", "Learn"),
    ("learn/transformer-lead-times/index.html", "/learn/transformer-lead-times/", "0.7", "monthly", "Learn"),
    ("learn/how-to-calculate-transformer-kva/index.html", "/learn/how-to-calculate-transformer-kva/", "0.8", "monthly", "Learn"),
    ("learn/what-is-kva-on-a-transformer/index.html", "/learn/what-is-kva-on-a-transformer/", "0.7", "monthly", "Learn"),
    ("learn/transformer-quotes-by-state/index.html", "/learn/transformer-quotes-by-state/", "0.8", "monthly", "Learn"),
    ("learn/transformer-applications/index.html", "/learn/transformer-applications/", "0.8", "monthly", "Learn"),
    ("used-transformers/index.html", "/used-transformers/", "0.8", "monthly", "Learn"),
    ("types/index.html", "/types/", "0.8", "monthly", "Learn"),
    ("brands/index.html", "/brands/", "0.8", "monthly", "Learn"),
    ("voltages/index.html", "/voltages/", "0.8", "monthly", "Learn"),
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
# Child sitemaps: file, label, one-line description, icon text, lede for its styled view.
SITEMAPS = [
    ("page-sitemap.xml", "Pages", "Home, hubs, the FAQ, the Learn index, company and policy pages.", "P",
     "Home, hubs, company and policy pages: the site's core pages, one row each."),
    ("size-sitemap.xml", "Size guides", "Size-by-size transformer guides and their price, type and FAQ pages.", "kVA",
     "Every transformer size guide and its price, type and FAQ pages."),
    ("post-sitemap.xml", "Guides & articles", "Buying and reference guides: lead times, transformer types and voltage configurations.", "A",
     "Buying guides, transformer types and voltage configurations."),
]


def sitemap_for(file: str, section: str) -> str:
    if (file.startswith("learn/") and file != "learn/index.html") or file in ("used-transformers/index.html", "types/index.html", "voltages/index.html", "brands/index.html"):
        return "post-sitemap.xml"
    if file.startswith("sizes/"):
        return "size-sitemap.xml"
    return "page-sitemap.xml"


def page_images(file: str):
    if file == "sitemap.html":
        return []
    src = Path(file).read_text(encoding="utf-8")
    out = []
    for m in re.finditer(r'<img\b[^>]*\bsrc="([^"]+)"', src):
        u = m.group(1)
        if "/assets/img/" not in u:
            continue
        u = u if u.startswith("http") else SITE + "/" + u.lstrip("/")
        if u not in out:
            out.append(u)
    return out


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


# sitemap.xsl gives the full styled view where the browser supports XSLT (Firefox, Safari).
# Chrome and Edge removed XSLT; they fall back to the CSS stylesheet, which styles the raw XML.
HEAD = ['<?xml version="1.0" encoding="UTF-8"?>', '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
        '<?xml-stylesheet type="text/css" href="/assets/xml-sitemap-raw.css"?>']


def build_xml(rows, maps):
    for fname, *_ in SITEMAPS:
        items = [r for r in rows if r["map"] == fname]
        lines = HEAD + [f"<?kvq-sitemap {fname}?>",
                        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
                        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
        for r in items:
            lines += ["  <url>", f"    <loc>{SITE}{r['path']}</loc>", f"    <lastmod>{r['mod']}</lastmod>",
                      f"    <changefreq>{r['freq']}</changefreq>", f"    <priority>{r['prio']}</priority>"]
            for img in r["images"]:
                lines.append(f"    <image:image><image:loc>{esc(img)}</image:loc></image:image>")
            lines.append("  </url>")
        lines.append("</urlset>")
        Path(fname).write_text("\n".join(lines) + "\n", encoding="utf-8")
    idx = HEAD + ["<?kvq-sitemap index?>", '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for fname, *_ in SITEMAPS:
        idx += ["  <sitemap>", f"    <loc>{SITE}/{fname}</loc>", f"    <lastmod>{maps[fname]['mod']}</lastmod>", "  </sitemap>"]
    idx.append("</sitemapindex>")
    for fname in ("sitemap_index.xml", "sitemap.xml"):
        Path(fname).write_text("\n".join(idx) + "\n", encoding="utf-8")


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


def build_xsl(rows, maps):
    tmpl = Path("scripts/sitemap-xsl.xsl").read_text(encoding="utf-8")
    w = lambda test, val: f'      <xsl:when test="{test}">{esc(val)}</xsl:when>'
    title_when = "\n".join(w(f"$loc='{SITE}{r['path']}'", r["title"]) for r in rows)
    desc_when = "\n".join(w(f"$loc='{SITE}{r['path']}'", r["desc"]) for r in rows)
    map_when, head_when, lede_when, tabs = [], [], [], []
    head_when.append(w("$kind='index'", "XML Sitemap Index"))
    lede_when.append(w("$kind='index'", f"{len(rows)} pages split into {len(SITEMAPS)} sitemaps by type. Open one to see every page it lists."))
    tabs.append('              <a class="xs-tab" href="/sitemap_index.xml"><xsl:if test="$kind=\'index\'"><xsl:attribute name="aria-current">page</xsl:attribute></xsl:if>All sitemaps</a>')
    for fname, label, desc, icon, lede in SITEMAPS:
        m = maps[fname]
        for field, val in (("name", label), ("desc", desc), ("icon", icon), ("urls", m["urls"]), ("images", m["images"])):
            map_when.append(w(f"$loc='{SITE}/{fname}' and $field='{field}'", str(val)))
        head_when.append(w(f"$kind='{fname}'", f"{label} sitemap"))
        lede_when.append(w(f"$kind='{fname}'", lede))
        tabs.append(f'              <a class="xs-tab" href="/{fname}"><xsl:if test="$kind=\'{fname}\'"><xsl:attribute name="aria-current">page</xsl:attribute></xsl:if>{esc(label)} <span>{m["urls"]}</span></a>')
    out = (tmpl.replace("{{TITLE_WHEN}}", title_when).replace("{{DESC_WHEN}}", desc_when)
               .replace("{{MAP_WHEN}}", "\n".join(map_when)).replace("{{HEAD_WHEN}}", "\n".join(head_when))
               .replace("{{LEDE_WHEN}}", "\n".join(lede_when)).replace("{{TABS}}", "\n".join(tabs))
               .replace("{{TOTAL_URLS}}", str(len(rows))).replace("{{TOTAL_IMAGES}}", str(sum(len(r["images"]) for r in rows)))
               .replace("{{LATEST}}", max(r["mod"] for r in rows)))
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
                     "mod": lastmod(file) if file != "sitemap.html" else date.today().isoformat(),
                     "map": sitemap_for(file, section), "images": page_images(file)})
    content_mods = [r["mod"] for r in rows if r["file"] != "sitemap.html"]
    updated = max(content_mods)
    for r in rows:
        if r["file"] == "sitemap.html":
            r["mod"] = updated
    sections = list(dict.fromkeys(r["section"] for r in rows))
    maps = {}
    for fname, *_ in SITEMAPS:
        items = [r for r in rows if r["map"] == fname]
        if not items:
            raise SystemExit(f"{fname} would be empty")
        maps[fname] = {"urls": len(items), "images": sum(len(r["images"]) for r in items), "mod": max(r["mod"] for r in items)}
    build_xml(rows, maps)
    build_html(rows, sections, updated)
    build_xsl(rows, maps)
    print("sitemap_index.xml (+ sitemap.xml copy): " + ", ".join(f"{f} {m['urls']} URLs/{m['images']} images" for f, m in maps.items()))
    print(f"sitemap.xsl, sitemap.html: {len(rows)} URLs in {len(sections)} sections")


if __name__ == "__main__":
    main()
