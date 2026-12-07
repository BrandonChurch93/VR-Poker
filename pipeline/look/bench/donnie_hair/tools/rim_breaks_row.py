"""Row SS (Donnie, B2318 (6) and (7): a row of pale specks along a seam): the breaks of one lit line of a still. A reading; nothing is made.

  python3 -B rim_breaks_row.py --stills name=still.png,... --box x0,y0,x1,y1 --json out.json [--lit 50] [--dark 15]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values, no smoothing. In the box, for each still: THE LINE is the px row that holds the most lit px
(lum over --lit); on it are told its y, its lit px, the first and last lit px, the RUNS of lit px between them (one run = lit px side by side), and the DARK px
(lum under --dark) lying between the first and the last lit px (the breaks). The same counts are told for the px rows one above and one below, and summed over
the three. A whole lit line reads 1 run and 0 dark px; a row of specks reads several runs with dark px between them.
ADDED (B2487 (3), the row's bar): the same counts for EVERY px row of the box (the box's last line y1 is left out, as ever: lines 555 to 559 are --box x0,555,x1,560) and
their sum; ROW SS IS MET where no dark px lies between lit px on any line of the box (his file's number, 0).
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image

def line(L, lit, dark):
    m = L > lit
    if not m.any(): return {'litPx': 0, 'runs': 0, 'darkPxBetween': 0}
    xs = np.nonzero(m)[0]; a, b = int(xs[0]), int(xs[-1]); seg = m[a:b + 1]; runs = int(seg[0]) + int((seg[1:] & ~seg[:-1]).sum())
    return {'litPx': int(m.sum()), 'firstLit': a, 'lastLit': b, 'runs': runs, 'darkPxBetween': int((L[a:b + 1] < dark).sum()), 'pxBetweenNotLit': int((~seg).sum())}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True); ap.add_argument('--lit', type=float, default=50); ap.add_argument('--dark', type=float, default=15); a = ap.parse_args()
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rim_breaks_row.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'litOverLum': a.lit, 'darkUnderLum': a.dark, 'stills': {}}
    for s in a.stills.split(','):
        n, p = s.split('=', 1); L = (np.asarray(Image.open(p).convert('RGB')).astype(float) @ [0.299, 0.587, 0.114])[y0:y1, x0:x1]; cnt = (L > a.lit).sum(1); k = int(np.argmax(cnt)); r = {'still': os.path.basename(p), 'stillSha256': sha(p), 'theLinesY': y0 + k}
        three = {}
        for name, i in (('above', k - 1), ('theLine', k), ('below', k + 1)):
            if 0 <= i < L.shape[0]:
                d = line(L[i], a.lit, a.dark)
                for q in ('firstLit', 'lastLit'):
                    if q in d: d[q] += x0
                three[name] = d
        ev = {}
        for i in range(L.shape[0]):
            d = line(L[i], a.lit, a.dark)
            for q in ('firstLit', 'lastLit'):
                if q in d: d[q] += x0
            ev[str(y0 + i)] = d
        r['everyLine'] = ev; r['SS_darkPxBetweenLitPx_overEveryLineOfTheBox'] = int(sum(v['darkPxBetween'] for v in ev.values())); r['litPx_overEveryLineOfTheBox'] = int(sum(v['litPx'] for v in ev.values())); r['SS_met_noDarkPxBetweenLitPx'] = bool(r['SS_darkPxBetweenLitPx_overEveryLineOfTheBox'] == 0)
        r.update(three); r['overTheThree'] = {q: int(sum(v[q] for v in three.values())) for q in ('litPx', 'runs', 'darkPxBetween')}; out['stills'][n] = r
        print(n, 'y', r['theLinesY'], 'the line', r['theLine'], '| over the three', r['overTheThree'])
    json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
