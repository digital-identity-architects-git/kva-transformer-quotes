# National price citations: what changed (December 26, 2026)

Every core page with prices now has numbered citations and a "Price Sources" section, and is framed as a US national price guide. This covers 5 size guides, 4 price pages, 5 size FAQs, transformer types, 500 kVA types, 75 kVA brands, used transformers and applications.

## How to keep it current
- Sources live in `scripts/price_sources.json`. Cite one with `<sup class="cite" data-src="key"></sup>`, then run `python3 scripts/build_price_sources.py`. It numbers the links and rebuilds each list. `--check` reports stale pages.

## Figures that changed
| Item | Was | Now |
|---|---|---|
| 75 kVA dry, aluminum (size guide) | $3,200–$6,500 | $4,164–$6,685 |
| 75 kVA dry, copper | $6,732–$8,662 | $5,595–$8,662 |
| 75 kVA three-phase pad-mount | from $28,700 | $17,343–$28,674 |
| 500 kVA pad-mount | $30,600–$48,000 | $26,000–$54,000 |
| 500 kVA dry, copper | about $43,000 | $42,334–$45,867 |
| 2,000 kVA pad-mount, aluminum | $78,000–$111,000 | $62,000–$111,000 |
| 2,000 kVA pad-mount, in stock from | $66,000 | $79,000 |
| 2,000 kVA medium-voltage dry | $115,000–$140,000 | $71,000–$140,000 |
| 2,500 kVA pad-mount | $88,000–$155,000 | $71,000–$155,000 |
| 2,500 kVA used, from | $45,000 | $27,560 |

Calculators, charts and FAQ structured data use the new figures. One $80,830 listing for a 2,000 kVA unit was removed because it had no source.

## Weak spots to confirm
- Seller sites can't be opened from the build environment. Prices were read from search results and our Zoro export, not from the live product pages.
- Giga's base 2,000 kVA listing showed both $66,000 and $79,000 this month. We use $79,000 and say so.
- Search results showed lower Zoro prices than our export for two Acme 75 kVA units ($3,799.99 vs $5,329.99, and $4,527.64 vs $6,731.99). We kept the export.
- The $87,750 Eaton 3,000 kVA listing was seen once. The Whiting-Turner rental rate wasn't found again.
- Dale Electric and the expired Maine rental contract have no link. Steiner, Platt, Larson's 75 kVA unit, MROSupply's 2,000 kVA unit, Electrical Trader and some Zoro lines link to the seller's site, not the exact product.
- Ranges marked ≈ or "estimate", and all installed costs, are our own estimates.
