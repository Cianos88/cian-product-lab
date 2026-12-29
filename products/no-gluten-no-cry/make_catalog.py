"""Format the maintained recipe catalog.json in place.

Edit catalog.json directly. This script keeps its JSON formatting consistent and
reports the number of available recipes; it does not assign product safety.
"""
from pathlib import Path
import json

path = Path(__file__).with_name('catalog.json')
catalog = json.loads(path.read_text(encoding='utf-8'))
if not isinstance(catalog.get('ingredients'), list) or not isinstance(catalog.get('recipes'), list):
    raise ValueError('Catalog must contain ingredients and recipes lists')
if not all(key in catalog for key in ('snacks', 'drinks', 'stores', 'sources')):
    raise ValueError('Catalog is missing its Irish planning guides')
path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"Formatted {len(catalog['recipes'])} recipes and {len(catalog['ingredients'])} ingredients.")
