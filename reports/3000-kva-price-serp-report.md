# SERP report and build notes: "3000 kVA transformer price"

Page: `/sizes/3000-kva-transformer/price/` · Prepared Dec 16, 2026

## Method and limits

Live Google results for "3000 kVA transformer price", "3000 kva pad mount transformer for sale price 12470 480Y/277", "used 3000 kVA transformer price surplus record", "3000 kVA dry type transformer price cast coil 480Y/277" and "3000 kVA transformer rental rate per week". This session's network can't open competitor sites, so every price comes from the titles and snippets Google returned. **Open each source and confirm the price before relying on it** (list at the end). No keyword-tool export was available; secondary keywords come from the SERP and the sibling price pages.

## Who ranks today

| Result type | Examples | What they give the searcher |
|---|---|---|
| Seller product pages | Maddox store ($104,000), Larson Electronics ($138,775), Bear Power dry type ($87,300–$105,000) | One unit, one price |
| Marketplace listings | Surplus Record (150+ listings) | Individual units; most say "Get your price" |
| Auctions | Bid-on-Equipment ($32,475, 2012 unit) | One used unit |
| Overseas marketplaces | Alibaba, Made-in-China | Ex-factory prices of a few thousand dollars, no freight, duty or UL |
| Vendor articles | Junengda ($35k–$65k), Daelim ($30k–$40k cast resin) | Undated, unsourced ranges below every U.S. listing |
| Rental | Boels (EU, price on application), Aggreko, United Rentals | No published 3000 kVA rate anywhere |

