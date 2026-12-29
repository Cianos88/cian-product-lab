"""Produce the shared recipe catalog. Quantities are for one serving."""
from pathlib import Path
import json

# Name, unit, shopping aisle. A trailing * identifies a packaged-food check.
ingredients = [
 ('Greek yoghurt','g','Chilled'),('Banana','each','Produce'),('Berries','g','Produce'),
 ('Walnuts','g','Cupboard'),('Eggs','each','Chilled'),('Gluten-free bread*','slices','Cupboard'),
 ('Tomato','each','Produce'),('Spinach','g','Produce'),('Mushrooms','g','Produce'),
 ('Apple','each','Produce'),('Tinned chickpeas (drained)','g','Cupboard'),
 ('Rice (dry)','g','Cupboard'),('Potato','g','Produce'),('Carrots','g','Produce'),
 ('Broccoli','g','Produce'),('Lemon','each','Produce'),('Plain chicken','g','Protein'),
 ('Plain salmon','g','Protein'),('Peas','g','Frozen'),('Plain beef mince','g','Protein'),
 ('Tinned kidney beans (drained)','g','Cupboard'),('Plain chopped tomatoes','g','Cupboard'),
 ('Onion','each','Produce'),('Cucumber','each','Produce'),('Plain tinned tuna (drained)','g','Protein'),
 ('Tinned white beans (drained)','g','Cupboard'),('Plain turkey strips','g','Protein'),
 ('Bell pepper','each','Produce'),('Gluten-free tamari*','ml','Cupboard'),
 ('Feta','g','Chilled'),('Plain cod','g','Protein'),('Coconut milk','ml','Cupboard'),
 ('Gluten-free curry powder*','g','Cupboard'),('Olive oil','ml','Cupboard'),
 ('Avocado','each','Produce'),('Plain tofu','g','Protein'),('Ground cumin*','g','Cupboard'),
 ('Chia seeds','g','Cupboard'),('Sweet potato','g','Produce'),
 ('Gluten-free pasta (dry)*','g','Cupboard'),('Plain passata','ml','Cupboard')
]
B,L,D='Breakfast','Lunch','Dinner'
V,F,M='vegetarian','fish','meat'
rows=[
 ('berry','Berry yoghurt bowl',B,V,True,5,{0:170,1:1,2:80,3:15},'Spoon yoghurt into a bowl. Top with sliced banana, berries and chopped walnuts.'),
 ('eggs','Tomato and eggs on toast',B,V,False,12,{4:2,5:2,6:1,33:5},'Toast the gluten-free bread in a separate toaster or toaster bag. Scramble the eggs in oil and serve with sliced tomato.'),
 ('omelette','Mushroom and spinach omelette',B,V,False,15,{4:2,8:80,7:40,33:5},'Soften mushrooms in oil, wilt the spinach, add beaten eggs and cook until set.'),
 ('apple','Apple, walnut and chia yoghurt',B,V,True,5,{0:180,9:1,3:15,37:10},'Chop the apple and walnuts, then fold into the yoghurt with chia seeds.'),
 ('avocado','Avocado and egg toast',B,V,False,12,{34:.5,4:2,5:2,15:.25},'Mash avocado with lemon. Spread on gluten-free toast and top with cooked eggs.'),
 ('hash','Crispy potato and pepper hash',B,V,False,25,{12:180,27:.5,4:2,33:8},'Dice and parboil the potato. Fry it with chopped pepper in oil, then add eggs and cook until set.'),
 ('banana','Banana chia breakfast pot',B,V,False,8,{1:1,37:24,31:120,2:50},'Stir chia with coconut milk and refrigerate until thickened. Top with banana and berries.'),
 ('tuna','Lemon tuna and white bean salad',L,F,False,10,{24:95,25:100,23:.5,6:1,15:.5,33:5},'Drain tuna and beans. Toss with chopped cucumber and tomato, lemon juice and olive oil.'),
 ('jacket','Bean and tomato jacket potato',L,V,False,35,{12:280,25:110,21:120,7:30,33:5},'Bake or microwave the potato until tender. Simmer beans and tomatoes, stir in spinach, then spoon over the potato.'),
 ('chickpea','Chickpea, cucumber and feta salad',L,V,True,10,{10:125,23:.5,29:40,6:1,15:.5,33:5},'Drain chickpeas. Toss with diced cucumber, tomato, feta and lemon dressing.'),
 ('ricebowl','Roast carrot and chickpea rice bowl',L,V,False,28,{13:130,10:115,11:65,36:2,33:8,15:.25},'Cook rice. Roast carrots and chickpeas with cumin and oil. Finish with lemon.'),
 ('avobean','Avocado and white bean toast',L,V,False,12,{25:100,34:.5,5:2,15:.25,6:1},'Lightly mash white beans with avocado and lemon. Pile onto gluten-free toast with tomato.'),
 ('salmonpot','Warm salmon and potato salad',L,F,False,28,{17:120,12:200,18:70,15:.5,33:5},'Boil potatoes and peas. Cook the salmon through, flake it into the vegetables and dress with lemon and oil.'),
 ('tofulunch','Crisp tofu and cucumber rice bowl',L,V,False,22,{35:125,23:.5,11:65,28:10,33:5},'Cook rice. Cube and fry tofu until golden. Serve with cucumber and gluten-free tamari.'),
 ('tray','Lemon chicken traybake',D,M,False,40,{16:170,12:210,13:120,14:110,15:.5,33:10},'Roast chopped potatoes and carrots with oil. Add plain chicken and broccoli and cook the chicken through. Finish with lemon.'),
 ('chilli','Beef and kidney bean chilli',D,M,False,35,{19:130,20:95,21:160,22:.5,11:65,36:2,33:5},'Soften onion and brown mince. Simmer with cumin, beans and tomatoes until fully cooked. Serve over freshly cooked rice.'),
 ('salmon','Salmon with potatoes and peas',D,F,False,30,{17:150,12:210,18:100,15:.5,33:6},'Roast the salmon and potatoes separately until cooked through. Boil the peas and add a squeeze of lemon.'),
 ('curry','Chickpea and spinach curry',D,V,False,30,{10:140,7:65,21:120,31:90,22:.5,32:4,11:65,33:5},'Soften onion with curry powder. Add chickpeas, tomatoes and coconut milk and simmer. Stir in spinach and serve with rice.'),
 ('turkey','Turkey and pepper rice stir-fry',D,M,False,25,{26:160,27:1,14:90,11:65,28:12,33:8},'Cook rice. Stir-fry the turkey until cooked through, then add vegetables and gluten-free tamari.'),
 ('cod','Lemon cod, wedges and broccoli',D,F,False,35,{30:155,12:235,14:120,15:.5,33:9},'Roast potato wedges. Add plain cod and broccoli for the final part of cooking, until the fish is cooked through. Add lemon.'),
 ('beanchilli','Smoky two-bean chilli',D,V,False,30,{20:110,25:90,21:170,22:.5,36:2,11:65,33:5},'Soften onion and cumin in oil, add beans and tomatoes, and simmer. Serve with freshly cooked rice.'),
 ('tofu','Glazed tofu and broccoli rice',D,V,False,25,{35:180,14:150,27:.5,11:65,28:12,33:7},'Cook rice. Fry tofu until golden, add chopped broccoli and pepper, and finish with gluten-free tamari.'),
 ('sweet','Sweet potato and chickpea tray',D,V,False,35,{38:220,10:130,7:45,36:2,33:10,15:.5},'Roast diced sweet potato and chickpeas with cumin and oil. Fold in spinach and finish with lemon.'),
 ('pasta','Tomato, spinach and white bean pasta',D,V,False,23,{39:80,25:110,40:150,7:45,33:6},'Cook gluten-free pasta in fresh water using a clean colander. Warm passata and beans, wilt the spinach and toss through.'),
]
catalog={
 'ingredients':[{'name':name.rstrip('*'),'unit':unit,'aisle':aisle,'check':name.endswith('*')} for name,unit,aisle in ingredients],
 'recipes':[{'id':id,'name':name,'meal':meal,'diet':diet,'dairy':dairy,'minutes':time,'ingredients':items,'method':method} for id,name,meal,diet,dairy,time,items,method in rows]
}
Path('catalog.json').write_text(json.dumps(catalog,indent=2,ensure_ascii=False)+'\n')
