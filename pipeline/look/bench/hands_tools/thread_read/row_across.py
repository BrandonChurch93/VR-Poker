# row_across.py: no picture opened. From row_own.py's dumps (the three thirds of each hem line). The form ACROSS a row, as
# row_prof.py reads it (the same lines of code), twice:
#   "over the stretch"  the profile across is the median along the stretch, over the stretch's recorded cuff luma (as mailed 7:28 PM)
#   "by column"         each column is first set over its own cloth (the median 0.030 to 0.050 W off the top on the side away from the
#                       hem), then the median along is taken: the light's change along the cuff is out of it
# so it is seen which of the recorded numbers across a row hold the light's change along the cuff.
# Control: the first reading on the middle thirds must be row_prof.py's print again.
import json, sys, numpy as np
T = '/tmp/wp/thr2'
def form(r, lk, rk, cloth):
    t, lu, rb = np.array(r['t']), np.array(r[lk]), np.array(r[rk]); W = r['W']; o = np.argsort(t); t, lu, rb = t[o], lu[o], rb[o]
    k0 = int(np.argmin(np.abs(t))); h = cloth + (rb[k0] - cloth) / 2
    def cross(step):
        i = k0
        while 0 < i + step < len(t) - 1 and rb[i + step] >= h: i += step
        j = i + step; return t[i] + (t[j] - t[i]) * (rb[i] - h) / (rb[i] - rb[j]) if rb[i] != rb[j] else t[i]
    out = [cross(1) - cross(-1), float(lu[k0])]
    for sgn in (1, -1):
        w = (sgn * t > 0) & (sgn * t <= 0.035 * W); ii = np.where(w)[0]; i = ii[np.argmin(lu[ii])]; out += [abs(t[i]), float(lu[i])]
    return out   # thread width px, top, hem side (place px, least), far side (place px, least)
rows = []
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        rows.append(dict(st=st, ours=ours, name=r['name'], W=r['W'], a=form(r, 'lu', 'rb', r['cloth']), b=form(r, 'lun', 'rbn', 0.0)))
def line(tag, R, k):
    f = lambda j, d=1.0: (min(r[k][j] / (r['W'] if d is None else d) for r in R), max(r[k][j] / (r['W'] if d is None else d) for r in R))
    lo = [min(r[k][3], r[k][5]) for r in R]; pl = [(r[k][2] if r[k][3] <= r[k][5] else r[k][4]) / r['W'] for r in R]
    print('   %-17s thread %.3f to %.3f W wide | top %.2f to %.2f | hem side least %.2f to %.2f at %.3f to %.3f W | far side least %.2f to %.2f at %.3f to %.3f W | the darker flank %.2f to %.2f, at %.3f to %.3f W off the top; that flank over the top %.2f to %.2f'
          % ((tag,) + f(0, None) + f(1) + f(3) + f(2, None) + f(5) + f(4, None) + (min(lo), max(lo), min(pl), max(pl), min(l / r[k][1] for l, r in zip(lo, R)), max(l / r[k][1] for l, r in zip(lo, R)))))
for st in ('middle', 'first', 'last'):
    for nm, pick in (('the copies', lambda r: not r['ours']), ('ours', lambda r: r['ours'])):
        R = [r for r in rows if r['st'] == st and pick(r)]; print('%s, %s third, %d rows' % (nm, st, len(R))); line('over the stretch', R, 'a'); line('by column', R, 'b')
        print('   row by row, the darker flank (over the stretch, by column): ' + '; '.join('%.2f, %.2f' % (min(r['a'][3], r['a'][5]), min(r['b'][3], r['b'][5])) for r in R))
for nm, pick in (('the copies', lambda r: not r['ours']), ('ours', lambda r: r['ours'])):
    R = [r for r in rows if pick(r)]; print('%s, all thirds, %d rows' % (nm, len(R))); line('over the stretch', R, 'a'); line('by column', R, 'b')
    d = [min(r['b'][3], r['b'][5]) - min(r['a'][3], r['a'][5]) for r in R]; print('   the darker flank by column less over the stretch, row by row: %+.2f to %+.2f, median %+.2f' % (min(d), max(d), float(np.median(d))))
