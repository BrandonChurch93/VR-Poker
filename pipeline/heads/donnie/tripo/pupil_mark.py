"""pupil_mark.py: how much of the pupil and of the iris a still shows, read with a MARKED trial copy of the head (numpy, PIL; no render).

    python3 pupil_mark.py mark --glb donnie-head.rough.glb --out /tmp/MARKED.glb [--whole-ball] [--report R.json]
    python3 pupil_mark.py read STILL.png [STILL.png ..] [--box x0,y0,x1,y1] [--report R.json]

mark: writes a TRIAL copy that is never a head file of any commit. In the two eyeballs' points' colours alone, every point of the pupil (luma
under --pupil-luma, as eye_ring.py takes it) becomes pure green (0, 1, 0) and every other point within --iris-deg of the ball's axis that is
not white (luma at most the middle between the iris's and the white's, the iris and the white taken as eye_ring.py takes them) becomes pure
blue (0, 0, 1). --pupil magenta writes the pupil's points pure magenta (1, 0, 1) in place of green: the page's light takes an eyeball's px
whose own green stands over about 0.2 for the white and draws it in the white's colour (src/world/lights.ts, the light's, from the joiner's
2e3f4fe7 on), so a green mark is drawn as white there and no reader finds the pupil; magenta has no green and is drawn as it is. Nothing else is written (no point, normal, triangle, shape, picture, material). The report says per eyeball: the points
marked, the pupil's and the iris's widest angle from the axis and their radius in mm on the ball, and the share of the marked area (at rest,
triangles whose three points are marked alike) that is pupil.

read: in each still (drawn by seat_pair.mjs or ring_still.mjs with the marked copy as the head) it counts, inside --box, the pixels that are
the pupil's (G over 40 and over twice R and twice B; or, for a magenta mark, magenta()'s rule below) and the iris's (B over 40 and over twice R and twice G), split into the picture's left
and right eye at the widest empty column gap, with each count's box. A marked point in the light's own highlight goes white and is not
counted; a triangle between a green and a blue point draws mixed colours that count as neither.
What it says: how many pixels of the pupil the lids, the head and the view leave to be seen at that still, beside the iris's. What it does not
say: how the eye looks. The marked copy is for counting only and no picture of it is a proof of the look.
"""
import argparse, json, sys, os, hashlib
import numpy as np
def magenta(R, G, B, iris):
    """The px of a pupil marked magenta (pupil_mark.py mark --pupil magenta): R over 40, R and B each over twice G, B over a third of R and
    under one and a half times R, and joined through such px and the iris's px to a px of the iris's mark (the page holds other px of
    such colours away from the eyes; under a lid the mark is drawn dim and its B falls under 40 before its R does)."""
    from scipy import ndimage
    m = (R > 40) & (R > 2 * G) & (B > 2 * G) & (3 * B > R) & (3 * R > 2 * B); lab, _ = ndimage.label(m | iris, structure=np.ones((3, 3))); keep = np.unique(lab[iris])
    return m & np.isin(lab, keep[keep > 0])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LUM = np.array([0.2126, 0.7152, 0.0722])
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def mark(a):
    import glbio
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/pupil_mark.py mark', read=os.path.basename(a.glb), readSha256=sha(a.glb), eyes={})
    for name in ('eyeball_L', 'eyeball_R'):
        nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
        P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); C16 = glbio.acc(J, B, pr['attributes']['COLOR_0']); C = C16.astype(float) / 65535.0
        if a.marks_as_in:  # the pupil and the iris are told by the colours ANOTHER file of the same points holds (a file whose pupil no longer stands under --pupil-luma is marked at the same points)
            Jo, Bo = glbio.load(a.marks_as_in); po = Jo['meshes'][next(n for n in Jo['nodes'] if n.get('name') == name)['mesh']]['primitives'][0]
            assert np.array_equal(np.asarray(glbio.acc(Jo, Bo, po['attributes']['POSITION']), float), P), 'the other file does not hold the same points of ' + name
            C = glbio.acc(Jo, Bo, po['attributes']['COLOR_0']).astype(float) / 65535.0; rep['marksTakenAsIn'] = dict(file=os.path.basename(a.marks_as_in), sha256=sha(a.marks_as_in))
        T = np.asarray(glbio.acc(J, B, pr['indices']), int).reshape(-1, 3)
        r = np.linalg.norm(P, axis=1); ax = P[int(np.argmax(r))] / r.max(); ang = np.degrees(np.arccos(np.clip(P @ ax / np.maximum(r, 1e-12), -1, 1))); lum = C[:, :3] @ LUM
        keys = np.round(ang, 1); ring_mean = lambda k: C[keys == k, :3].mean(0)
        inner = [k for k in sorted(set(keys.tolist())) if k < a.rim_deg]; front = [k for k in sorted(set(keys.tolist())) if k < a.iris_deg]
        li = max(float(ring_mean(k) @ LUM) for k in inner); lw = max(float(ring_mean(k) @ LUM) for k in front)
        pupil = lum < a.pupil_luma; iris = (~pupil) & (ang < a.iris_deg) & (lum <= (li + lw) / 2)
        out = C16.copy()
        if a.whole_ball: out[:, :3] = (65535, 0, 0)  # --whole-ball: every other point of the ball pure red, so a still shows where the ball is seen (lid_edge.py)
        out[pupil, :3] = (65535, 0, 65535) if a.pupil == 'magenta' else (0, 65535, 0); out[iris, :3] = (0, 0, 65535); glbio.put(J, B, pr['attributes']['COLOR_0'], out)
        area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2; scale = 1000.0 if r.max() < 1 else 1.0
        ap_ = float(area[pupil[T].all(1)].sum()); ai = float(area[iris[T].all(1)].sum()); mixed = float(area[(pupil[T].any(1) | iris[T].any(1)) & ~pupil[T].all(1) & ~iris[T].all(1)].sum())
        rep['eyes'][name] = dict(points=len(P), pupilPoints=int(pupil.sum()), irisPoints=int(iris.sum()), ballRadiusMm=round(float(np.median(r)) * scale, 2),
                                 pupilWidestDeg=round(float(ang[pupil].max()), 1), irisWidestDeg=round(float(ang[iris].max()), 1),
                                 pupilRadiusMm=round(float(np.median(r) * np.sin(np.radians(ang[pupil].max()))) * scale, 2), irisRadiusMm=round(float(np.median(r) * np.sin(np.radians(ang[iris].max()))) * scale, 2),
                                 pupilShareOfTheMarkedAreaAtRest=round(ap_ / max(ap_ + ai, 1e-12), 3), areaOfTrianglesBetweenTheMarksShareOfAllMarked=round(mixed / max(ap_ + ai + mixed, 1e-12), 3))
    glbio.save(a.out, J, B); rep.update(wholeBallMarkedRed=bool(a.whole_ball), pupilMarked=a.pupil, wrote=a.out, sha256=sha(a.out), is_='a marked trial copy for counting, never a head file')
    print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def read(a):
    from PIL import Image
    rep = dict(tool='pipeline/heads/donnie/tripo/pupil_mark.py read', box=a.box, stills=[])
    for p in a.stills:
        im = np.asarray(Image.open(p).convert('RGB'), float); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')] if a.box else (0, 0, im.shape[1], im.shape[0]); c = im[y0:y1, x0:x1]
        R, G, B = c[..., 0], c[..., 1], c[..., 2]; iri = (B > 40) & (B > 2 * R) & (B > 2 * G); pup = ((G > 40) & (G > 2 * R) & (G > 2 * B)) | magenta(R, G, B, iri)
        cols = np.where((pup | iri).any(0))[0]; row = dict(still=os.path.basename(p), stillSha256=sha(p), px=[im.shape[1], im.shape[0]], eyes=[])
        if len(cols):
            gaps = np.diff(cols); cut = int(cols[int(np.argmax(gaps))]) + 1 if len(gaps) and gaps.max() > 8 else None
            parts = [(0, cut), (cut, c.shape[1])] if cut else [(0, c.shape[1])]
            for (s, e) in parts:
                e_ = dict()
                for nm, m in (('pupil', pup[:, s:e]), ('iris', iri[:, s:e])):
                    ys, xs = np.where(m)
                    e_[nm + 'Px'] = int(m.sum()); e_[nm + 'Box'] = [int(xs.min()) + s + x0, int(ys.min()) + y0, int(xs.max()) + s + x0, int(ys.max()) + y0] if len(ys) else None
                e_['pupilShareOfTheMarkedPx'] = round(e_['pupilPx'] / max(e_['pupilPx'] + e_['irisPx'], 1), 3); row['eyes'].append(e_)
        rep['stills'].append(row)
    print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def main():
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    m = sub.add_parser('mark'); m.add_argument('--glb', required=True); m.add_argument('--out', required=True); m.add_argument('--report')
    m.add_argument('--rim-deg', type=float, default=18.0); m.add_argument('--iris-deg', type=float, default=30.0); m.add_argument('--pupil-luma', type=float, default=0.006); m.add_argument('--whole-ball', action='store_true'); m.add_argument('--marks-as-in'); m.add_argument('--pupil', choices=('green', 'magenta'), default='green')
    r = sub.add_parser('read'); r.add_argument('stills', nargs='+'); r.add_argument('--box'); r.add_argument('--report')
    a = ap.parse_args(); (mark if a.cmd == 'mark' else read)(a)

if __name__ == '__main__':
    main()
