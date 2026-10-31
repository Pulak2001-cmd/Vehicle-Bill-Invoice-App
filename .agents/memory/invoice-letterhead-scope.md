---
name: Invoice letterhead scope
description: Scope and source-of-truth decisions for supplied invoice letterhead artwork.
---

Use the supplied letterhead as fixed application artwork, not as a request to build reusable logo-upload functionality or introduce sign-in.

**Why:** The user declined sign-in and previously chose invoice redesign only, then supplied a specific letterhead for that redesign.

**How to apply:** Bundle small extracted brand artwork for the invoice preview and PDF. Do not add upload or authentication flows without a new request.

Editable invoice details take precedence over any address or contact information printed in the supplied artwork. Preserve saved invoice data when changing defaults, and avoid placing another owner's logo on historical invoices.

**Why:** The user provided new default details in text that differ from the supplied letterhead image, while the app also retains saved invoices belonging to the previous owner.

**How to apply:** Use only the graphic elements of the supplied image; render invoice details from the editable data and apply owner-specific branding only to matching invoices.

The supplied signature is opt-in per invoice, unchecked by default. Leave the signature space empty when it is not selected.

**Why:** The user needs the option to sign invoices physically later instead of automatically printing the supplied signature.

**How to apply:** Keep the signature choice consistent across preview, print, saved bills, and PDF. Do not turn it on automatically when using the matching letterhead.
