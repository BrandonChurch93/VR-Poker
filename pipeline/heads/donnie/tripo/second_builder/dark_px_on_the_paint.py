#!/usr/bin/env python3
"""dark_px_on_the_paint.py: a PRINT (B4495): a box's dark px of the head's skin read ON THE PAINT. It judges nothing, holds no bar.

    python3 -B dark_px_on_the_paint.py --still S.png --trace T.json --box x0,y0,x1,y1 [--lum-under 40]
        --head-map DIR/rest.npz --head-report R.rest.json --his-map DIR/his.npz --his-report R.his.json [--says ".."] --out r.json

The px: those of the box (x0 to x1 - 1, y0 to y1 - 1, as px_by_part_in_a_box.py reads a box) whose Lum (0.2126 R + 0.7152 G + 0.0722 B of the still's 8-bit px) is under --lum-under and that
held_px_trace.py's trace (--trace, of the same still) names as drawn by the draw `head`, parts 0 0 0 (the skin). For each such px:
  its place at rest: the middle of its triangle's three points at rest, mm, the head's frame (so a place to about the triangle's size);
  the head's own paint there as the trace wrote it (coloursOfTheHeadsOwnPictureThere), its Lum;
  paint_front.py's map of the head file at rest from the front (--head-map, one place a step): the paint at that x, y, its Lum, the
    draw that owns it, how far its front stands from the place's z, whether it is dark by paint_front.py's own rule (Lum under
    its darkUnderLuminance), and the dark piece it lies in (places joined side to side or corner to corner): the piece's places and
    its reach in x and y;
  paint_front.py's map of BRANDON'S FILE (--his-map, never in git; read here only as that map): the same, with his triangle's kind
    (donnie.kinds.tri.npz, a number; this tool gives the kinds no names) in place of the draw.
It also says, of each map, the largest dark piece's places and reach, so that a piece can be told as that one or another."""
import argparse, hashlib, json, os, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', required=True); ap.add_argument('--trace', required=True); ap.add_argument('--box', required=True); ap.add_argument('--lum-under', type=float, default=40.0)
ap.add_argument('--head-map', required=True); ap.add_argument('--head-report', required=True); ap.add_argument('--his-map', required=True); ap.add_argument('--his-report', required=True); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); L = lambda c: 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]; r1 = lambda v: round(float(v), 1)
def pieces(dark):
    lab = np.zeros(dark.shape, np.int32); n = 0; H, W = dark.shape
    for r0, c0 in zip(*np.nonzero(dark)):
        if lab[r0, c0]: continue
        n += 1; lab[r0, c0] = n; st = [(r0, c0)]
        while st:
            r, c = st.pop()
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    rr, cc = r + dr, c + dc
                    if 0 <= rr < H and 0 <= cc < W and dark[rr, cc] and not lab[rr, cc]: lab[rr, cc] = n; st.append((rr, cc))
    return lab, n
class Map:
    def __init__(s, npz, rep, his):
        z = np.load(npz, allow_pickle=True); R = json.load(open(rep)); s.rgb = z['rgb'].astype(float); s.dep = z['depth']; s.his = his
        s.own = z['kind'] if his else z['draw']; s.names = None if his else [str(n) for n in z['names']]
        s.x0, s.y0, s.x1, s.y1 = R['boxMm']; s.st = R['stepMm']; s.bar = R['darkUnderLuminance']; s.lum = L(s.rgb); s.reached = s.own >= 0
        s.dark = (s.lum < s.bar) & s.reached; s.lab, s.n = pieces(s.dark); s.size = np.bincount(s.lab.ravel(), minlength=s.n + 1); s.size[0] = 0
        s.told = dict(file=os.path.basename(npz), sha256=sha(npz), report=os.path.basename(rep), headSha256=R.get('headSha256'), boxMm=R['boxMm'], stepMm=s.st, darkUnderLuminance=s.bar,
                      darkPlaces=int(s.dark.sum()), darkPieces=int(s.n), theLargestDarkPiece=s.piece(int(np.argmax(s.size))) if s.n else None)
    def piece(s, k):
        rr, cc = np.nonzero(s.lab == k); return dict(places=int(s.size[k]), mm2=round(float(s.size[k]) * s.st * s.st, 1), xFromToMm=[r1(s.x0 + cc.min() * s.st), r1(s.x0 + (cc.max() + 1) * s.st)], yFromToMm=[r1(s.y1 - (rr.max() + 1) * s.st), r1(s.y1 - rr.min() * s.st)], isTheLargest=bool(k == int(np.argmax(s.size))))
    def at(s, p):
        c = int(np.floor((p[0] - s.x0) / s.st)); r = int(np.floor((s.y1 - p[1]) / s.st))
        if not (0 <= r < s.rgb.shape[0] and 0 <= c < s.rgb.shape[1]) or not s.reached[r, c]: return None
        o = int(s.own[r, c]); k = int(s.lab[r, c])
        return dict(lum=r1(s.lum[r, c]), owner=(o if s.his else s.names[o]), frontStandsMmBeforeThePlace=r1(s.dep[r, c] - p[2]), dark=bool(s.dark[r, c]), piece=k)
