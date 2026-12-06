"""Whether strands stand in the roll of hair, counted on 1x stills of the game (B1812 (2)): the dark lines between strands in a named box, against Brandon's file's
on its own still of the same frame. A reading; nothing is made.

  python3 -B roll_strand_lines.py --his his.png --stills bound=bound.png[,name=still.png...] --box x0,y0,x1,y1 --json out.json [--deep 4] [--long 5] [--half 0.5]

The px read are seat_hair_light.py's: hair px (NOT (r over --skinR and r - b over --skinRB and g over --skinG)) that are hair BOTH in Brandon's still and in the
named still, shrunk by --shrink px. Luma = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values, no smoothing.
A VALLEY PX: a measured px whose luma is under BOTH of its two neighbours one px away on opposite sides by --deep levels or more, in at least one of four
directions (left-right, up-down, the two diagonals); both neighbours must be measured px too.
A LINE: a joined piece (8 neighbours) of valley px whose box is --long px or more on its longer side. (A dot or a bead, a piece shorter than that, is no line and
is counted apart.)
THE COUNT: px in lines per 1,000 measured px; beside it the lines' number, the valley px per 1,000 and the px in pieces that are no line per 1,000.
THE ROW (mine): strands STAND in the roll in a frame when the still's px in lines per 1,000 is at least --half (0.5) of Brandon's file's on the same px.
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image
import scipy.ndimage as nd

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json'); ap.add_argument('--skinR', type=float, default=110); ap.add_argument('--skinRB', type=float, default=30); ap.add_argument('--skinG', type=float, default=90); ap.add_argument('--shrink', type=int, default=2)
    ap.add_argument('--deep', type=float, default=4.0); ap.add_argument('--long', type=int, default=5); ap.add_argument('--half', type=float, default=0.5)
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def rd(p):
        im = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)[y0:y1, x0:x1]; hair = ~((im[..., 0] > a.skinR) & (im[..., 0] - im[..., 2] > a.skinRB) & (im[..., 1] > a.skinG)); rec = p + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        return im @ np.array([0.299, 0.587, 0.114]), hair, {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'record': {k: (r[k] if k != 'head' else {q: r[k][q] for q in ('file', 'sha256', 'bytes') if q in r[k]}) for k in ('head', 'checkout', 'view', 'cameraOfThisStill') if k in r}}
    def read(Y, m):
        H, W = Y.shape; v = np.zeros((H, W), bool)
        for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
            c = np.zeros((H, W), bool); ys = slice(max(dy, 0), H - max(dy, 0)); xs = slice(1, W - 1) if dx else slice(0, W)
            def sh(A, sy, sx): return A[ys.start + sy: ys.stop + sy if ys.stop + sy != 0 else None, (xs.start + sx): (xs.stop + sx)]
            mid = Y[ys, xs]; n1 = sh(Y, dy, dx); n2 = sh(Y, -dy, -dx); ok = m[ys, xs] & sh(m, dy, dx) & sh(m, -dy, -dx)
            c[ys, xs] = ok & (n1 - mid >= a.deep) & (n2 - mid >= a.deep); v |= c
        lab, n = nd.label(v, structure=np.ones((3, 3))); px = int(m.sum()); inl = 0; lines = 0; longest = 0
        for i, s in enumerate(nd.find_objects(lab)):
            ln = max(s[0].stop - s[0].start, s[1].stop - s[1].start)
            if ln >= a.long: lines += 1; inl += int((lab[s] == i + 1).sum()); longest = max(longest, ln)
        k = 1000.0 / max(px, 1)
        return {'pxMeasured': px, 'valleyPx': int(v.sum()), 'valleyPxPer1000': round(v.sum() * k, 2), 'pieces': int(n), 'lines': lines, 'pxInLines': inl, 'pxInLinesPer1000': round(inl * k, 2), 'pxInPiecesThatAreNoLinePer1000': round((int(v.sum()) - inl) * k, 2), 'longestLinePx': longest}
    hy, hh, hrec = rd(a.his); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/roll_strand_lines.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'hairPx': 'not (r over %g and r - b over %g and g over %g)' % (a.skinR, a.skinRB, a.skinG), 'shrinkPx': a.shrink, 'deepLevels': a.deep, 'lineLongPx': a.long, 'standWhenAtLeastThisShareOfHis': a.half, 'his': hrec, 'kinds': {}}
    for kv in a.stills.split(','):
        n, p = kv.split('='); y, h, rec = rd(p); m = hh & h
        if a.shrink > 0: m = nd.binary_erosion(m, iterations=a.shrink)
        A = read(hy, m); B = read(y, m); share = round(B['pxInLinesPer1000'] / A['pxInLinesPer1000'], 3) if A['pxInLinesPer1000'] else None
        out['kinds'][n] = {**rec, 'his': A, 'this': B, 'shareOfHis': share, 'strandsStand': bool(share is not None and share >= a.half)}
        print(n, 'px', A['pxMeasured'], '| px in lines per 1,000: his', A['pxInLinesPer1000'], 'this', B['pxInLinesPer1000'], 'share', share, '| lines his', A['lines'], 'this', B['lines'], '| no-line px per 1,000 his', A['pxInPiecesThatAreNoLinePer1000'], 'this', B['pxInPiecesThatAreNoLinePer1000'], '| stand', out['kinds'][n]['strandsStand'])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
