"""Row HD (B2067 (4)): the half-dark px under the hair's edge in a box of a still, against Brandon's file's own count in the same box of his still.

  python3 -B edge_half_dark_row.py --his his.png --stills name=still.png,... --box x0,y0,x1,y1 [--dark 40 --skinLum 105 --skinRed 150 --longest 12 --least 0.85 --most 1.25] [--json out.json] [--marks out.jpg] [--maskOut name=file.npy]

The definition is the hair's builder's own (the readers' rule behind their 195 is UNKNOWN to him). In every px column of the box, top to bottom: a run of px that are
neither hair (lum under --dark) nor skin (lum over --skinLum and red over --skinRed), with a hair px right above it and a skin px right below it, and no longer than
--longest px, is a run of half-dark px under the edge. The row's number is the px in all such runs; the runs' count and the longest run are printed beside it.
Met: the still's px lie between --least and --most times his file's. Nothing is drawn or changed; --marks writes the boxes side by side, four times enlarged, the
counted px in green.
"""
import sys, json, argparse, hashlib
import numpy as np
from PIL import Image

def read(p, box, a):
    im = np.asarray(Image.open(p).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]; l = im @ [0.299, 0.587, 0.114]
    d = l < a.dark; s = (l > a.skinLum) & (im[..., 0] > a.skinRed); H, W = l.shape; m = np.zeros((H, W), bool); runs = []
    for x in range(W):
        y = 1
        while y < H:
            if d[y - 1, x] and not d[y, x] and not s[y, x]:
                y0 = y
                while y < H and not d[y, x] and not s[y, x]: y += 1
                if y < H and s[y, x] and y - y0 <= a.longest: m[y0:y, x] = True; runs.append(y - y0)
            else: y += 1
    return {'still': p.split('/')[-1], 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'halfDarkPx': int(m.sum()), 'runs': len(runs), 'longestRun': int(max(runs)) if runs else 0, 'meanRun': round(float(np.mean(runs)), 2) if runs else 0.0, 'columnsWithARun': int(m.any(0).sum()), 'columns': W}, m, im

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--dark', type=float, default=40); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150)
    ap.add_argument('--longest', type=int, default=12); ap.add_argument('--least', type=float, default=0.85); ap.add_argument('--most', type=float, default=1.25); ap.add_argument('--json'); ap.add_argument('--marks'); ap.add_argument('--maskOut', help='name=file.npy: the counted px of that still, as a picture of the box (for tools/dent_px_whose.py --pxNpy)'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; h, hm, him = read(a.his, box, a); cells = [(him, hm)]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/edge_half_dark_row.py', 'box': box, 'darkLumUnder': a.dark, 'skinLumOver': a.skinLum, 'skinRedOver': a.skinRed, 'longestRunCounted': a.longest, 'metBetweenTimesHis': [a.least, a.most], 'his': h, 'stills': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('='); r, m, im = read(p, box, a); r['ofHis'] = round(r['halfDarkPx'] / max(1, h['halfDarkPx']), 3); r['met'] = bool(a.least <= r['ofHis'] <= a.most); out['stills'][n] = r; cells.append((im, m))
        if a.maskOut and a.maskOut.split('=')[0] == n: np.save(a.maskOut.split('=')[1], m)
        print(n, 'half-dark px', r['halfDarkPx'], 'runs', r['runs'], 'longest', r['longestRun'], 'of his', r['ofHis'], 'MET' if r['met'] else 'NOT MET')
    print('his', 'half-dark px', h['halfDarkPx'], 'runs', h['runs'], 'longest', h['longestRun'])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.marks:
        k = 4; W = (box[2] - box[0]) * k; H = (box[3] - box[1]) * k; S = Image.new('RGB', (W, (H + 6) * len(cells)), (40, 40, 40))
        for i, (im, m) in enumerate(cells):
            c = im.copy(); c[m] = (0, 255, 0); S.paste(Image.fromarray(c.astype(np.uint8)).resize((W, H), Image.NEAREST), (0, i * (H + 6)))
        S.save(a.marks, quality=88)

if __name__ == '__main__': main()
