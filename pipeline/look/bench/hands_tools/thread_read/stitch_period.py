# stitch_period.py: no picture opened. From row_own.py's dumps (the three thirds of each cuff's rows). The stitches' length along a row
# in each third: the first peak of the row's own self-likeness along its length (of its luma over the cloth beside, and of its colour
# number with the light out), in px. On a round cuff seen from its side a stitch reads shorter toward the ends of the seen line than
# in its middle; on a flat one it does not. Ours' ring is known round (90 by 66 to 70 mm): ours is the control for the measure.
import json, numpy as np
T = '/tmp/wp/thr2'
def period(x, lo=3, hi=40):
    x = np.asarray(x, float)
    if len(x) < 40: return None, 0.0   # too short a stretch to hold three stitches and their self-likeness
    x = x - np.convolve(x, np.ones(15) / 15, mode='same'); x = x - x.mean(); n = len(x)
    if x.std() < 1e-9: return None, 0.0
    ac = np.array([(x[:n - l] * x[l:]).mean() for l in range(0, min(hi, n // 2) + 1)]) / (x * x).mean()
    pk = [l for l in range(lo, len(ac) - 1) if ac[l] > ac[l - 1] and ac[l] >= ac[l + 1] and ac[l] > 0.1]
    if not pk: return None, 0.0
    l = pk[0]; d = ac[l - 1] - 2 * ac[l] + ac[l + 1]; off = 0.5 * (ac[l - 1] - ac[l + 1]) / d if d else 0.0
    return l + off, float(ac[l])
out = {}
for st, f in (('middle', 'row_prof.json'), ('first', 'row_prof_first.json'), ('last', 'row_prof_last.json')):
    for r in json.load(open('%s/%s' % (T, f))):
        ours = r['name'].startswith('ours')
        if not (('as laid' in r['tag']) if ours else ('at its top' in r['tag'])): continue
        alu, acf, acrf, arx = (np.array(r[k]) for k in ('alu', 'acf', 'acrf', 'arx')); k = alu / acf; c = (arx - acrf) / (acf * r['cuff'])
        base = r['name'].rsplit(',', 1)[0]; out.setdefault(base, {}).setdefault(st, []).append((period(k), period(c), len(k)))
for base in sorted(out, key=lambda b: (b.startswith('ours'), b)):
    cells = []
    for st in ('first', 'middle', 'last'):
        L = out[base].get(st, [])
        cells.append('%s: %s' % (st, '; '.join('luma %s, colour %s (%d px)' % (('%.1f px (%.2f)' % a) if a[0] else 'none', ('%.1f px (%.2f)' % b) if b[0] else 'none', n) for a, b, n in L)))
    print('%-28s | %s' % (base[:28], ' | '.join(cells)))
