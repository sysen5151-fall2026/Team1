"""A09: Week 4 acceptance criteria, run against the browser prototype (plan: docs/ch14-analysis-plan.md).

The 19 criteria are quoted verbatim from SPEC.md at commit 62b7672 (Milestone 1, 5 October 2026).
Expected values are computed here from the bundled snapshot and the documented rules (SPEC-FR-02..05),
independently of app/core.js. Needs Python Playwright with Chrome.
Usage: python3 scripts/week4_acceptance.py  -> docs/evidence/ch14-week4-acceptance.json
"""
import datetime, functools, http.server, json, os, re, statistics, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'app')
PROFILE = dict(year=2020, make='Toyota', model='Camry SE', mileage=45000, askingPrice=25000)   # Milestone 1 demonstration profile
SECOND = dict(year=2020, make='Toyota', model='Camry LE', mileage=40000, askingPrice=23500)

# ---- independent oracle (SPEC-FR-02 to SPEC-FR-05) ----
src = open(os.path.join(APP, 'data', 'cars-data.js'), encoding='utf-8').read()
RECORDS = json.loads(re.search(r'window\.CARFAIR_DATA=(\[.*?\]);', src, re.S).group(1))
def quartile(sorted_prices, q):  # documented convention: linear interpolation between closest ranks
    x = (len(sorted_prices) - 1) * q; i = int(x)
    nxt = sorted_prices[i + 1] if i + 1 < len(sorted_prices) else sorted_prices[i]
    return sorted_prices[i] + (x - i) * (nxt - sorted_prices[i])
def expected(p):
    m = [r for r in RECORDS if r['manufacturer'] == p['make'] and r['model'] == p['model']
         and abs(r['year'] - p['year']) <= 2 and abs(r['mileage'] - p['mileage']) <= 30000]
    prices = sorted(r['price'] for r in m)
    low, high = round(quartile(prices, .25) / 50) * 50, round(quartile(prices, .75) / 50) * 50
    cls = 'Below' if p['askingPrice'] < low else 'Above' if p['askingPrice'] > high else 'Within'
    return dict(matches=m, total=len(m), low=low, high=high, classification=cls)
EXP = expected(PROFILE)

def money(n): return '$' + format(round(n), ',')

# ---- browser ----
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=APP))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_address[1]}/'

def fill(page, prefix, p, fuel=''):
    page.fill(f'#{prefix}-year', str(p['year']))
    page.select_option(f'#{prefix}-make', p['make'])
    page.select_option(f'#{prefix}-model', p['model'])
    page.fill(f'#{prefix}-mileage', str(p['mileage']))
    page.select_option(f'#{prefix}-region', 'US-national')
    page.fill(f'#{prefix}-askingPrice', str(p['askingPrice']))
    page.select_option(f'#{prefix}-fuelType', fuel)

