# row_t1like.py: no picture opened. From row_own.py's dumps (the three thirds). NOT bar (T1) read again: (T1) is read in a box by
# thread_colour_bars.py and its recorded numbers are not touched here. This asks one thing of (T1)'s WAY of reading (the thread is
# the 3 in 100 px with the highest red less blue, the cloth the median of all the px taken): how far can the light's change along a
# cuff move such a number? On each row's own top line:
#   A  the luma of the 3 in 100 columns with the highest red less blue (at least 3 columns), over the median of the cloth beside
#      the row along the whole stretch          (thread picked by a difference, cloth taken over the lit and the shaded part alike)
#   B  the same columns, each over the cloth in its own column  (the light out)
#   C  where those columns lie: the cloth's luma in their columns over the stretch's median cloth (1.00 = picked evenly)
import json, numpy as np
T = '/tmp/wp/thr2'; rows = []
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        alu, acf, arb = (np.array(r[k]) for k in ('alu', 'acf', 'arb')); n = max(3, int(round(0.03 * len(arb)))); pick = np.argsort(arb)[-n:]
        rows.append(dict(st=st, ours=ours, name=r['name'], n=n, px=len(arb), A=float(np.median(alu[pick]) / np.median(acf)), B=float(np.median(alu[pick] / acf[pick])), C=float(np.median(acf[pick]) / np.median(acf))))
def show(title, R):
    print(title)
    for r in R: print('   %-34s %-6s %3d px, %d columns | A %.2f | B %.2f | C %.2f | A over B %.2f' % (r['name'][:34], r['st'], r['px'], r['n'], r['A'], r['B'], r['C'], r['A'] / r['B']))
    g = lambda f: '%.2f to %.2f (median %.2f)' % (min(f(r) for r in R), max(f(r) for r in R), float(np.median([f(r) for r in R])))
    print('   in all (%d): A %s | B %s | C %s | A over B %s; rows with A over B at 1.10 or more: %d' % (len(R), g(lambda r: r['A']), g(lambda r: r['B']), g(lambda r: r['C']), g(lambda r: r['A'] / r['B']), sum(r['A'] / r['B'] >= 1.10 for r in R)))
for k in ('H3', 'H4', 'H5'): show('the copies, ' + k, [r for r in rows if not r['ours'] and r['name'].startswith(k)])
show('the copies in all', [r for r in rows if not r['ours']])
for tier in ('rough', 'film'): show('ours, ' + tier, [r for r in rows if r['ours'] and tier in r['name']])
show('ours in all', [r for r in rows if r['ours']])
