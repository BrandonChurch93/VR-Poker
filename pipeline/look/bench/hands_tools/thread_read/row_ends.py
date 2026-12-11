# row_ends.py: no picture opened. From row_own.py's dumps for the three thirds of each hem line (row_prof.json the middle,
# row_prof_first.json, row_prof_last.json): each row's top, its darker flank and its gaps along the top line, each over the
# CLOTH BESIDE THE ROW ITSELF (the median of the across profile 0.030 to 0.050 W off the top, both sides), so a stretch whose
# recorded cuff luma is taken in shade or in light reads on the same footing as the middles.
# The copies: "the same at its top to 0.5 px" (the row as the median along the hem's walked stretch). Ours: "own line ..., as laid".
import json, numpy as np
T = '/tmp/wp/thr2'; rows = []
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        t, lu, W = np.array(r['t']), np.array(r['lu']), r['W']; a = np.abs(t)
        cl = float(np.median(lu[(a >= 0.030 * W) & (a <= 0.050 * W)])); top = float(np.interp(0.0, t[np.argsort(t)], lu[np.argsort(t)]))
        near = (a >= 0.005 * W - 0.26) & (a <= 0.020 * W + 0.26); hs, fs = float(lu[near & (t > 0)].min()), float(lu[near & (t < 0)].min())
        alu, arb = np.array(r['alu']), np.array(r['arb']); p = np.percentile(arb, [10, 90]); on = arb > (p[0] + p[1]) / 2
        rows.append(dict(st=st, ours=ours, name=r['name'], tag=r['tag'], px=len(alu), cuff_cl=cl, top=top / cl, hs=hs / cl, fs=fs / cl, on=float(on.mean()), rbq=p,
                         lon=float(np.median(alu[on])) / cl if on.any() else float('nan'), loff=float(np.median(alu[~on])) / cl if (~on).any() else float('nan')))
def show(title, pick):
    R = [r for r in rows if pick(r)]; print(title)
    for r in R:
        print('   %-34s %-24s %3d px | cloth beside the row %.2f of the recorded cuff | over that cloth: top %.2f, hem side least %.2f, far side least %.2f | along: red less blue 10th %+3.0f, 90th %+3.0f; thread %.2f of the length; luma on the thread %.2f, in the gaps %.2f'
              % (r['name'][:34], r['tag'][:24], r['px'], r['cuff_cl'], r['top'], r['hs'], r['fs'], r['rbq'][0], r['rbq'][1], r['on'], r['lon'], r['loff']))
    if R:
        g = lambda k: '%.2f to %.2f' % (np.nanmin([r[k] for r in R]), np.nanmax([r[k] for r in R]))
        print('   in all (%d): cloth %s | top %s | lesser flank %.2f to %.2f | thread %s of the length | on the thread %s | in the gaps %s'
              % (len(R), g('cuff_cl'), g('top'), min(min(r['hs'], r['fs']) for r in R), max(min(r['hs'], r['fs']) for r in R), g('on'), g('lon'), g('loff')))
for st in ('middle', 'first', 'last'):
    show('the copies, %s third' % st, lambda r: not r['ours'] and r['st'] == st)
    show('ours, %s third' % st, lambda r: r['ours'] and r['st'] == st)
