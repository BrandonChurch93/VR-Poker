"""Where and by how much a head's skin's top differs from Brandon's file's along the hairline, in px of the still and in mm on the head (B1866 (3), Vince).
A reading; nothing is made.

  python3 -B hairline_edge_gap.py --his his.png --still head.png --head head.glb --box x0,y0,x1,y1 --json out.json [--run 3] [--jump 2] [--skinLum 105] [--skinRed 150] [--spans 5]

THE SKIN'S TOP of a column: as tools/skin_top_rows.py (the first y from the box's top where --run px running downward are skin: lum over --skinLum and red over
--skinRed). THE GAP of a column: the head's top minus his top in px (y runs down: a positive gap is a head whose skin begins LOWER in the still than his, that
is hair standing where his file shows skin; a negative gap is skin standing where his file shows hair). The head's rows are stood as tools/still_rows.py
stands them; the px a mm at a column is the lens's length in px over the depth of the row under the head's top there, and the place on the head is that row's
middle in the head file's frame (mm; x across, y up, z forward as the file has them).
Told: the gap's mean, middle, least and most over the box and over --spans equal spans of columns, each with its mm and the place on the head; the columns
where the head's top jumps by --jump px or more between neighbours (the saw edge's own places) with the place on the head of each.
"""
import sys, os, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo')); sys.path.insert(0, HERE)
import ear_glbio as g
import still_rows as sr

def tops(png, box, run, sl, srd):
    x0, y0, x1, y1 = box; im = np.asarray(Image.open(png).convert('RGB')).astype(float)[y0:y1, x0:x1]; skin = ((im @ [0.299, 0.587, 0.114]) > sl) & (im[..., 0] > srd); out = np.full(x1 - x0, -1)
    for c in range(x1 - x0):
        k = skin[:, c].astype(int); r = np.convolve(k, np.ones(run, int), 'valid'); w = np.where(r == run)[0]
        if len(w): out[c] = w[0]
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--still', required=True); ap.add_argument('--head', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--run', type=int, default=3); ap.add_argument('--jump', type=int, default=2); ap.add_argument('--skinLum', type=float, default=105); ap.add_argument('--skinRed', type=float, default=150); ap.add_argument('--spans', type=int, default=5)
    a = ap.parse_args(); box = [int(v) for v in a.box.split(',')]; x0, y0, x1, y1 = box; th = tops(a.his, box, a.run, a.skinLum, a.skinRed); tm = tops(a.still, box, a.run, a.skinLum, a.skinRed)
    rec = json.load(open(a.still + '.record.json')); J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); T = M['T']; S = sr.stand(M, rec); ids = sr.raster(S, T, box); fl = (rec['format'][1] / 2) / np.tan(np.radians(rec['camera']['fovDeg']) / 2); mid = M['P'].astype(float)[T].mean(1) * 1000; depth = S[:, 2][T].mean(1) * 1000
    ok = (th >= 0) & (tm >= 0); gap = (tm - th).astype(float); cols = np.arange(x1 - x0)
    def at(c):
        r = ids[min(tm[c], y1 - y0 - 1), c]
        return (None, None) if r < 0 else (float(fl / depth[r]), [round(float(v), 1) for v in mid[r]])
    def span(m):
        cs = cols[m & ok]; pm = [at(c) for c in cs]; k = np.array([p[0] for p in pm if p[0]]); pl = np.array([p[1] for p in pm if p[1]]); gp = gap[cs]
        return {'columns': [int(x0 + cs.min()), int(x0 + cs.max())], 'gapPx_mean_middle_least_most': [round(float(gp.mean()), 2), float(np.median(gp)), float(gp.min()), float(gp.max())], 'pxAMm': round(float(k.mean()), 3), 'gapMm_mean_least_most': [round(float(gp.mean() / k.mean()), 2), round(float(gp.min() / k.mean()), 2), round(float(gp.max() / k.mean()), 2)], 'placeOnTheHeadMm_from_to': [pl[0].tolist(), pl[-1].tolist()] if len(pl) else None}
    edges = np.linspace(0, x1 - x0, a.spans + 1).astype(int); d = np.abs(np.diff(tm)); both = (tm[1:] >= 0) & (tm[:-1] >= 0); jc = np.where(both & (d >= a.jump))[0]; dh = np.abs(np.diff(th)); bh = (th[1:] >= 0) & (th[:-1] >= 0)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_edge_gap.py', 'his': os.path.basename(a.his), 'still': os.path.basename(a.still), 'stillSha256': hashlib.sha256(open(a.still, 'rb').read()).hexdigest(), 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(),
           'box': box, 'fovDeg': rec['camera']['fovDeg'], 'forward': rec['asDrawn']['headsForwardInTheRoom'], 'gap': 'the head\'s skin\'s top minus his, px; positive = the head\'s skin begins lower in the still (hair where his file shows skin)', 'columnsWithBothTops': int(ok.sum()),
           'wholeBox': span(np.ones(x1 - x0, bool)), 'spans': [span((cols >= edges[i]) & (cols < edges[i + 1])) for i in range(a.spans)],
           'theHeadsJumps': [{'betweenColumns': [int(x0 + c), int(x0 + c + 1)], 'px': int(d[c]), 'placeOnTheHeadMm': at(c)[1]} for c in jc], 'hisJumps': [{'betweenColumns': [int(x0 + c), int(x0 + c + 1)], 'px': int(dh[c])} for c in np.where(bh & (dh >= a.jump))[0]]}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps({k: out[k] for k in ('columnsWithBothTops', 'wholeBox', 'spans', 'theHeadsJumps', 'hisJumps')}))

if __name__ == '__main__': main()
