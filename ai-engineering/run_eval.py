"""Run a fixture against local Ollama and export evidence plus a browser-compatible comparison."""
import argparse
import json
import time
from pathlib import Path
from urllib.request import Request, urlopen

ENDPOINT = 'http://127.0.0.1:11434/api/chat'


def call(model, messages):
    body = json.dumps({'model': model, 'messages': messages, 'stream': False,
                       'options': {'temperature': 0}}).encode()
    start = time.monotonic()
    request = Request(ENDPOINT, data=body, headers={'Content-Type': 'application/json'})
    with urlopen(request, timeout=180) as response:
        data = json.load(response)
    return {'answer': data['message']['content'],
            'ms': round((time.monotonic() - start) * 1000),
            'input': data.get('prompt_eval_count'), 'output': data.get('eval_count')}


def score(case, answer):
    normalized = answer.casefold().strip()
    if 'exact' in case:
        return normalized == case['exact'].casefold().strip()
    return (all(term.casefold() in normalized for term in case.get('contains', []))
            and not any(term.casefold() in normalized for term in case.get('excludes', [])))


def run(cases, baseline, candidate):
    comparison = []
    evidence = []
    for case in cases:
        outcomes = {}
        for role, model in [('baseline', baseline), ('candidate', candidate)]:
            output = call(model, case['messages'])
            outcomes[role] = score(case, output['answer'])
            evidence.append({'case': case['id'], 'role': role, 'model': model,
                             'passed': outcomes[role], **output})
        comparison.append({'case': case['id'], **outcomes})
    return {'comparison': comparison, 'evidence': evidence}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', required=True)
    parser.add_argument('--candidate', required=True)
    parser.add_argument('--cases', type=Path, default=Path('cases.example.json'))
    parser.add_argument('--output', type=Path, default=Path('eval-report.json'))
    args = parser.parse_args()
    cases = json.loads(args.cases.read_text())
    if not cases or len({case['id'] for case in cases}) != len(cases):
        parser.error('Provide at least one case with unique IDs.')
    report = run(cases, args.baseline, args.candidate)
    temporary = args.output.with_suffix(args.output.suffix + '.tmp')
    temporary.write_text(json.dumps(report, indent=2) + '\n')
    temporary.replace(args.output)
    print(f"Ran {len(cases)} cases on both models. Report: {args.output}")
