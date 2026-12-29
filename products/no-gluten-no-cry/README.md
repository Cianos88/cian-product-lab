# No Gluten No Cry

A seven-day Irish meal planner for people with coeliac disease or gluten sensitivity, with Pip the squirrel. It builds a week from 37 recipes, scales the shopping list by household size and lets you choose an Irish supermarket.

## Try the browser app

Open the [live app](https://cianos88.github.io/MyCV/no-gluten-no-cry/). It also runs locally from this folder with:

```sh
python3 -m http.server 8791 --bind 127.0.0.1
```

Then open http://127.0.0.1:8791/products/no-gluten-no-cry/ if serving from the repository root, or http://127.0.0.1:8791/ if serving from this folder.

## What's included

- 10 breakfast, 12 lunch and 12 dinner ideas, scaled per person.
- Coeliac and gluten-sensitivity profiles, vegetarian, pescatarian and vegan options, dairy exclusion and a 30-minute cooking filter.
- Irish store selection: Aldi Ireland, Lidl Ireland, Dunnes Stores, Marks & Spencer Ireland, Tesco Ireland and SuperValu Ireland.
- A consolidated shopping checklist and approximate cost per serving, calculated from low observed Irish prices plus estimates for gaps.
- Snack and drink ideas with flexible timing cues, plus coeliac kitchen and cross-contact reminders.
- An optional AI planner that selects only from the fixed recipe library when a user-configured server is available.

The recipe library is oat-free by default. Meal costs are rounded to €0.10 and use everyday-value estimates for recipe quantities, not full-pack checkout totals. Price listings were checked on 29 Dec 2026; some items are estimated, and M&S Ireland is not covered. The app does not certify store brands, diagnose a condition or guarantee that a meal is safe in a particular kitchen. Packaged ingredients, shared equipment and cross-contact need checking each time.

## Source-informed approach

Recipe ideas and guidance were developed using these sources:

- [FairPrice Irish grocery guide](https://fairprice.ie/groceries)
- [Irish grocery price tracker](https://item.ie/grocery)
- [Gluten-free pasta prices in Ireland](https://item.ie/c/gluten-free-pasta)
- [The Happy Pear: chocolate banana bread inspiration](https://thehappypear.ie/plant-based-and-vegan-recipes/chocolate-banana-bread/)
- [Jamie Oliver: Bolognese inspiration](https://www.jamieoliver.com/recipes/a-better-bolognese/)
- [Neven Maguire: ragù alla Bolognese inspiration](https://www.rte.ie/lifestyle/recipes/2017/1109/918660-neven-maguires-ragu-alla-bolognese/)
- [Gordon Ramsay: mushroom risotto inspiration, adapted here with rice](https://www.gordonramsay.com/gr/recipes/barleyrisotto/)
- [Coeliac Society of Ireland: ingredients and oats](https://coeliac.ie/treatment-after-diagnosis/ingredients/)
- [Coeliac Society of Ireland: avoiding cross-contamination at home](https://coeliac.ie/avoiding-gluten-cross-contamination-when-preparing-food-at-home/)
- [Coeliac Society of Ireland: labelling](https://coeliac.ie/labelling/)
- [Coeliac Society of Ireland: Food List](https://coeliac.ie/about-the-food-list/)
- [FSAI: gluten-free declarations](https://www.fsai.ie/business-advice/labelling/gluten-free-declarations)
- [HSE: treatment after coeliac diagnosis](https://www2.hse.ie/conditions/coeliac-disease/treatment/)
- [HSE: how to eat well](https://www2.hse.ie/living-well/healthy-eating/how-to-eat-well/)
- [Coeliac UK: cross-contamination at home](https://www.coeliac.org.uk/living-with-coeliac-disease/food-and-drink/cooking-at-home/cross-contamination/)
- [Coeliac UK: fibre on a gluten-free diet](https://www.coeliac.org.uk/living-with-coeliac-disease/health-and-wellbeing/keeping-healthy/keeping-a-balanced-diet/fibre/)
- [Coeliac UK: oats](https://www.coeliac.org.uk/living-with-coeliac-disease/food-and-drink/food-and-drink-information/oats/)
- [Coeliac UK: gluten-free basics](https://www.coeliac.org.uk/living-with-coeliac-disease/food-and-drink/cooking-at-home/back-to-basics/)

The wording is a summary of general guidance. Check the linked sources and current packaging for product-specific decisions. This project is a planning prototype, not medical advice.
