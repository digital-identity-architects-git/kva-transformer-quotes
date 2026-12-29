# /how-to-buy-a-transformer/ : search results, checks and image prompts

Publishing order item 020. Target query: **how to buy a transformer**. The plan had `/buying-guide/`; the URL now matches the query, as with `/transformer-calculator/`.

## What ranks (December 2026)
From search listings only. The pages themselves were not opened.

| Result | Seems to cover |
|---|---|
| Maddox, "How to buy the right transformer (600v class)" | Phase, kVA, voltage, low-voltage dry types |
| Surplus Record buying guide | Types, sizing, used against new |
| Mike Holt forum threads | Where electricians buy |
| Daelim, MBT, Wilmall | Vendor blogs; Wilmall is about travel converters |
| Distroforge procurement guide | RFQs, suppliers, lead times |

No listing showed an RFQ generator, a quote comparison, real cancellation and warranty terms, or a delivery checklist tool. This page has all four, plus a planner that counts back from the need date and public bid evidence.

## Check before publishing
- **Contract terms table.** Taken from search extracts of the companies' public documents, not from the full PDFs. Open all four links and compare the payment, cancellation and warranty cells. The Power Partners extract was partly garbled. CORE's returns page gives a different cancellation fee from its sales terms. WEG has an older distribution-specific document with different wording.
- Freight claim timing (five business days, nine months) came from the same kind of extract. So did the April and June 2026 tariff links.
- NEC, IEEE and ANSI/NETA references were written without the standards open.
- Planner times for approvals, quoting and installation are our assumptions, and the page says so.
- Run `node scripts/test_transformer_buying.js` after changing the tools.

## Image prompts
WebP, uploaded to `/assets/img/` with these exact names.

### 1. how-to-buy-a-transformer-hero.webp (4:3, 1448 × 1086)
Photorealistic loading area behind a commercial building in morning light. A new dark green three-phase pad-mount transformer, doors closed, sits chained on a flatbed trailer. In front of it, a buyer in a navy jacket and white hard hat and an electrician in an orange high-visibility vest look at paperwork on a clipboard together. Mobile crane softly out of focus behind. 35 mm lens, sharp focus on the people and transformer, clear blue-gray sky, clean asphalt. Keep the lower-left corner uncluttered for a caption overlay. No logos, no readable text, no watermark.

### 2. how-to-buy-a-transformer-spec-review.webp (16:9, 1376 × 768)
Photorealistic electrical room. An electrician in safety glasses and a gray work shirt holds a smartphone at chest height, photographing the metal nameplate on the front of a gray ventilated floor-standing dry-type transformer. A notebook and pen are tucked under one arm. EMT conduit and a closed gray panelboard behind. Cool LED light, 50 mm lens, focus on the phone and nameplate, nameplate lettering illegible. All covers in place. No logos, no readable text, no watermark.

### 3. how-to-buy-a-transformer-delivery-inspection.webp (16:9, 1376 × 768)
Photorealistic job-site delivery. A receiver in a white hard hat, high-visibility vest and gloves stands beside a flatbed trailer, using a tablet to photograph the side of a dark green pad-mount transformer that is still strapped down. The truck driver waits nearby holding a clipboard. Wooden blocking and ratchet straps clearly visible, gravel ground, overcast daylight, 35 mm lens. No logos, no license plates, no readable text, no watermark.

### 4. how-to-buy-a-transformer-startup-testing.webp (16:9, 1376 × 768)
Photorealistic commercial electrical room. A technician in safety glasses, rubber insulating gloves with leather protectors and an arc-rated shirt operates a portable yellow insulation tester on a small cart. Its test leads run to a de-energized gray dry-type transformer with the front cover removed, showing neat resin-coated coils. A red lockout tag hangs on the nearby disconnect switch. Bright even LED light, 35 mm lens, tidy floor. No logos, no readable text, no sparks, no watermark.
