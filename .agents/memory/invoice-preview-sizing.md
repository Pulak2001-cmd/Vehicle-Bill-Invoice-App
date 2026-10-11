---
name: Invoice preview sizing
description: Distinguish responsive screen paper height from fixed A4 export sizing.
---

Let the screen invoice's paper grow with its content instead of enforcing a fixed A4 aspect ratio. Keep bank details and the signature inside the same paper background. A4 remains the export and printing requirement.

**Why:** The user reported that the footer looked detached from the paper after responsive changes. Screen typography and stacked mobile sections can require more height than a fixed A4 ratio allows.

**How to apply:** Preserve content-driven paper height when refining the preview; check footer containment at the bottom, not just scrollbar reachability. Verify single-page A4 output separately.
