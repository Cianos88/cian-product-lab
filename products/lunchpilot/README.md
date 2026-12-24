# LunchPilot

## What it is

LunchPilot is a browser-based helper for small caterers handling office lunch requests. It turns a customer’s message into a quote draft and a kitchen summary.

## How it works

1. Paste or edit a request with the date, number of people, dietary notes and budget.
2. The demo extracts the details it recognises and flags anything that needs a human check.
3. Choose menu items and enter prices and costs.
4. Review the customer quote and kitchen list. You can adjust the text before using it.
5. A separate view supports weekly planning and comparison.

## Files

- `LunchPilot.html` — main interactive demo.
- `parser.js`, `settings.js` — request parsing and saved settings logic.
- `weekly.html`, `weekly.js` — weekly planning view.
- `layout.html` — shared layout source.
- `test*.cjs` — parser, business rules, limits, tour and weekly checks.

## Prototype limits

It runs in the browser and does not send messages or place orders. Treat parsed dietary and allergy information as unverified until confirmed directly with the customer. Confirm prices, tax treatment and kitchen capacity before quoting.