**The gap:** same as at 2,000 kVA: no page has dated, sourced prices across type and condition, an installed-cost tool, or the two things specific to this size: the 2029 DOE rule (3,000 kVA has no federal efficiency minimum today) and the 3000-vs-3750 kVA choice (3,000 isn't an IEEE preferred rating).

## Keyword map

Primary keyword `3000 kVA transformer price`: H1, benefits H2, "Why Choose Us" H3, the only H6, first and last 150 words, meta title. `scripts/check_seo.py` passes.

| Secondary keyword | Heading | Used once in the copy |
|---|---|---|
| how much is a 3000 kVA transformer | H2 "How Much Is a 3000 kVA Transformer? The Dated Price Matrix" | (heading question; answered in first sentence) |
| 3000 kVA transformer price list | H3 "3000 kVA Transformer Price List…" | "This 3000 kVA transformer price list is the hard data…" |
| cost of a 3000 kVA transformer | H2 "What Drives the Cost of a 3000 kVA Transformer" | — |
| 3000 kVA transformer price per kVA | H3 "3000 kVA Transformer Price per kVA" | "The 3000 kVA transformer price per kVA for a new standard pad-mount…" |
| 3000 kVA transformer installation cost | H2 "3000 kVA Transformer Installation Cost…" | "The 3000 kVA transformer installation cost is the unit plus…" |
| 3000 kVA pad mount transformer price | H3 "3000 kVA Pad Mount Transformer Price" | "A new 3000 kVA pad mount transformer price runs about…" |
| 3000 kVA dry type transformer price | H3 "3000 kVA Dry Type Transformer Price" | "A new 3000 kVA dry type transformer price starts lower than you might expect…" |
| 3 MVA transformer price | H3 "3 MVA Transformer Price as a Unit Substation" | "A 3 MVA transformer price quoted as a unit substation…" |
| 3000 vs 3750 kVA | H2 "3000 vs 2500 vs 3750 kVA: Price and Availability" | table + copy |
| used 3000 kVA transformer price | H2 "Used 3000 kVA Transformer Price…" | "A used 3000 kVA transformer price in December 2026 runs…" |
| 3000 kVA transformer for sale | H3 "Before You Buy a 3000 kVA Transformer for Sale Second-Hand" | "A 3000 kVA transformer for sale second-hand is a good deal when…" |
| 3000 kVA transformer rental cost | H2 "3000 kVA Transformer Rental Cost and the Rent-or-Buy Math" | "We didn't find a published 3000 kVA transformer rental cost…" |

Left out on purpose: overseas ex-factory prices, Chinese factory listings, generator/genset terms.

## Site wiring done in the same commit

- Sizes menu (automatic), sitemaps, SEO check, `llms.txt`, sizes hub card.
- Links in: 3000 kVA guide price section, 2000 kVA price page, transformer quotes by state.
- 3000 kVA guide corrected to match the calculator: installed now "$135,000–$230,000 before the 4,000–5,000 A switchboard and utility charges" (it said $140k–$220k *including* the switchboard, which can't be right when the switchboard alone is a large share of that).

## Numbers to verify by hand

| Figure | Source to open |
|---|---|
| $104,000 starting price | store.maddox.com/products/3000-kva-padmount-transformer |
| $138,775.38, 4160Δ–480Y/277 KNAN | larsonelectronics.com product 283753 |
| $87,300–$105,000 MV dry type, by primary voltage; check coil type, enclosure, BIL | bearpowersolutions.com/product/3000-kva-three-phase-medium-voltage-dry-type-transformer/ |
| $135,000 new (GE Prolec, RAAR Group USA) | Surplus Record |
| $110,000 new, 13.2 kV–480Y/277 (Marathon, Quantum Technology) | surplusrecord.com listing 1121534 |
| $57,500 new, 13.8 kV primary (Voltique); confirm secondary | Surplus Record |
| $65,000 used 2024, 34500GrdY/19920–480Y/277, Cu, ONAN (Voltique) | surplusrecord.com listing 1009082 |
| $41,999 never-energized 2022 GE Prolec; confirm voltages (likely 13.8 kV–415Y/239) | Surplus Record (listing 742749?) |
| $35,550 used 1998, 13.8 kV delta primary (Maddox) | Surplus Record |
| $34,150 used 1987 Ferranti Packard, 13.8 kV–2400Y/1385 | surplusrecord.com listing 540649 or 540651 |
| $138,320 used "like new" 2009, 3000/3990 kVA 4160–600/346 | surplusrecord.com listing 622717 |
| $32,475 used 2012 Cooper | bid-on-equipment.com item 368595 |
| $12,500 used Maddox dry type, 12470Δ–416Y/240 | surplusrecord.com listing 1097511 |
| $80,000 in-stock starting price and $150,000 listing | carried over from the 3000 kVA guide (earlier session) |
| Rental: 1000 kVA $6,250 and 2000 kVA $8,250 per 4 weeks | thehub.whiting-turner.com; the 3000 kVA $10k–$12k figure is our extrapolation |

Our estimates (≈ cells, 3,750 kVA range, unit-substation package $400k–$650k, cast-coil $150k–$260k, calculator site costs) are labeled as estimates on the page.

## Image prompts

WebP in `/assets/img/`, **1376 × 768 (16:9)**, exact file names. Alt text is on the page.

### 1. `3000-kva-transformer-price-hero.webp`
> Photorealistic three-quarter view of a very large green three-phase oil-filled pad-mount transformer, about 8 feet wide and 7 feet tall with tall radiator banks on both sides, chained down on a low-deck lowboy trailer in a distributor's gravel stock yard. More large pad-mounts in a row behind it, slightly out of focus. Clear morning light, eye-level camera from the front left. No people, no logos, no brand names, no readable text or numbers. Negative space on the right third.

### 2. `3000-kva-transformer-price-crane-set.webp`
> Photorealistic scene of a large mobile crane lifting a very large green pad-mount transformer off a lowboy trailer onto a concrete pad beside a windowless data center building with rooftop cooling units. Slings on the lifting lugs, two workers in hard hats and high-visibility vests guiding it with tag lines from a safe distance, orange cones around the pad. Clear daylight, mid-distance shot. Faces not identifiable. No logos, no company names, no readable text.

### 3. `3000-kva-transformer-price-unit-substation.webp`
> Photorealistic interior of a large clean data-center electrical room: a light-gray ventilated dry-type transformer enclosure close-coupled between a medium-voltage switchgear section and a long low-voltage switchboard lineup with large draw-out breakers. Sealed concrete floor with yellow clearance striping, cable tray overhead, bright even lighting, wide shot at chest height. No people, no logos, no brand names, no readable labels or numbers.

### 4. `3000-kva-transformer-price-surplus-yard.webp`
> Photorealistic wide shot of a row of large green pad-mount transformers of different ages on gravel at an outdoor equipment dealer's yard. The one in front has its low-voltage cabinet door open, showing rows of many bolted secondary spade terminals. Overcast soft light, chain-link fence and a warehouse behind. No people, no logos, no brand names, no readable text, tags or numbers.
