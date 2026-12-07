"""Row FS (B2067 (4), Vince: the fan of skin-coloured streaks running up into the hair): the px over a lum in a box of a still, against Brandon's file's own count
in the same box of his still.

  python3 -B still_box_lum_px.py --his his.png --stills name=still.png,... --box x0,y0,x1,y1 [--over 60] [--give 1.5] [--json out.json] [--marks out.jpg] [--note "words"]

The box is laid by the hair's builder where his file's still holds hair alone. Counted: px of lum (0.299 r + 0.587 g + 0.114 b) over --over, the bodies they
make (touching px, corners too) and the largest body; and of those px the ones that are skin-coloured (lum over 105 and red over 150). Met: the still's count is
at or under --give times his file's. Nothing is drawn or changed. --note is carried into the json (e.g. how the stills were drawn).
"""
import json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd

def read(p, box, a):
    im = np.asarray(Image.open(p).convert('RGB')).astype(float)[box[1]:box[3], box[0]:box[2]]; l = im @ [0.299, 0.587, 0.114]; m = l > a.over; lab, n = nd.label(m, np.ones((3, 3)))
    return {'still': p, 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'pxOver': int(m.sum()), 'bodies': int(n), 'largestBodyPx': int(np.bincount(lab.ravel())[1:].max()) if n else 0, 'skinColouredPx': int((m & (l > 105) & (im[..., 0] > 150)).sum()), 'boxPx': int(m.size)}, m, im

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--over', type=float, default=60); ap.add_argument('--give', type=float, default=1.5); ap.add_argument('--json'); ap.add_argument('--marks'); ap.add_argument('--note'); a = ap.parse_args()
    box = [int(v) for v in a.box.split(',')]; h, hm, him = read(a.his, box, a); cells = [(him, hm)]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/still_box_lum_px.py', 'box': box, 'lumOver': a.over, 'metAtOrUnderTimesHis': a.give, 'note': a.note, 'his': h, 'stills': {}}
    print('his', h['pxOver'], 'bodies', h['bodies'], 'largest', h['largestBodyPx'], 'skin-coloured', h['skinColouredPx'])
    for kv in a.stills.split(','):
        n, p = kv.split('='); r, m, im = read(p, box, a); r['met'] = bool(r['pxOver'] <= a.give * h['pxOver']); out['stills'][n] = r; cells.append((im, m))
        print(n, r['pxOver'], 'bodies', r['bodies'], 'largest', r['largestBodyPx'], 'skin-coloured', r['skinColouredPx'], 'MET' if r['met'] else 'NOT MET')
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    if a.marks:
        k = 4; W = (box[2] - box[0]) * k; H = (box[3] - box[1]) * k; S = Image.new('RGB', ((W + 6) * len(cells), H), (40, 40, 40))
        for i, (im, m) in enumerate(cells): S.paste(Image.fromarray(im.astype(np.uint8)).resize((W, H), Image.NEAREST), (i * (W + 6), 0))
        S.save(a.marks, quality=88)

if __name__ == '__main__': main()
