from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
import json
import os

HOST = '127.0.0.1:8767'
TONES = ['Use understated dry wit.', 'Use playful sarcasm and banter.',
         'Offer a sharp comedic roast of ideas or consenting users when asked.']


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if (self.path != '/chat' or self.headers.get('Origin') != 'http://' + HOST
                or self.headers.get('Host') != HOST):
            return self.send_error(403)
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= 600000:
                return self.send_error(413)
            data = json.loads(self.rfile.read(length))
            tone, messages = data['tone'], data['messages']
            if type(tone) is not int or not 0 <= tone < len(TONES) or not 1 <= len(messages) <= 11:
                return self.send_error(400)
            for i, message in enumerate(messages):
                if (message['role'] != ('user' if i % 2 == 0 else 'assistant')
                        or not isinstance(message['content'], str)):
                    return self.send_error(400)
            if len(messages) % 2 == 0:
                return self.send_error(400)
            clean = [{k: m[k] for k in ('role', 'content')} for m in messages]
        except (ValueError, TypeError, KeyError):
            return self.send_error(400)
        system = TONES[tone] + ' Answer the actual question. Keep humour proportionate. Avoid slurs, threats and targeted harassment.'
        request = Request('http://127.0.0.1:11434/api/chat', headers={'Content-Type': 'application/json'},
                          data=json.dumps({'model': os.getenv('HOT_TAKE_MODEL', 'gemma3:4b'), 'stream': False,
                                           'messages': [{'role': 'system', 'content': system}, *clean]}).encode())
        try:
            with urlopen(request, timeout=120) as upstream:
                reply = json.load(upstream)['message']['content'].encode()
        except (OSError, ValueError, KeyError, TypeError):
            return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type', 'text/plain; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(reply)


if __name__ == '__main__':
    handler = partial(Handler, directory=str(Path(__file__).resolve().parent))
    print('Open http://' + HOST, flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8767), handler).serve_forever()