x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; im = np.asarray(Image.open(a.still).convert('RGB')).astype(float); lum = L(im); T = json.load(open(a.trace))
assert T['still']['sha256'] == sha(a.still), 'the trace is not of this still'
by = {tuple(p['at']): p for p in T['px']}; maps = dict(theHeadFile=Map(a.head_map, a.head_report, False), brandonsFile=Map(a.his_map, a.his_report, True)); rows = []; other = {}
for y in range(y0, y1):
    for x in range(x0, x1):
        if lum[y, x] >= a.lum_under: continue
        p = by.get((x, y)); d = p and p.get('drawnByThatRule')
        if not d or d['draw'] != 'head' or any(d['parts']): k = 'not in the trace' if not p else ('nothing' if not d else '%s parts %s' % (d['draw'], d['parts'])); other[k] = other.get(k, 0) + 1; continue
        pl = np.mean(np.array(d['pointsAtRestMm'], float), axis=0); row = dict(px=[x, y], drawnLum=r1(lum[y, x]), placeAtRestMm=[r1(v) for v in pl], paintThereByTheTraceLum=r1(L(np.array(d['coloursOfTheHeadsOwnPictureThere'], float))))
        for n, m in maps.items(): row[n] = m.at(pl)
        rows.append(row)
def tell(n):
    m = maps[n]; got = [r[n] for r in rows if r[n]]; ks = sorted({g['piece'] for g in got if g['piece']}); own = {}
    for g in got: own[str(g['owner'])] = own.get(str(g['owner']), 0) + 1
    return dict(map=m.told, pxWithAPlaceOnTheMap=len(got), pxWhosePlaceIsDarkOnTheMap=sum(g['dark'] for g in got), pxWhosePlaceLiesInTheLargestDarkPiece=sum(1 for g in got if g['piece'] and m.piece(g['piece'])['isTheLargest']),
                medianLum=(r1(np.median([g['lum'] for g in got])) if got else None), lumFromTo=([min(g['lum'] for g in got), max(g['lum'] for g in got)] if got else None), byOwner=own, darkPiecesThePxLieIn={str(k): m.piece(k) for k in ks})
root = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
ck = dict(commit=subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip(), filesThatDifferFromTheCommit=len(subprocess.run(['git', '-C', root, 'status', '--short'], capture_output=True, text=True).stdout.splitlines())) if root else None
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/dark_px_on_the_paint.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, how=__doc__.split('\n\n', 2)[2] if __doc__.count('\n\n') >= 2 else __doc__,
           still=dict(file=os.path.basename(a.still), sha256=sha(a.still)), trace=dict(file=os.path.basename(a.trace), head=T['head'], shapesLaid=T['shapesLaid'], camera=T['camera']), box=[x0, y0, x1, y1], rule='Lum under %g, drawn by the draw head, parts 0 0 0' % a.lum_under,
           px=len(rows), darkPxOfTheBoxNotCounted=other, pxXFromTo=[min(r['px'][0] for r in rows), max(r['px'][0] for r in rows)] if rows else None, pxYFromTo=[min(r['px'][1] for r in rows), max(r['px'][1] for r in rows)] if rows else None,
           medianDrawnLum=r1(np.median([r['drawnLum'] for r in rows])) if rows else None, medianPaintThereByTheTraceLum=r1(np.median([r['paintThereByTheTraceLum'] for r in rows])) if rows else None,
           onTheHeadFilesMap=tell('theHeadFile'), onBrandonsFilesMap=tell('brandonsFile'), rows=rows, checkout=ck)
json.dump(out, open(a.out, 'w'), indent=1)
for n in ('onTheHeadFilesMap', 'onBrandonsFilesMap'):
    t = out[n]; print(n, 'px', out['px'], 'on the map', t['pxWithAPlaceOnTheMap'], 'dark', t['pxWhosePlaceIsDarkOnTheMap'], 'in the largest piece', t['pxWhosePlaceLiesInTheLargestDarkPiece'], 'Lum', t['medianLum'], t['lumFromTo'], 'owner', t['byOwner'], 'largest', json.dumps(t['map']['theLargestDarkPiece']))
