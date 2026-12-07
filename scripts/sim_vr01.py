"""A10: Monte Carlo of the Chapter 10 platform actions for VR01 (plan: docs/ch14-analysis-plan.md).

Executes the Normal duration distributions saved on the Innoslate baseline and index-lookup action
diagrams (Modeling and Simulation report, Table 2), platform actions only (B1 and B8 are buyer time).
Usage: python3 scripts/sim_vr01.py  -> docs/evidence/ch14-sim-vr01.json
"""
import json, os, platform, datetime
import numpy as np
from scipy import stats

SEED, N, LIMIT_S = 5151, 10_000, 5.0
# (mean s, sd s) per action, as saved in the model
BASELINE = {'B2 P1 validates buyer request': (0.020, 0.005), 'B3 P2.1 forms query': (0.010, 0.002),
            'B4 P2.2 filters snapshot': (0.050, 0.010), 'B5 P2.3 classifies evidence': (0.010, 0.002),
            'B6 P3 assesses asking price': (0.015, 0.003), 'B7 P5 presents price assessment': (0.100, 0.020)}
ALTERNATIVE = {'B2 P1 validates buyer request': (0.020, 0.005), 'B3 P2.1 forms query': (0.010, 0.002),
               'A4 Index module looks up candidates': (0.005, 0.001), 'A5 P2.2 applies remaining filters': (0.015, 0.003),
               'B5 P2.3 classifies evidence': (0.010, 0.002), 'B6 P3 assesses asking price': (0.015, 0.003),
               'B7 P5 presents price assessment': (0.100, 0.020)}
INNOSLATE_CH10_MEAN_MS = {'baseline': 201.1, 'alternative': 176.0}


def run(actions, rng):
    total = np.zeros(N)
    for mean, sd in actions.values():
        total += np.clip(rng.normal(mean, sd, N), 0, None)
    return total


def summarize(name, t):
    k = int((t > LIMIT_S).sum())
    upper = float(stats.beta.ppf(0.95, k + 1, N - k))  # one-sided 95% Clopper-Pearson upper bound
    ms = t * 1000
    ci = stats.t.interval(0.95, N - 1, loc=ms.mean(), scale=stats.sem(ms))
    ref = INNOSLATE_CH10_MEAN_MS[name]
    return {'replications': N, 'exceed5s': k, 'exceedUpper95': upper,
            'meanMs': round(float(ms.mean()), 2), 'mean95CI': [round(float(ci[0]), 2), round(float(ci[1]), 2)],
            'sdMs': round(float(ms.std(ddof=1)), 2), 'p99Ms': round(float(np.percentile(ms, 99)), 2), 'maxMs': round(float(ms.max()), 2),
            'innoslateCh10MeanMs': ref, 'meanWithin10pctOfInnoslate': bool(abs(ms.mean() - ref) / ref <= 0.10),
            'pass': bool(k == 0 and upper < 0.001)}


rng = np.random.default_rng(SEED)
res = {'baseline': summarize('baseline', run(BASELINE, rng)), 'alternative': summarize('alternative', run(ALTERNATIVE, rng))}
out = {'activity': 'A10', 'plan': 'docs/ch14-analysis-plan.md (commit d609a90)', 'recordedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
       'seed': SEED, 'limitSeconds': LIMIT_S, 'environment': {'python': platform.python_version(), 'numpy': np.__version__, 'scipy': __import__('scipy').__version__},
       'distributions': {'baseline': BASELINE, 'alternative': ALTERNATIVE}, 'results': res,
       'verdict': 'PASS' if all(r['pass'] for r in res.values()) and res['baseline']['meanWithin10pctOfInnoslate'] else 'FAIL'}  # validity check applies to the baseline (plan)
path = os.path.join(os.path.dirname(__file__), '..', 'docs', 'evidence', 'ch14-sim-vr01.json')
json.dump(out, open(path, 'w'), indent=2)
print(json.dumps({k: {x: v[x] for x in ('exceed5s', 'exceedUpper95', 'meanMs', 'mean95CI', 'p99Ms', 'maxMs', 'meanWithin10pctOfInnoslate', 'pass')} for k, v in res.items()}, indent=1), out['verdict'])
