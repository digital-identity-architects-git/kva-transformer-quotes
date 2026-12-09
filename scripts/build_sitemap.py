#!/usr/bin/env python3
"""Build sitemap.xml from the site's pages, with last-modified dates from git.

Run from the repository root: python3 scripts/build_sitemap.py
The deploy runs it automatically, so sitemap.xml always matches what's live.
"""
import subprocess
from datetime import date
from pathlib import Path

SITE = "https://kva-transformer-quotes.com"

# page file -> (URL path, priority, change frequency). Order = order in the sitemap.
PAGES = [
    ("index.html", "/", "1.0", "weekly"),
    ("500-kva-transformer.html", "/500-kva-transformer.html", "0.9", "monthly"),
    ("contact.html", "/contact.html", "0.7", "monthly"),
    ("about.html", "/about.html", "0.6", "monthly"),
    ("privacy-policy.html", "/privacy-policy.html", "0.3", "yearly"),
    ("terms.html", "/terms.html", "0.3", "yearly"),
]


def lastmod(path: str) -> str:
    """Date of the last commit that changed the file, or today if it has none."""
    try:
        out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", path],
                             capture_output=True, text=True, check=True).stdout.strip()
        return out or date.today().isoformat()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return date.today().isoformat()


def main() -> None:
    missing = [f for f, *_ in PAGES if not Path(f).is_file()]
    if missing:
        raise SystemExit(f"Pages listed in the sitemap but missing: {', '.join(missing)}")
    unlisted = sorted({p.name for p in Path(".").glob("*.html")} - {f for f, *_ in PAGES})
    if unlisted:
        raise SystemExit(f"Pages not in the sitemap (add them to PAGES): {', '.join(unlisted)}")

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for file, path, priority, freq in PAGES:
        lines += [
            "  <url>",
            f"    <loc>{SITE}{path}</loc>",
            f"    <lastmod>{lastmod(file)}</lastmod>",
            f"    <changefreq>{freq}</changefreq>",
            f"    <priority>{priority}</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    Path("sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"sitemap.xml: {len(PAGES)} URLs")


if __name__ == "__main__":
    main()
