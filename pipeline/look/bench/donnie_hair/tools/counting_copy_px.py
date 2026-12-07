"""The counting copy's still read (B1967 (6)): of the lump's px in a head's still (row GD's between px inside --body), how many are drawn in the paint's colour in
the still of the COUNTING COPY (tools/dent_px_whose.py --paint) at the same camera and pose. A reading; nothing is made.

  python3 -B counting_copy_px.py --base still.png --copy paintedStill.png --box x0,y0,x1,y1 [--body x0,y0,x1,y1] --json out.json [--marks out.jpg]

LUMP PX: px of --box (inside --body if given) of --base that are neither dark hair (lum under 40) nor skin (lum over 105 and red over 150).
A PAINTED PX of --copy: green over 90, green at least 1.4 times red and 1.4 times blue (the paint 0, 255, 0 as the lamps draw it).
Told: the lump px, those of them painted in the copy, the painted px of the whole box and their box, and the px of the box that differ between the two stills
by more than 8 in any channel and are NOT painted (what the paint changed beyond its own px: its light on neighbours, or nothing).
ADDED AFTER THE FIRST READ (the paint under a pale shine fails the 1.4 rule): the lump px that differ by more than 8 between the stills, and the lump px whose
green is the largest channel, in the copy and in the base.
"""
import json, argparse, hashlib, os
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--base', required=True); ap.add_argument('--copy', required=True); ap.add_argument('--box', required=True); ap.add_argument('--body'); ap.add_argument('--json', required=True); ap.add_argument('--marks'); a = ap.parse_args()
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; A = np.asarray(Image.open(a.base).convert('RGB')).astype(float)[y0:y1, x0:x1]; C = np.asarray(Image.open(a.copy).convert('RGB')).astype(float)[y0:y1, x0:x1]; Y = A @ [0.299, 0.587, 0.114]
    lump = ~((Y > 105) & (A[..., 0] > 150)) & (Y >= 40)
    if a.body: bx = [int(v) for v in a.body.split(',')]; keep = np.zeros_like(lump); keep[max(0, bx[1] - y0):bx[3] - y0, max(0, bx[0] - x0):bx[2] - x0] = True; lump &= keep
    green = (C[..., 1] > 90) & (C[..., 1] >= 1.4 * C[..., 0]) & (C[..., 1] >= 1.4 * C[..., 2]); differ = (np.abs(A - C).max(-1) > 8) & ~green; yy, xx = np.where(green)
    def rec(p): r = json.load(open(p + '.record.json')) if os.path.exists(p + '.record.json') else {}; return {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'head': {q: r['head'][q] for q in ('file', 'sha256', 'bytes') if q in r.get('head', {})}, 'camera': r.get('camera'), 'forward': r.get('asDrawn', {}).get('headsForwardInTheRoom')}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/counting_copy_px.py', 'box': [x0, y0, x1, y1], 'body': a.body, 'base': rec(a.base), 'copy': rec(a.copy), 'lumpPx': int(lump.sum()), 'lumpPxPaintedInTheCopy': int((lump & green).sum()), 'paintedPxOfTheBox': int(green.sum()),
           'paintedPxBox': [int(x0 + xx.min()), int(y0 + yy.min()), int(x0 + xx.max() + 1), int(y0 + yy.max() + 1)] if green.any() else None, 'pxThatDifferByMoreThan8AndAreNotPainted': int(differ.sum()), 'lumpPxThatDifferByMoreThan8': int((lump & (np.abs(A - C).max(-1) > 8)).sum()), 'lumpPxWhoseGreenIsTheLargestChannelInTheCopy': int((lump & (C[..., 1] > C[..., 0]) & (C[..., 1] > C[..., 2])).sum()), 'lumpPxWhoseGreenIsTheLargestChannelInTheBase': int((lump & (A[..., 1] > A[..., 0]) & (A[..., 1] > A[..., 2])).sum()), 'lumpPxNotPainted_meanColourInTheCopy': [round(float(v), 1) for v in C[lump & ~green].mean(0)] if (lump & ~green).any() else None}
    if a.marks:
        z = 10; w, h = (x1 - x0) * z, (y1 - y0) * z; Sh = Image.new('RGB', (w * 2 + 6, h), (30, 30, 30)); Sh.paste(Image.fromarray(A.astype(np.uint8)).resize((w, h), Image.NEAREST), (0, 0)); Sh.paste(Image.fromarray(C.astype(np.uint8)).resize((w, h), Image.NEAREST), (w + 6, 0)); Sh.save(a.marks, quality=92)
    json.dump(out, open(a.json, 'w'), indent=1); print({q: out[q] for q in out if q not in ('base', 'copy', 'tool')})

if __name__ == '__main__': main()
