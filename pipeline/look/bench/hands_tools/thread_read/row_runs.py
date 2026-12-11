# row_runs.py: no picture opened. From row_own.py's dumps (the three thirds): each row read ALONG its top line, column by column
# (1 px), as row_along.py reads it: a column is thread where its red less blue lies over the middle of the row's 10th and 90th
# percentiles. Here the RUNS: the lengths of the unbroken thread stretches and of the gaps between them (runs that touch the
# stretch's ends are left out), in px, in parts of W and of the twin rows' gap.
# Control: the thread's share of the length must come back as row_along.py and row_ends.py print it.
import json, numpy as np
T = '/tmp/wp/thr2'; rows = []
def runs(on):
    e = np.flatnonzero(np.diff(on.astype(int))) + 1; b = np.concatenate([[0], e, [len(on)]]); R = [(bool(on[b[i]]), int(b[i + 1] - b[i])) for i in range(len(b) - 1)]
    return [n for v, n in R[1:-1] if v], [n for v, n in R[1:-1] if not v]
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    D = json.load(open('%s/%s' % (T, f))); twin = {}
    for r in D:
        if np.isfinite(r['gap_px']): twin[r['name']] = r['gap_px']
    for r in D:
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        arb = np.array(r['arb']); p = np.percentile(arb, [10, 90]); on = arb > (p[0] + p[1]) / 2; a, b = runs(on)
        rows.append(dict(st=st, ours=ours, name=r['name'], px=len(arb), W=r['W'], twin=twin.get(r['name'], float('nan')), share=float(on.mean()), a=a, b=b))
md = lambda v: float(np.median(v)) if len(v) else float('nan')
def show(title, R):
    print(title)
    for r in R:
        A, B = md(r['a']), md(r['b'])
        print('   %-34s %3d px | thread %.2f of the length | %2d thread runs, median %4.1f px (%4.1f to %4.1f quartiles) | %2d gaps, median %4.1f px | a stitch with its gap %4.1f px = %.4f W = %.2f of the twin gap | the gap %.4f W, %.2f of the stitch with its gap'
              % (r['name'][:34], r['px'], r['share'], len(r['a']), A, *(np.percentile(r['a'], [25, 75]) if r['a'] else (np.nan, np.nan)), len(r['b']), B, A + B, (A + B) / r['W'], (A + B) / r['twin'], B / r['W'], B / (A + B)))
    if R:
        g = lambda f: '%.4f to %.4f' % (np.nanmin([f(r) for r in R]), np.nanmax([f(r) for r in R])); h = lambda f: '%.1f to %.1f' % (np.nanmin([f(r) for r in R]), np.nanmax([f(r) for r in R]))
        print('   in all (%d): thread run %s px = %s W | gap %s px = %s W | stitch with gap %s px = %s W | the gap\'s part of it %s'
              % (len(R), h(lambda r: md(r['a'])), g(lambda r: md(r['a']) / r['W']), h(lambda r: md(r['b'])), g(lambda r: md(r['b']) / r['W']), h(lambda r: md(r['a']) + md(r['b'])), g(lambda r: (md(r['a']) + md(r['b'])) / r['W']),
                 '%.2f to %.2f' % (np.nanmin([md(r['b']) / (md(r['a']) + md(r['b'])) for r in R]), np.nanmax([md(r['b']) / (md(r['a']) + md(r['b'])) for r in R]))))
for k in ('H3', 'H4', 'H5'): show('the copies, %s (all thirds)' % k, [r for r in rows if not r['ours'] and r['name'].startswith(k)])
show('the copies, all 24', [r for r in rows if not r['ours']][:0]); R = [r for r in rows if not r['ours']]; show('the copies in all', []) 
for tier in ('rough', 'film'): show('ours, %s (all thirds read)' % tier, [r for r in rows if r['ours'] and tier in r['name']])
