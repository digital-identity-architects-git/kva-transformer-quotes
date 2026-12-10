# 75 kVA page: image prompts

Upload to `public_html/assets/img/` (the same flat folder as the others). Use **WebP** and these **exact file names and sizes**. Until you upload them, the page hides each image slot automatically, so nothing looks broken.

| File | Size (px) | Where it appears | Purpose |
|---|---|---|---|
| `75kva-hero.webp` | 1376 × 768 | Below the hero and quick-answer strip; also the social share image | UX: shows the exact product in its real setting |
| `75kva-install.webp` | 1264 × 848 | "Why Choose Us" section | Trust: real people, real job site |

The wiring diagram, sizing tables and heat calculator are drawn in code (SVG/HTML). They need no images, and they stay crisp and readable to screen readers and Google.

---

## 1. `75kva-hero.webp` (UX / product in context)

> Photorealistic photograph of a commercial electrical room. A beige-gray ventilated three-phase 75 kVA dry-type transformer (about 30 in wide, 24 in deep, 40 in tall, louvered side vents, no brand logos) stands on a gray concrete housekeeping pad against a painted cinder-block wall. To its right, a gray 208Y/120 V panelboard with its cover on, connected by a short run of EMT conduit. Clean, code-compliant installation: yellow floor-marked working clearance in front, a small blank white nameplate on the transformer. Even cool LED overhead lighting, slight depth of field, shot at eye level from a 3/4 angle. No people, no readable text, no logos. Wide 16:9 composition with empty wall space on the left third. Color palette: neutral grays with subtle navy and orange accents (an orange arc-flash label shape without text).

Alt text (already in the page): "A 75 kVA dry-type transformer on a housekeeping pad next to a 208Y/120 V panelboard in a commercial electrical room".

## 2. `75kva-install.webp` (trust)

> Photorealistic photograph of two licensed electricians in hard hats, safety glasses and hi-vis vests (one woman, one man, diverse) positioning a beige ventilated 75 kVA dry-type transformer on a concrete housekeeping pad, using a pallet jack, in a new commercial building's electrical room under construction. A gray panelboard and conduit stubs are visible beside it. One electrician checks the transformer nameplate with a tablet. Natural, candid, focused expressions; nobody looks at the camera. Warm work-light plus cool overhead light, 3:2 composition, shallow depth of field. No brand logos, no readable text.

Alt text (already in the page): "Electricians setting a 75 kVA dry-type transformer on a housekeeping pad beside a panelboard".

---

## Export settings

- WebP, quality 80, max about 180 KB each (hero) and 150 KB (install).
- Keep the exact pixel sizes above. The page reserves that shape to prevent layout shift.
- File names are lowercase with hyphens, prefixed `75kva-` so they never collide in the flat folder.
