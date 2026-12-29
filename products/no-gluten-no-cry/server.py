"""Optional OpenAI planner. Run on loopback or behind an authenticated TLS proxy."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
import hmac
import json
import os
import threading

ROOT = Path(__file__).resolve().parent
RECIPES = json.loads((ROOT / 'catalog.json').read_text())['recipes']
MEALS = ('Breakfast', 'Lunch', 'Dinner')
ORIGINS = {
    'http://127.0.0.1:8790', 'http://localhost:8790',
    'https://appassets.androidplatform.net',
    *filter(None, os.environ.get('NGNC_ORIGINS', '').split(',')),
}
TOKEN = os.environ.get('NGNC_TOKEN', '')
SLOT = threading.BoundedSemaphore(2)
PUBLIC_FILES = {'/', '/index.html', '/style.css', '/app.js', '/catalog.json'}


def diet_allows(recipe, diet):
    if diet == 'any':
        return True
    if diet == 'vegan':
        return recipe['diet'] == 'vegan'
    if diet == 'vegetarian':
        return recipe['diet'] in ('vegan', 'vegetarian')
    if diet == 'pescatarian':
        return recipe['diet'] in ('vegan', 'vegetarian', 'fish')
    return False


def recipe_pools(prefs):
    diet, speed, dairy = prefs.get('diet'), prefs.get('speed'), prefs.get('dairy')
    profile = prefs.get('profile', 'coeliac')
    store = prefs.get('store', 'Tesco Ireland')
    stores = ('Aldi Ireland', 'Lidl Ireland', 'Dunnes Stores', 'Marks & Spencer Ireland',
              'Tesco Ireland', 'SuperValu Ireland')
    if (diet not in ('any', 'vegetarian', 'pescatarian', 'vegan')
            or speed not in ('simple', 'quick')
            or profile not in ('coeliac', 'sensitivity') or store not in stores
            or type(dairy) is not bool or type(prefs.get('people')) is not int
            or not 1 <= prefs['people'] <= 8):
        raise ValueError('Invalid meal preferences')
    return [[{'id': r['id'], 'name': r['name'], 'minutes': r['minutes']}
             for r in RECIPES if r['meal'] == meal
             and diet_allows(r, diet)
             and (not dairy or not r['dairy']) and (speed != 'quick' or r['minutes'] <= 30)]
            for meal in MEALS]

def choose_plan(pools):
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        raise RuntimeError('OPENAI_API_KEY is missing')
    payload = {
        'model': os.environ.get('OPENAI_MODEL', 'gpt-5-mini'),
        'store': False,
        'instructions': ('Pick a varied seven-day plan from the supplied recipe pools. '
                         'Return one JSON object with key plan, an array of seven arrays, '
                         'each with three recipe ID strings in breakfast, lunch, dinner order. '
                         'Use only IDs from the corresponding pool. Repeat a recipe only when '
                         'needed. Do not add recipes, ingredients, branding or dietary advice.'),
        'input': json.dumps(dict(zip(MEALS, pools))),
        'text': {'format': {'type': 'json_object'}},
        'max_output_tokens': 1700,
    }
    request = Request('https://api.openai.com/v1/responses', data=json.dumps(payload).encode(),
                      headers={'Authorization': 'Bearer ' + api_key, 'Content-Type': 'application/json'})
    with urlopen(request, timeout=24) as response:
        output = json.load(response)['output']
    contents = [item['text'] for message in output if message.get('type') == 'message'
                for item in message.get('content', []) if item.get('type') == 'output_text']
    plan = json.loads(''.join(contents))['plan']
    choices = [{r['id'] for r in pool} for pool in pools]
    if not (isinstance(plan, list) and len(plan) == 7 and all(
        isinstance(day, list) and len(day) == 3 and all(isinstance(id, str) and id in choices[i]
                                                       for i, id in enumerate(day))
        for day in plan
    )):
        raise ValueError('AI returned unknown recipes')
    return plan


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        origin = self.headers.get('Origin')
        if origin in ORIGINS and self.path == '/plan':
            self.send_header('Access-Control-Allow-Origin', origin)
            self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
            self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
            self.send_header('Vary', 'Origin')
        self.send_header('X-Content-Type-Options', 'nosniff')
        super().end_headers()

    def do_GET(self):
        if self.path not in PUBLIC_FILES:
            return self.send_error(404)
        return super().do_GET()

    def do_HEAD(self):
        if self.path not in PUBLIC_FILES:
            return self.send_error(404)
        return super().do_HEAD()

    def do_OPTIONS(self):
        if self.path != '/plan' or self.headers.get('Origin') not in ORIGINS:
            return self.send_error(403)
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        origin = self.headers.get('Origin')
        if self.path != '/plan' or origin not in ORIGINS:
            return self.send_error(403)
        if TOKEN:
            if not hmac.compare_digest(self.headers.get('Authorization', '').encode(), ('Bearer ' + TOKEN).encode()):
                return self.send_error(401)
        elif (origin not in {'http://127.0.0.1:8790', 'http://localhost:8790'}
              or self.headers.get('Host') not in {'127.0.0.1:8790', 'localhost:8790'}):
            return self.send_error(401)
        try:
            self.connection.settimeout(5)
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size < 1024:
                return self.send_error(413)
            pools = recipe_pools(json.loads(self.rfile.read(size)))
        except (ValueError, AttributeError, OSError):
            return self.send_error(400)
        if not SLOT.acquire(blocking=False):
            return self.send_error(429)
        try:
            data = json.dumps({'plan': choose_plan(pools)}).encode()
        except (OSError, RuntimeError, KeyError, TypeError, ValueError):
            return self.send_error(502, 'The AI planner could not generate a valid plan')
        finally:
            SLOT.release()
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    print('Open http://127.0.0.1:8790', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8790), Handler).serve_forever()
