# Vow

## What it is

Vow is a wedding estimate calculator prototype. It lets a couple choose a venue, date, guest count and optional extras, then see how those choices affect an indicative package estimate.

## How it works

Choose a venue and date, enter the guest count, and select any ceremony or extras shown in the demo. Vow recalculates the estimate and can prepare enquiry text for the couple to copy. The venue examples are configured in `venues.json`.

## Files

- `index.html` — main calculator demo.
- `app.js`, `engine.js` — interface and pricing-rule logic.
- `venues.json` — sample venue plans and rules.
- `layout.html` — layout source.
- `build.cjs`, `checks.cjs` — build and validation scripts.

## Prototype limits

The figures and rules are examples, not live availability or a binding quote. Confirm current rates, date restrictions, room requirements, taxes and extras directly with a venue. Enquiry text is copied by the user; the demo does not send it or connect to booking systems.