results = []
def check(story, criterion, passed, observed, disposition=''):
    results.append(dict(story=story, criterion=criterion, passed=bool(passed), observed=observed, disposition=disposition))

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    page = browser.new_page(viewport={'width': 1366, 'height': 900})
    page.goto(URL); page.wait_for_selector('#buyer-year')

    # StR-BUY-01
    fill(page, 'buyer', PROFILE)
    readback = {k: page.input_value(f'#buyer-{k}') for k in ('year', 'make', 'model', 'mileage', 'region', 'askingPrice')}
    ok = readback == {'year': '2020', 'make': 'Toyota', 'model': 'Camry SE', 'mileage': '45000', 'region': 'US-national', 'askingPrice': '25000'}
    check('StR-BUY-01', 'Each required field can be entered or selected.', ok, readback)
    fuel_default = page.eval_on_selector('#buyer-fuelType', 'e => [e.value, e.options[e.selectedIndex].text]')
    page.click('#buyerForm button[type=submit]'); page.wait_for_function("document.querySelector('#buyerResult').innerText.length > 50")
    result = page.inner_text('#buyerResult')
    # innerText applies CSS text-transform, so labels are compared case-insensitively (run 1 script defect, fixed 7 Dec)
    supported = 'comparable listing-price range' in result.lower()
    check('StR-BUY-01', 'Fuel type can be left unrestricted.', fuel_default == ['', 'Any fuel type'] and supported,
          {'defaultOption': fuel_default, 'supportedResultWithAnyFuel': supported})
    summary = f"2020 Toyota Camry SE · 45,000 miles · asking $25,000"
    check('StR-BUY-01', 'The submitted profile is reflected in the resulting vehicle summary.', summary in result, {'expectedSummary': summary})

    # StR-BUY-02
    rng = f"{money(EXP['low'])} – {money(EXP['high'])}"
    check('StR-BUY-02', 'The result includes lower and upper price bounds in USD.', rng in result, {'expectedRange': rng})
    cls = re.search(r'(Below|Within|Above) listing range', result)
    check('StR-BUY-02', 'The asking-price assessment agrees with the displayed bounds.', bool(cls) and cls.group(1) == EXP['classification'],
          {'shown': cls.group(0) if cls else None, 'expected': EXP['classification'] + ' listing range', 'askingPrice': PROFILE['askingPrice']})
    check('StR-BUY-02', 'The result identifies the number of matching comparable records.', f"all {EXP['total']} matching listings" in result,
          {'expectedTotal': EXP['total']})
    rows = page.eval_on_selector_all('#buyerResult table[aria-label="Supporting comparable listings"] tbody tr', '''rs => rs.map(r => {
        const c = r.querySelectorAll('td'); return {vehicle: c[0].querySelector('b').innerText, id: c[0].querySelector('small').innerText,
        mileage: Number(c[1].innerText.replace(/[^0-9]/g, ''))};})''')
    ids = {r['id'] for r in EXP['matches']}
    bad = [r for r in rows if r['id'] not in ids or abs(int(r['vehicle'][:4]) - 2020) > 2 or abs(r['mileage'] - 45000) > 30000 or 'Camry SE' not in r['vehicle']]
    check('StR-BUY-02', 'Displayed comparable records satisfy the documented selection rules.', rows and not bad and 3 <= len(rows) <= 10,
          {'displayed': len(rows), 'violations': bad})
    sale_claim = re.search(r'(?<!not )(verified sale price|sold for|sale price of)', result, re.I)
    check('StR-BUY-02', 'The result does not imply that historical asking prices are verified sale prices.',
          'Listing prices are not verified transaction prices.' in result and not sale_claim, {'limitationShown': 'Listing prices are not verified transaction prices.' in result})

    # StR-BUY-03 (the result displays ...)
    check('StR-BUY-03', 'The dataset name or source link.', 'Used Cars Dataset by Andrei Novikov' in result, {})
    check('StR-BUY-03', 'The historical data date.', 'April 2023' in result, {})
    check('StR-BUY-03', 'The selection criteria used.', 'Same make/model · ±2 years · ±30,000 miles' in result, {})
    check('StR-BUY-03', 'A statement that listing prices are not verified sale prices.', 'Listing prices are not verified transaction prices.' in result, {})
    in_result = 'appraisal' in result.lower()
    footer = page.inner_text('footer')
    check('StR-BUY-03', 'A statement that the result is not a certified appraisal.', in_result,
          {'inResultPanel': in_result, 'inPageFooter': 'Not a certified appraisal' in footer},
          '' if in_result else 'Not met as written: the statement is in the page footer on every view, not in the result panel. '
          'Later baselines (SRD 1.2.8, PMC2 AC-08) dropped this item; disposition in Section 6 of the report.')

    # StR-BUY-01 invalid input (SPEC-FR-01): missing field, negative mileage, nonpositive price, noninteger year
    cases = {'missing make': dict(PROFILE, make=None), 'negative mileage': dict(PROFILE, mileage=-5),
             'zero asking price': dict(PROFILE, askingPrice=0), 'noninteger year': dict(PROFILE, year=2020.5)}
    obs = {}
    for name, p in cases.items():
        page.goto(URL); page.wait_for_selector('#buyer-year')
        fill(page, 'buyer', dict(p, make=p['make'] or 'Toyota'))
        if p['make'] is None: page.select_option('#buyer-make', '')
        page.click('#buyerForm button[type=submit]'); page.wait_for_timeout(300)
        g, r = page.inner_text('#buyerGuidance'), page.inner_text('#buyerResult')
        obs[name] = {'message': g.strip()[:160], 'rangeShown': 'comparable listing-price range' in r.lower()}
    check('StR-BUY-01', 'Invalid input is handled according to SPEC-FR-01.', all(o['message'] and not o['rangeShown'] for o in obs.values()), obs)

    # StR-BUY-04: comparison
    page.goto(URL); page.wait_for_selector('#buyer-year')
    fill(page, 'buyer', PROFILE); page.click('#buyerForm button[type=submit]'); page.wait_for_selector('#saveCandidateA')
    selectable = page.eval_on_selector_all('#buyerResult table tbody tr', 'rs => rs.filter(r => r.querySelector("input,button,[role=checkbox]")).length')
    check('StR-BUY-04', 'Two distinct returned candidates can be selected.', selectable >= 2,
          {'selectableReturnedRecords': selectable, 'actualFlow': 'save candidate A from the buyer profile, enter candidate B as a second profile'},
          'Not met as written: returned comparable records cannot be selected. SRD 1.1.1 (Accept second vehicle profile) replaced this '
          'Week 4 wording in the System Requirements baseline, and the product compares two buyer profiles. Disposition in Section 6.')
    page.click('#saveCandidateA'); page.wait_for_selector('#comparison-year')
    fill(page, 'comparison', SECOND); page.click('#comparisonForm button[type=submit]')
    page.wait_for_selector('#comparisonOutput table')
    table = page.eval_on_selector_all('#comparisonOutput table tr', '''rs => rs.map(r => [...r.querySelectorAll('th,td')].map(c => ({t: c.innerText, missing: c.classList.contains('missing')})))''')
    head = [c['t'] for c in table[0]]
    check('StR-BUY-04', 'Both candidate identifiers are shown.', 'Candidate A' in head and 'Candidate B' in head, {'header': head})
    rowmap = {r[0]['t']: [c['t'] for c in r[1:]] for r in table[1:]}
    want = {'Vehicle': ['2020 Toyota Camry SE', '2020 Toyota Camry LE'], 'Asking price': ['$25,000', '$23,500'], 'Mileage': ['45,000 miles', '40,000 miles']}
    check('StR-BUY-04', 'Displayed values correspond to the selected records.', all(rowmap.get(k) == v for k, v in want.items()),
          {k: rowmap.get(k) for k in want})
    check('StR-BUY-04', 'The comparison includes listing price, mileage, and available vehicle attributes.',
          all(k in rowmap for k in ('Asking price', 'Mileage', 'Vehicle', 'Source condition flags', 'Comparable listing range')), {'rows': list(rowmap)})
    missing = [c for r in table[1:] for c in r[1:] if c['t'].startswith('Unavailable')]
    check('StR-BUY-04', 'Missing or unknown information is distinguishable from confirmed information.',
          missing and all(c['missing'] for c in missing), {'unavailableCells': len(missing), 'allMarkedMissing': all(c['missing'] for c in missing)})
    chrome = browser.version
    browser.close()
server.shutdown()

order = ['StR-BUY-01', 'StR-BUY-02', 'StR-BUY-03', 'StR-BUY-04']
results.sort(key=lambda r: order.index(r['story']))
passed = sum(r['passed'] for r in results)
out = {'activity': 'A09', 'plan': 'docs/ch14-analysis-plan.md (commit d609a90)', 'criteriaSource': 'SPEC.md at 62b7672 (Milestone 1, 5 Oct 2026)',
       'recordedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'browser': 'Chrome ' + chrome + ' headless, 1366x900',
       'profile': PROFILE, 'oracle': {k: EXP[k] for k in ('total', 'low', 'high', 'classification')},
       'summary': {'criteria': len(results), 'passed': passed, 'failed': len(results) - passed}, 'results': results}
json.dump(out, open(os.path.join(ROOT, 'docs', 'evidence', 'ch14-week4-acceptance.json'), 'w'), indent=2, ensure_ascii=False)
for r in results: print('PASS' if r['passed'] else 'FAIL', r['story'], '-', r['criterion'])
print(out['summary'])
