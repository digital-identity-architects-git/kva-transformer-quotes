# SERP report and build notes: "2000 kVA transformer price"

Page: `/sizes/2000-kva-transformer/price/` · Prepared Dec 16, 2026

## Method and limits

Live Google results for "2000 kVA transformer price", "2000 kva pad mount transformer for sale price 12470 480Y/277", "2000 kVA transformer cost installed per kVA 2026", "2000 kVA dry type transformer price cast resin 480V", "used reconditioned 2000 kVA transformer price surplus", "2000 kVA transformer rental monthly rate" and seller-specific follow-ups. This session's network can't open competitor sites, so every price is taken from the titles and snippets Google returned, not from the page itself. **Open each source in a browser and confirm the price before publishing** (list at the end).

No keyword-tool export was available for this page, so secondary keywords come from the SERP, related searches and the sibling price pages, not from measured volumes.

## Who ranks today

| Result type | Examples | What they give the searcher |
|---|---|---|
| Seller product pages | Maddox store, Giga Energy, Western Powerline Supply, Bear Power, Larson Electronics | One unit, one price ("starting at"), sometimes gallons and weight. Bear Power shows no price at all |
| Marketplace listings | Surplus Record (150+ 2,000 kVA listings) | Individual used and surplus units. Most say "Get your price"; a handful show asking prices |
| Catalog SKU | MROSupply (Acme MV dry type) | One list price, no context |
| AI-written "price guides" | xbrele, mingchele, latestcost, oneanddoneprep, Alibaba guide | Wide, unsourced ranges that contradict each other: $40k–$65k, $75k–$250k, $90k–$200k, $120k–$180k installed |
| Rental | Whiting-Turner rental hub, Aggreko, United Rentals | One published rate card ($875/day, $2,825/wk, $8,250/4 wk); the rest "call for a quote" |

**The gap:** sellers give one number for one unit, marketplaces give no numbers, and the guides give unsourced numbers. Nobody puts dated, sourced prices for every type and condition next to an installed-cost tool, rental rates and a price trend. The AI guides' "$40k–$65k" figure is below every real listing we found, so a page with dated listings beats it on trust.

## What the page does about it

| Section | Competitor equivalent | Ours |
|---|---|---|
| Hero + short answer | Product title and one price | Full range in the first sentence, six KPIs, quick 3-price form |
| Price matrix (filter by voltage class) | None | 8 configurations × 4 conditions, observed vs estimated marked |
| Price list | One price per page | 13 dated listings in one table with $/kVA and the voltage trap called out |
| Cost drivers chart + price per kVA | None | Every bar is a real listing vs an $85,800 baseline |
| Installed-cost calculator | Guides give one installed range | Type, condition, miles, pad, crane, labor market, contingency |
| Pad-mount vs dry vs unit substation | Each seller describes its own type | Price by type, with the substation-package trap |
| Used/surplus checklist | "Request price" | Six documents to demand, voltage-mismatch warning |
| Rental + rent-or-buy tool | One rate card | Rate card plus a break-even calculator |
| Price history | None for this size | Annual BLS PPI chart scaled to a 2,000 kVA unit |
| Reading a quote | None | Eight lines where the money hides |
| FAQ + FAQPage schema | PAA answers from other sites | Nine answers |

## Keyword map

Primary keyword `2000 kVA transformer price`: H1, benefits H2, "Why Choose Us" H3, the only H6, first and last 150 words, meta title. `scripts/check_seo.py` passes.

| Secondary keyword | Heading | Where it's used once in the copy |
|---|---|---|
| how much is a 2000 kVA transformer | H2 "How Much Is a 2000 kVA Transformer? The Dated Price Matrix" | (heading question; answered in first sentence) |
| 2000 kVA transformer price list | H3 "2000 kVA Transformer Price List: The Listings Behind the Matrix" | "This 2000 kVA transformer price list is the hard data…" |
| cost of a 2000 kVA transformer | H2 "What Drives the Cost of a 2000 kVA Transformer" | — |
| 2000 kVA transformer price per kVA | H3 "2000 kVA Transformer Price per kVA" | "The 2000 kVA transformer price per kVA for a new standard pad-mount…" |
| 2000 kVA transformer installation cost | H2 "2000 kVA Transformer Installation Cost…" | "The 2000 kVA transformer installation cost is the unit plus…" |
| 2000 kVA pad mount transformer price | H3 "2000 kVA Pad Mount Transformer Price" | "A new 2000 kVA pad mount transformer price runs about…" |
| 2000 kVA dry type transformer price | H3 "2000 kVA Dry Type Transformer Price" | "A new 2000 kVA dry type transformer price starts around…" |
| 2 MVA transformer price | H3 "2 MVA Transformer Price as a Unit Substation" | "A 2 MVA transformer price quoted as a unit substation…" |
| used 2000 kVA transformer price | H2 "Used 2000 kVA Transformer Price…" | "A used 2000 kVA transformer price in December 2026 runs…" |
| 2000 kVA transformer for sale | H3 "Before You Buy a 2000 kVA Transformer for Sale Second-Hand" | "A 2000 kVA transformer for sale second-hand is a good deal when…" |
| 2000 kVA transformer rental cost | H2 "2000 kVA Transformer Rental Cost and the Rent-or-Buy Math" | "The 2000 kVA transformer rental cost on one published contractor rate card…" |

