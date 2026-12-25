# CircleKeeper

## The idea

CircleKeeper helps someone maintain the friendships they already value when work, moves or everyday life make keeping in touch hard. It keeps a small, user-controlled list of people, remembers interests the user chooses to note, and suggests a low-pressure next step: a check-in, shared activity or simple plan.

The goal is to make reaching out easier, not to score friendships or replace a conversation with an AI. Messages remain drafts until the user edits and sends them.

## How to use the demo

Open `index.html`. Review the fictional people in the sample circle, choose **Draft a check-in** or **Suggest a plan**, and edit/copy the suggested note. You can mark a connection as reached out to or remove the sample card.

## Business model and validation

- **Buyer:** individuals who want help maintaining a few important friendships, with a possible group plan for small friend circles.
- **Pricing hypothesis:** free for three connections; £3.50/month or £24/year for a larger private circle, reminders and reusable shared-plan templates.
- **Validation:** interview 15 people about how they currently keep up with friends, test a private four-week prototype, and measure whether users actually send more messages or make plans. Do not use time in-app as the success metric.

Recurring value and willingness to pay are unproven. The strongest signal would be repeated use that leads to real-world contact, not more AI-generated text.

## Privacy and trust

The demo data is fictional and stays in the page. A production service should make notes optional, private by default, easy to export or delete, and never infer a friend’s emotional state from response time. It should not send messages automatically or nudge users to contact someone who has opted out.

## Files

- `index.html` — friend-circle demo.
- `styles.css` — responsive design.
- `app.js` — local sample interactions and draft suggestions.
