# row_lit.py: no picture opened. From row_own.py's dumps (the three thirds). A MEND of the measure row_along.py and row_runs.py use:
# they call a column thread where its red less blue lies over the middle of the row's 10th and 90th percentiles. Red less blue is
# a difference, so it falls with the light; on a cuff whose light changes along the hem the columns in shade read as "gap".
# Here each column is read against the cloth beside the row IN THE SAME COLUMN (the median 0.030 to 0.050 W off the top, on the side
# away from the hem alone: on the hem's side that band reaches the copies' pale rim under their first row):
#   k = luma at the top line over that cloth's luma;  c = (the row's reddest within 0.0075 W of the top, less that cloth's red less
#   blue) over that cloth's luma (a part of the light, so it does not fall with it).
# A column is thread where c is over half the row's 90th percentile of c. Runs as row_runs.py counts them.
# First print: how the light runs along each stretch (the cloth's luma, column by column, least over greatest).
import json, numpy as np
T = '/tmp/wp/thr2'; rows = []
def runs(on):
    e = np.flatnonzero(np.diff(on.astype(int))) + 1; b = np.concatenate([[0], e, [len(on)]]); R = [(bool(on[b[i]]), int(b[i + 1] - b[i])) for i in range(len(b) - 1)]
    return [n for v, n in R[1:-1] if v], [n for v, n in R[1:-1] if not v]
md = lambda v: float(np.median(v)) if len(v) else float('nan')
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        alu, acl, acr, arx, arb = (np.array(r[k]) for k in ('alu', 'acf', 'acrf', 'arx', 'arb')); k = alu / acl; c = (arx - acr) / (acl * r['cuff'])
        on = c > 0.5 * np.percentile(c, 90); p = np.percentile(arb, [10, 90]); old = arb > (p[0] + p[1]) / 2; a, b = runs(on); z = k - np.convolve(np.pad(k, 6, 'edge'), np.ones(13) / 13, 'valid'); ac = [float(np.dot(z[:-j], z[j:]) / (np.linalg.norm(z[:-j]) * np.linalg.norm(z[j:]) + 1e-9)) for j in range(1, min(30, len(z) // 2))]
        pk = [j + 1 for j in range(1, len(ac) - 1) if ac[j] > ac[j - 1] and ac[j] >= ac[j + 1] and ac[j] > 0]; rp = pk[0] if pk else 0; lk = ac[rp - 1] if rp else 0.0; dk = k < 0.85 * np.median(k); da, db = runs(~dk); sm = np.convolve(acl, np.ones(9) / 9, 'valid') if len(acl) >= 9 else acl
        rows.append(dict(st=st, ours=ours, name=r['name'], px=len(alu), W=r['W'], light=float(sm.min() / sm.max()), share=float(on.mean()), old=float(old.mean()), agree=float((on == old).mean()),
                         kon=md(k[on]), koff=md(k[~on]), k10=float(np.percentile(k, 10)), k50=float(np.median(k)), c90=float(np.percentile(c, 90)), a=a, b=b, rp=rp, lk=lk, dshare=float(dk.mean()), dlen=md(db), dn=len(db), k1050=float(np.percentile(k, 10) / np.median(k)), pat=''.join('#' if v else '.' for v in on)))
def show(title, R):
    print(title)
    for r in R:
        print('   %-34s %3d px | the cloth\'s luma along the stretch, least over greatest %.2f | thread %.2f of the length (the old way %.2f; the two agree on %.2f of the columns) | luma over the cloth in the same column: on the thread %.2f, off it %.2f, 10th %.2f, median %.2f | the thread\'s red over the cloth\'s luma, 90th %.3f | %2d thread runs, median %4.1f px; %2d gaps, median %4.1f px | luma along the row: 10th over median %.2f; columns under 0.85 of the median %.2f of the length in %2d dips, median %3.1f px; repeat %2d px = %.4f W (likeness %.2f)'
              % (r['name'][:34], r['px'], r['light'], r['share'], r['old'], r['agree'], r['kon'], r['koff'], r['k10'], r['k50'], r['c90'], len(r['a']), md(r['a']), len(r['b']), md(r['b']), r['k1050'], r['dshare'], r['dn'], r['dlen'], r['rp'], r['rp'] / r['W'], r['lk']))
        print('      ' + r['pat'])
    g = lambda k: '%.2f to %.2f' % (np.nanmin([r[k] for r in R]), np.nanmax([r[k] for r in R])); A = [md(r['a']) for r in R]; B = [md(r['b']) for r in R]
    print('   in all (%d): light %s | thread %s of the length | on the thread %s, off it %s, 10th %s, median %s | 90th red %.3f to %.3f | thread runs %.1f to %.1f px, gaps %.1f to %.1f px; rows unbroken (no gap inside) %d; rows with 4 gaps or more %d | 10th over median %s; dips\' share %s; repeat (likeness 0.30 or more, %d rows) %s W'
          % (len(R), g('light'), g('share'), g('kon'), g('koff'), g('k10'), g('k50'), min(r['c90'] for r in R), max(r['c90'] for r in R), np.nanmin(A), np.nanmax(A), np.nanmin(B), np.nanmax(B), sum(len(r['b']) == 0 for r in R), sum(len(r['b']) >= 4 for r in R), g('k1050'), g('dshare'), sum(r['lk'] >= 0.30 for r in R), ('%.4f to %.4f' % (min(r['rp'] / r['W'] for r in R if r['lk'] >= 0.30), max(r['rp'] / r['W'] for r in R if r['lk'] >= 0.30))) if any(r['lk'] >= 0.30 for r in R) else 'none'))
for k in ('H3', 'H4', 'H5'): show('the copies, %s (three thirds)' % k, [r for r in rows if not r['ours'] and r['name'].startswith(k)])
show('the copies in all', [r for r in rows if not r['ours']])
for tier in ('rough', 'film'): show('ours, %s (the thirds read)' % tier, [r for r in rows if r['ours'] and tier in r['name']])
show('ours in all', [r for r in rows if r['ours']])