Left out on purpose: India/rupee and other foreign-market prices, Chinese factory listings, generator/genset terms.

## Site wiring done in the same commit

- Sizes menu (automatic via `apply_chrome.py`), sitemaps (`build_sitemap.py`), SEO check, `llms.txt`.
- Links in: sizes hub card, 2000 kVA guide price section, 500 kVA price page, transformer quotes by state.
- 2000 kVA guide corrected to match: in-stock now "from $66,000" (Giga's current starting price; it showed $79,000 earlier), and installed cost now "$107,000–$180,000 before switchgear and utility charges" (the old sentence claimed $107k–$165k *including* a 3,000 A switchboard, which the unit price alone nearly uses up).

## Numbers to verify by hand before publishing

| Figure | Source to open |
|---|---|
| $66,000 "starting at", in stock | gigaenergy.com/shop/2000-kva-3-phase-padmount-transformer (one search snapshot showed $79,000) |
| $85,800 starting price; 433 gal; 12,490 lb | store.maddox.com/products/2000-kva-padmount-transformer |
| $88,000, shipping included, 90-day lead | westernpowerlinesupply.com/shop/p/2000kva |
| $223,240.30, 13200Δ–480Y/277 KNAN | larsonelectronics.com product 283593 |
| $127,400.70, Acme WI002M24, 4800 V primary | mrosupply.com (the URL in results was WI002M13, a 2400 V unit; confirm which one carries the price) |
| $86,376, Daelim 2024, 25 kV primary | surplusrecord.com listing 793891 |
| $53,211, PTI 2022 new surplus, 13.8 kV–600Y/347 | surplusrecord.com listing 799314 |
| $49,500, Westinghouse 2000/2667 cast coil | surplusrecord.com listing 1128994 |
| $46,930, 2008, 13.8 kV–4160Y/2400 | surplusrecord.com listing 1031457 |
| $30,000, Cooper 2002, 13200Δ–4800Δ | surplusrecord.com listing 1159638 |
| $25,000 used dry type, 30-day warranty | surplusrecord.com (13.8 kV–480Y/277 dry listing) |
| $24,640, Ferranti-Packard 1987 (another snippet said $24,150) | surplusrecord.com listing 1116035 |
| $80,830, 2024 new surplus | carried over from the 2000 kVA guide (earlier session) |
| $875/day, $2,825/wk, $8,250/4 wk, 25 kV | thehub.whiting-turner.com/product/transformer-2000-kva-25-kv/ |

Our estimates (≈ cells, calculator site costs, dry-type and substation ranges, copper +15–20 %) are labeled as estimates on the page. The PPI series is the same one used on the 500 kVA price page (Oct 2026 = 483.9).

## Image prompts

Save as WebP in `/assets/img/`, **1376 × 768 (16:9)**, exact file names. Alt text is already on the page and starts with the keyword.

### 1. `2000-kva-transformer-price-hero.webp`
> Photorealistic three-quarter view of a large green three-phase oil-filled pad-mount transformer, about 7 feet wide and 7 feet tall with radiator fins on both sides, strapped down with chains on a flatbed trailer parked in a distributor's gravel stock yard. Two more pad-mount transformers in the background, slightly out of focus. Clear late-morning light, eye-level camera from the front left. No people, no logos, no brand names, no readable text or numbers. Calm negative space on the right third.

### 2. `2000-kva-transformer-price-crane-set.webp`
> Photorealistic scene of a mobile crane setting a large green pad-mount transformer onto a freshly cast concrete pad beside a modern commercial building. Lifting slings on the transformer's lifting lugs, two workers in hard hats and high-visibility vests guiding it with tag lines from a safe distance, orange cones around the pad, the empty flatbed trailer behind. Clear daylight, mid-distance shot. Faces not identifiable. No logos, no company names, no readable text.

### 3. `2000-kva-transformer-price-dry-type-substation.webp`
> Photorealistic interior of a clean electrical room: a light-gray ventilated cast coil dry-type transformer enclosure close-coupled between a medium-voltage switchgear section on the left and a tall low-voltage switchboard lineup on the right, forming one continuous lineup. Sealed concrete floor with yellow clearance striping, bright even LED lighting, wide shot at chest height. No people, no logos, no brand names, no readable labels or numbers.

### 4. `2000-kva-transformer-price-surplus-yard.webp`
> Photorealistic wide shot of a row of five green pad-mount transformers of slightly different ages and shades on gravel at an outdoor equipment dealer's yard, one in the middle with both cabinet doors open showing bushings and a cable compartment. Overcast soft light, chain-link fence and a warehouse in the background. No people, no logos, no brand names, no readable text, tags or numbers.
