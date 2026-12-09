<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9">
  <xsl:output method="html" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <meta name="robots" content="noindex"/>
        <title>Sitemap | KVA Transformer Quotes</title>
        <style>
          body{margin:0;font:15px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#16243a;background:#f6f8fb}
          header{background:#0a223f;color:#fff;padding:36px 5vw;border-bottom:3px solid #f26b1d}
          header h1{margin:0 0 6px;font-size:28px}
          header p{margin:0;color:#c9d6e6}
          main{padding:28px 5vw 48px}
          table{width:100%;max-width:1100px;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden}
          th{background:#154a72;color:#fff;text-align:left;padding:12px 14px;font-size:13px}
          td{padding:11px 14px;border-bottom:1px solid #e2e8f0;white-space:nowrap}
          td:first-child{white-space:normal;word-break:break-all}
          tr:nth-child(even) td{background:#fafbfd}
          a{color:#154a72}
          .n{text-align:right;font-variant-numeric:tabular-nums}
          .wrap{overflow-x:auto}
        </style>
      </head>
      <body>
        <header>
          <h1>KVA Transformer Quotes: XML Sitemap</h1>
          <p>This file tells search engines which pages exist. <xsl:value-of select="count(s:urlset/s:url)"/> pages listed.</p>
        </header>
        <main>
          <div class="wrap">
            <table>
              <thead><tr><th>Page</th><th>Last modified</th><th>Change frequency</th><th class="n">Priority</th></tr></thead>
              <tbody>
                <xsl:for-each select="s:urlset/s:url">
                  <tr>
                    <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
                    <td><xsl:value-of select="s:lastmod"/></td>
                    <td><xsl:value-of select="s:changefreq"/></td>
                    <td class="n"><xsl:value-of select="s:priority"/></td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
