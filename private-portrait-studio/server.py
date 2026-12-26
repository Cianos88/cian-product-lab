import base64
import json
import mimetypes
import os
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from uuid import uuid4

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:8770'
COMFY = 'http://127.0.0.1:8188'
OUTPUTS = {'photo': {'.png', '.jpg', '.jpeg', '.webp'}, 'video': {'.mp4', '.webm'}}


def request(path, data=None, content_type='application/json'):
    req = Request(COMFY + path, data=data, headers={'Content-Type': content_type})
    with urlopen(req, timeout=60) as response:
        return response.read()


def substitute(value, image, prompt):
    if isinstance(value, dict):
        return {key: substitute(item, image, prompt) for key, item in value.items()}
    if isinstance(value, list):
        return [substitute(item, image, prompt) for item in value]
    if value == '$IMAGE':
        return image
    if value == '$PROMPT':
        return prompt
    return value


def generate(item):
    mode = item['mode']
    if mode not in OUTPUTS:
        raise ValueError('Choose Photo or Video.')
    workflow_path = ROOT / f'{mode}-workflow.json'
    use_builtin = mode == 'photo' and os.environ.get('PORTRAIT_PHOTO_MODEL') == 'pix2pix'
    if not use_builtin and not workflow_path.exists():
        raise ValueError(f'Missing {workflow_path.name}. Install the local workflow before generating.')
    raw_workflow = workflow_path.read_text() if not use_builtin else '\"$IMAGE\" \"$PROMPT\"'
    if '"$IMAGE"' not in raw_workflow or '"$PROMPT"' not in raw_workflow:
        raise ValueError('The workflow needs $IMAGE and $PROMPT inputs.')
    workflow = json.loads(raw_workflow) if not use_builtin else None
    prompt = item['prompt'].strip()
    if not 0 < len(prompt) <= 3000:
        raise ValueError('Enter an edit description.')
    image = base64.b64decode(item['image'], validate=True)
    if image.startswith(b'\x89PNG\r\n\x1a\n'):
        suffix = '.png'
    elif image.startswith(b'\xff\xd8'):
        suffix = '.jpg'
    elif image[:4] == b'RIFF' and image[8:12] == b'WEBP':
        suffix = '.webp'
    else:
        raise ValueError('Choose a PNG, JPEG or WebP photo.')
    if use_builtin:
        from local_photo import edit_photo
        mask = base64.b64decode(item['mask'], validate=True) if item.get('mask') else None
        return edit_photo(image, prompt, mask)
    boundary = uuid4().hex
    name = boundary + suffix
    header = f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: application/octet-stream\r\n\r\n'
    uploaded = json.loads(request('/upload/image', header.encode() + image + f'\r\n--{boundary}--\r\n'.encode(),
                                  f'multipart/form-data; boundary={boundary}'))
    image_path = '/'.join(filter(None, [uploaded.get('subfolder'), uploaded['name']]))
    task = {'prompt': substitute(workflow, image_path, prompt)}
    job = json.loads(request('/prompt', json.dumps(task).encode()))['prompt_id']
    deadline = time.monotonic() + 900
    while time.monotonic() < deadline:
        run = json.loads(request('/history/' + job))
        if job in run:
            entry = run[job]
            for output in entry.get('outputs', {}).values():
                for group in ('images','gifs','videos'):
                    for media in output.get(group, []):
                        filename = Path(media['filename']).name
                        if Path(filename).suffix.lower() in OUTPUTS[mode]:
                            query = urlencode({key: media.get(key, '') for key in ('filename','subfolder','type')})
                            return filename, request('/view?' + query)
            raise ValueError('The workflow finished without a downloadable result of the selected type.')
        time.sleep(2)
    raise ValueError('The model did not finish within 15 minutes. Check the local queue.')


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != '/generate' or self.headers.get('Origin') != 'http://' + HOST or self.headers.get('Host') != HOST:
            return self.send_error(403)
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 17000000:
                return self.send_error(413)
            filename, payload = generate(json.loads(self.rfile.read(size)))
            status = 200
        except ValueError as error:
            status, payload = 400, str(error).encode()
        except (OSError, KeyError, TypeError, ImportError, RuntimeError):
            status, payload = 502, b'Check that local ComfyUI is running and the workflow and model are installed.'
        self.send_response(status)
        self.send_header('Content-Type', (mimetypes.guess_type(filename)[0] or 'application/octet-stream') if status == 200 else 'text/plain; charset=utf-8')
        if status == 200:
            self.send_header('X-Output-Name', filename.encode('ascii', 'ignore').decode().replace('\r', '').replace('\n', ''))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(payload)


if __name__ == '__main__':
    print(f'Open http://{HOST}/generate.html', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 8770), partial(Handler, directory=str(ROOT))).serve_forever()
