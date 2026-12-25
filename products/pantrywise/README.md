# Pantrywise

## What it is

Pantrywise helps a household answer “what can we make tonight?” with the food already at home. Add a few ingredients, set the time available and generate a short dinner plan with missing items grouped into one small shopping list.

## Why it might earn money

The proposed buyer is a busy household that wants to reduce meal-planning effort and avoid buying ingredients it already has. The pricing hypothesis is £3.99/month or £29/year for a household plan. Grocery referrals could be explored later, but should not influence the recommendations or hide the cost of missing ingredients.

**Validation hypothesis:** recruit 15 households for a two-week trial, measure repeat use and food they say they saved, and seek 5 paid commitments before building retailer integrations. Demand and savings are not yet proven.

## Demo

Open `index.html`, choose or edit available ingredients, select a time limit and press **Plan my dinners**. Select a meal to see its ingredient list and simple method. Tick missing ingredients to build the shopping list.

This browser prototype uses fictional meal templates and simple ingredient matching. It does not call an AI model, know current grocery prices, guarantee nutrition or manage allergies safely. A real product must treat allergies and dietary requirements as hard user-confirmed constraints and show ingredient sources clearly.

## Files

- `index.html` — interactive meal planning demo.
- `styles.css` — responsive styling.
- `app.js` — sample meals and local matching logic.
