# /transformer-calculator/ : search results, checks and image prompts

Publishing order item 019. Target query: **transformer calculator**. URL set to `/transformer-calculator/` (the plan had `/calculators/`).

## What ranks and what this page adds
From search result listings in December 2026. The competitor pages themselves were not opened, so check any claim below before repeating it publicly.

| Result group | Seems to cover |
|---|---|
| Newark, miniwebtool, calculator-online, infinitycalculator | Turns ratio |
| Maddox, Alfa, Giga Energy, Omni, Rex, FSG | Load to kVA, amps; Giga also fault current |
| Dakota Prep, voltagelab, necmastery, kewocorp | NEC breaker and wire sizing |

This page runs the whole chain from one input: kVA, amps, breakers, wire, grounding, fault current, voltage drop, heat, running cost and price. It also has a one-line diagram, shown math, a printable sheet, a shareable link, quote form prefill, a turns ratio tool, a converter, amps charts, a breaker and wire chart and a fault current table.

## Check before publishing
- **DOE minimum efficiency values** in `assets/transformer-calculator.js` (`EFF`) are from memory: ecfr.gov was blocked in the build session. Compare them with 10 CFR 431.196. They only affect heat and running cost.
- **NEC tables** (310.16, 250.122, 250.66, 250.102(C)(1), 450.3, Chapter 9 Table 9) were also entered without the code book open. Results agree with our 75, 500 and 2500 kVA guides. Have an electrician spot-check them.
- The IAEI, IEEE and NFPA links were not opened from the build session. Click each once.
- Run `node scripts/test_transformer_calculator.js` after any change to the engine.

## Image prompts
WebP, uploaded to `/assets/img/` with these exact names.

### 1. transformer-calculator-hero.webp (4:3, 1448 × 1086)
Photorealistic commercial electrical room, three-quarter view. An electrician in a white hard hat, safety glasses and navy work shirt stands to the left, holding a tablet at chest height that shows a simple, unlabeled one-line diagram. Beside them, a gray ventilated floor-standing dry-type transformer, about waist to chest height, with louvered front panels, on a concrete housekeeping pad. A gray wall-mounted panelboard with its door open, dead front in place, rows of black breakers. EMT conduit runs overhead. Cool LED light with a slight warm accent, 35 mm lens, sharp focus on the tablet and transformer, clean floor, dark blue-gray tones. Keep the lower-left corner uncluttered for a caption overlay. No logos, no readable text, no exposed live parts, no watermark.

### 2. transformer-calculator-breaker-sizing.webp (16:9, 1376 × 768)
Photorealistic close view of an electrician wearing arc-rated gloves, face shield and gray arc-flash jacket, checking a large black molded-case breaker in an open gray 480-volt panelboard with the dead front in place. A gray ventilated dry-type transformer stands softly out of focus behind, joined by EMT conduit. Commercial electrical room, crisp LED light, 50 mm lens, shallow depth of field. No logos, no readable text, no exposed live busbars, no watermark.

### 3. transformer-calculator-fault-current-switchboard.webp (16:9, 1376 × 768)
Photorealistic outdoor scene at a commercial building. An engineer in a white hard hat and orange high-visibility vest crouches beside a dark green three-phase pad-mount transformer on a concrete pad, doors closed, reading a metal nameplate on the outside of the cabinet and writing on a clipboard. An outdoor gray switchboard enclosure stands a few yards behind. Late-afternoon light, clear sky, gravel and trimmed grass, 35 mm lens. The nameplate is visible but illegible. No logos, no readable text, no open compartments, no watermark.

### 4. transformer-calculator-job-sheet-planning.webp (16:9, 1376 × 768)
Photorealistic overhead three-quarter view of a plywood plan table at a commercial construction site. A printed electrical one-line diagram with simple unlabeled symbols, a plain black handheld calculator, a mechanical pencil, a tape measure and a white hard hat. In the soft-focus background, a new concrete equipment pad with conduit stubs rising from it. Morning light, natural shadows, 35 mm lens. No people's faces, no logos, no readable text, no watermark.

## Alt text (already in the page)
1. Transformer calculator: electrician holding a tablet with a one-line diagram beside a gray dry-type transformer and an open panelboard
2. Transformer calculator: electrician checking a molded-case breaker in an open 480 V panelboard that feeds a dry-type transformer
3. Transformer calculator: engineer reading the impedance on a pad-mount transformer nameplate before checking switchboard fault ratings
4. Transformer calculator: printed one-line diagram, calculator and hard hat on a plan table at a commercial construction site
