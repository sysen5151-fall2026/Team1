"""Chapter 13 INT.5 browser check: drives integration/buyer.html in headless Chrome.

Usage: python3 scripts/browser_ch13.py  (needs Python Playwright and Chrome; writes docs/evidence/ch13-browser.json and screenshots)
The model is a test double (tests/fixtures/fake-ollama.cjs) so the three model outcomes are repeatable.
"""
import json, os, subprocess, sys, time, datetime, urllib.request
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EVID = os.path.join(ROOT, 'docs', 'evidence')
GOOD = 'Your asking price of $25,995 is within the middle half of 44 comparable historical asking prices, $22,950 to $27,000; these are asking prices, not sale prices.'
WRONG = 'Comparable Camry SE listings sold for $31,500, so this is a guaranteed bargain.'
CASES = [
    ('model-accepted', GOOD, {}, 'accepted'),
    ('model-wrong-output', WRONG, {}, 'rejected'),
    ('model-unavailable', None, {}, 'unavailable'),
    ('empty-profile', GOOD, {'make': '', 'model': '', 'year': '', 'mileage': '', 'askingPrice': ''}, 'skipped'),
    ('out-of-scope-camry', GOOD, {'model': 'Camry'}, 'skipped'),
]

def wait(url):
    for _ in range(100):
        try: urllib.request.urlopen(url, timeout=1); return
        except Exception: time.sleep(0.1)
    raise RuntimeError('not reachable: ' + url)

def main():
    records = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chrome')
        for name, text, fields, expected in CASES:
            procs = []
            env = dict(os.environ, CARFAIR_PORT='8765', CARFAIR_OLLAMA_URL='http://127.0.0.1:11555', CARFAIR_MODEL_TIMEOUT_MS='2000')
            if text is not None:
                procs.append(subprocess.Popen(['node', 'tests/fixtures/fake-ollama.cjs'], cwd=ROOT, env=dict(env, FAKE_OLLAMA_TEXT=text)))
            procs.append(subprocess.Popen(['node', 'integration/server.cjs'], cwd=ROOT, env=env, stdout=subprocess.DEVNULL))
            try:
                wait('http://127.0.0.1:8765/api/v1/health')
                page = browser.new_page(viewport={'width': 1280, 'height': 1100})
                page.goto('http://127.0.0.1:8765/')
                for k, v in fields.items(): page.fill(f'[name={k}]', v)
                page.click('button')
                page.wait_for_function("document.querySelector('#result').innerText.includes('Model status')")
                body = page.inner_text('#result')
                shot = f'ch13-browser-{name}.png'
                page.screenshot(path=os.path.join(EVID, shot), full_page=True)
                model_status = body.split('Model status')[1].strip().split()[0]
                rec = {'case': name, 'expectedModelStatus': expected, 'observedModelStatus': model_status,
                       'rangeShown': '$22,950 to $27,000' in body, 'requestIdShown': 'CF-' in body,
                       'wrongTextVisible': WRONG in body, 'textExcerpt': body[:400], 'screenshot': shot}
                rec['passed'] = (model_status == expected and not rec['wrongTextVisible'] and rec['requestIdShown']
                                 and rec['rangeShown'] == (expected in ('accepted', 'rejected', 'unavailable')))
                records.append(rec)
                page.close()
            finally:
                for pr in procs: pr.terminate(); pr.wait()
        version = browser.version
        browser.close()
    out = {'recordedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'command': 'python3 scripts/browser_ch13.py',
           'browser': 'Chrome ' + version + ' (headless, Playwright)', 'node': subprocess.run(['node', '--version'], capture_output=True, text=True).stdout.strip(),
           'model': 'tests/fixtures/fake-ollama.cjs test double (real-model run recorded separately)', 'results': records}
    json.dump(out, open(os.path.join(EVID, 'ch13-browser.json'), 'w'), indent=2)
    for r in records: print(r['case'], r['observedModelStatus'], 'PASS' if r['passed'] else 'FAIL')
    sys.exit(0 if all(r['passed'] for r in records) else 1)

main()
