# AI Implementation Lab

Three browser tools to evaluate specific AI investments with realistic running costs, human review, exception handling and agreed quality criteria.

- [Invoice Triage ROI](invoice-triage-roi/README.md) — Estimate whether AI extraction and exception routing can cut the cost of processing supplier invoices.
- [Support Draft Rollout](support-draft-rollout/README.md) — Measure the cost of human-reviewed AI replies, including the extra handling time when drafts need a rewrite.
- [Knowledge Search Pilot](knowledge-search-pilot/README.md) — Compare the cost of manual document search with an AI assistant that cites sources and sends unresolved questions back to staff.

## Use it locally

Download the full folder and open [index.html](index.html) in a browser. The starting values are fictional. Enter pilot measurements to estimate value for your company.

## How the calculations work

- Assisted minutes per item = base AI processing and review minutes + exception rate × extra minutes per exception.
- Monthly hours saved = monthly volume × (manual minutes − assisted minutes) ÷ 60.
- Monthly net value = hours saved × loaded staff cost − usage costs − fixed operating costs.
- First-year net value = 12 months of net value − one-time implementation costs.
- Payback = setup cost ÷ monthly net value, where monthly value is positive.
- Operating break-even volume = fixed monthly costs ÷ positive per-item contribution, rounded up.
- Quality is compared directly against the pilot threshold and never inferred from cost.

Hours saved estimate capacity. They become cash savings only when spending falls. The first-year model assumes constant volume and costs after launch. The sensitivity example increases the exception rate by up to ten percentage points.
