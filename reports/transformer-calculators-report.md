# Transformer Calculators page

*Dec 29, 2026.* `/calculators/`, publishing order 019. Built on the dev branch, not published. No images to upload: the hero is a live one-line drawing.

## What is on it
- Five linked tools: load to kVA, full-load amps, breaker and fuse (NEC 450.3(A)/(B)), wire, ground and voltage drop, fault current.
- A directory of the other tools on the site, prices and lead times for five sizes plus 1,000 kVA, 11 FAQs, quote form filled from the results.
- Deep links load a transformer: `/calculators/?kva=2000&pv=12470&sv=480&z=5.75#breaker`. The five size guides use them.

## How the math was checked
`node scripts/test_calculators.js` compares it with the answers published on the 75, 500, 2000, 2500 and 3000 kVA pages, and checks that wire always covers the breaker.

## Check against the printed code before publishing
The NEC and Eaton Bussmann pages could not be opened from the build environment. These values are from memory and are not covered by an existing page or a source we could read:
- **Table 450.3(A), over 6% to 10% Z:** primary breaker 400%, fuse 300%. Secondary over 1,000 V: breaker 300% / fuse 250% up to 6% Z, 250% / 225% above.
- **Table 250.122, larger rows:** 1,000 A and up, copper and aluminum.
- **Table 310.16, 75 °C:** sizes other than #1, 250, 500 and 600 kcmil copper and 2/0, 350 kcmil aluminum.
- **Tables 250.66 and 250.102(C)(1):** aluminum phase ranges.
- **Bussmann C values, steel conduit, 600 V:** copper #14 to #4, #2 and 500 kcmil were confirmed by search. Other copper sizes and all aluminum were not. They affect only the "at the panel" result.
