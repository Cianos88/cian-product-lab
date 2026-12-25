# RepairRelay

## The idea

Small landlords and independent property managers receive repair requests through a mix of email, texts and WhatsApp. Important details get missed, tenants wait for updates, and the owner has to turn each message into a task by hand.

**RepairRelay is an AI-assisted maintenance inbox.** A landlord forwards or pastes a tenant’s message. RepairRelay extracts the property, problem and access details, suggests a priority, creates a work order and drafts a clear reply. The landlord reviews the result and chooses what happens next.

The commercial wedge is deliberately narrow: save owner-managers time and help them give tenants a quicker, more consistent first response. It does not try to replace property-management software or make safety decisions.

## Why someone might pay

- **Buyer:** owner-managers with roughly 10–200 rental units and small letting or management teams.
- **Pain:** repair reports arrive in different channels and are hard to track from first message to completion.
- **Value:** less copy-and-paste admin, fewer forgotten requests, and faster tenant updates.
- **Pricing hypothesis:** £19/month for up to 20 units, £49/month for up to 100, and £99/month for up to 300. These are starting points to test with buyers, not established market prices.
- **Simple sales route:** interview local landlords and small agents, run a concierge pilot using their real workflow, and ask for a paid pilot before building email or WhatsApp integrations.

This is a hypothesis, not a claim that revenue or demand has already been proven. A sensible first validation target is 10 buyer conversations, 3 landlords willing to trial it, and at least 1 willing to pay for the pilot.

## Demo

Open `index.html` in a modern browser. Choose a fictional sample request or paste a message, then select **Review request**. The demo produces an editable work order and tenant reply draft. You can copy the draft or mark the request as assigned.

The examples are fictional. The current demo runs locally and uses transparent keyword rules to illustrate the workflow. It does **not** call an AI model, connect to a mailbox, send messages, contact contractors, or store customer data. A production version could use an LLM for extraction and drafting, with tenant and property data protected and a human approving every action.

## Safety and trust

- Urgency is a **suggestion for a person to review**, not an automated diagnosis or dispatch decision.
- Possible gas, fire, carbon-monoxide, major flooding or electrical danger is surfaced as an immediate safety escalation. The interface tells the operator to follow local emergency guidance and contact the appropriate emergency service or qualified professional; it never gives DIY repair instructions.
- Drafts are never sent automatically. The property manager confirms details, priority and wording first.
- A real service would need access controls, audit history, retention settings, secure integrations and a clear process for correcting incorrect extractions before handling live tenant data.

## What this prototype demonstrates

- A maintenance inbox with status filters and sample cases.
- Message-to-work-order extraction for property, issue, access and category.
- A visible reason for a suggested priority.
- Editable tenant reply drafts and copy-to-clipboard.
- A review-before-action workflow.

## Next steps if buyer interviews support it

1. Test the language and price with 10 owner-managers.
2. Run a manual pilot: receive forwarded reports, return structured tickets and drafts, and measure admin time and response speed.
3. Add a secure shared inbox and human-approved ticket export.
4. Add real model calls only after defining data handling, evaluation cases and failure review.
5. Track extraction accuracy, time-to-first-response, unresolved requests and paid conversion.

## Files

- `index.html` — page structure and demo shell.
- `styles.css` — responsive visual design.
- `app.js` — fictional sample cases and local workflow logic.
