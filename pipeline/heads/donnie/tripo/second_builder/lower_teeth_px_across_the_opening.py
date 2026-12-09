"""lower_teeth_px_across_the_opening.py: a print, read-only (B5032 (3): the rough laugh's lower teeth are read first).

teeth_seen_heights_at_the_middle.py reads the columns within 0.05 W of the opening's middle alone, and of the opening's joined px
alone (it gives 1 px for the rough's lower teeth on the standing head and on a trial alike). This print counts the px of a tooth's
tone in a box drawn by hand round the lower teeth of a still of the laugh's peak from the seat, across the whole row. It changes
nothing and judges nothing.

    python3 -B second_builder/lower_teeth_px_across_the_opening.py --still NAME=S.png [--still ...] [--box 745,576,850,598]
        [--says "..."] --out OUT.json

THE RULE (the reader vq7's tooth px of sheet m269, as teeth_seen_heights_at_the_middle.py writes it): Lum = 0.299 R + 0.587 G +
0.114 B; a tooth px has G/R >= 0.74 and Lum >= 80 and R < 245. In the box (x0,y0 inside, x1,y1 outside; the still's px): the tooth
px in all, the columns that hold one, in each such column its tallest run of tooth px (the tallest and the median over those
columns), the tooth px by row, their mean Lum, and the box they lie in. With two stills or more: the px that are tooth px in the
first still named and not in each other one, and the other way. The print does not say whose px they are (a lip's or a tongue's px
of a tooth's tone are counted), nor how the teeth look. The box 745,576,850,598 was drawn on the standing rough and film at the
laugh's peak (26.3 handed to setCamera, 1600 x 900): their tooth px there lie in x 756 to 829, y 581 to 595.
"""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image

def mask(path, box):
    x0, y0, x1, y1 = box
    im = np.asarray(Image.open(path).convert('RGB').crop((x0, y0, x1, y1))).astype(float); R, G = im[..., 0], im[..., 1]; L = 0.299 * R + 0.587 * G + 0.114 * im[..., 2]
    return (G / np.maximum(R, 1) >= 0.74) & (L >= 80) & (R < 245), L

def read(path, box):
    x0, y0, x1, y1 = box; t, L = mask(path, box); ys, xs = np.nonzero(t); runs = []
    for x in sorted(set(xs.tolist())):
        best = cur = 0
        for v in t[:, x]:
            cur = cur + 1 if v else 0; best = max(best, cur)
        runs.append(best)
    return {'toothPx': int(t.sum()), 'columnsWithAToothPx': len(runs), 'tallestRunPx': int(max(runs)) if runs else 0, 'medianRunPx': float(np.median(runs)) if runs else 0.0,
            'toothPxByRow': {str(y + y0): int(t[y].sum()) for y in range(t.shape[0]) if t[y].sum()}, 'meanLum': round(float(L[t].mean()), 1) if t.any() else None,
            'toothPxLieIn': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0, int(ys.max()) + y0] if t.any() else None,
            'toothPxOnTheBoxsEdge': int(t[0].sum() + t[-1].sum() + t[1:-1, 0].sum() + t[1:-1, -1].sum())}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--box', default='745,576,850,598'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True)
    a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); box = [int(v) for v in a.box.split(',')]
    here = os.path.dirname(os.path.abspath(__file__))
    res = {'tool': 'pipeline/heads/donnie/tripo/second_builder/lower_teeth_px_across_the_opening.py', 'toolSha256': sha(os.path.abspath(__file__)), 'says': a.says, 'how': __doc__.strip(), 'box': box, 'stills': {}}
    first = None
    for s in a.still:
        n, p = s.split('=', 1); e = {'still': os.path.basename(p), 'sha256': sha(p)}
        if os.path.exists(p + '.record.json'):
            try:
                r = json.load(open(p + '.record.json')); e['record'] = {k: r[k] for k in r if k in ('headSha256', 'face', 'drawer', 'fov', 'tier', 'head')}
            except Exception: pass
        e['reading'] = read(p, box); m = mask(p, box)[0]
        if first is None: first = (n, m)
        else: e['againstTheFirstNamed'] = {'first': first[0], 'toothPxInTheFirstAlone': int((first[1] & ~m).sum()), 'toothPxInThisAlone': int((m & ~first[1]).sum())}
        res['stills'][n] = e
    try: res['checkout'] = subprocess.run(['git', '-C', here, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
    except Exception: res['checkout'] = None
    json.dump(res, open(a.out, 'w'), indent=1)
    for n, e in res['stills'].items():
        r = e['reading']; g = e.get('againstTheFirstNamed')
        print(n, 'tooth px %d in %d columns, tallest run %d, median %.1f, mean Lum %s, lie in %s, on the edge %d%s' % (r['toothPx'], r['columnsWithAToothPx'], r['tallestRunPx'], r['medianRunPx'], r['meanLum'], r['toothPxLieIn'], r['toothPxOnTheBoxsEdge'],
              '; in the first alone %d, in this alone %d' % (g['toothPxInTheFirstAlone'], g['toothPxInThisAlone']) if g else ''))

if __name__ == '__main__': main()
