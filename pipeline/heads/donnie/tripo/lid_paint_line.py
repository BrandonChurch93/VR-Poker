"""lid_paint_line.py: the lower lid's edge on the file beside the lower end of HIS PAINTED EYE, every 0.5 mm across each ball (numpy; no render).

    python3 lid_paint_line.py --film donnie-head.film.glb --rough donnie-head.rough.glb --his donnie_head_tripo_5b6fceb5.glb --place cut.json
                              --kinds donnie.kinds.tri.npz --out lid_paint_line_on_the_file.json

Why: lid_teeth.py --his reads where the tier's BALL comes out of his file's surface. His file has no ball of its own: his eye is paint on
one surface, and the tier's ball stands partly in front of the skin he painted as lid. So that edge is not his lid's line. His lid's line is
where his painted white and iris end (the triangles of kind 5 in donnie.kinds.tri.npz, the kinds tripo_cut.py cut him by), which is what
lid_line.py read at five places when the rims were laid on it (ca862222, B1187 (3)).
Straight from the front, his surface placed in the head's frame by cut.json (his_surface.py). For each tier and ball, at every 0.5 mm from
-12 to +12 mm from the ball's middle (eyeball_R: + is toward the nose; eyeball_L: + is toward the outer corner), heights in mm UNDER the
ball's middle:
  painted   the lowest place of his painted eye within 0.15 mm of that column (the edges of the kind 5 triangles, 9 places an edge);
  tier      the tier's lower edge at rest (lid_teeth.py at 0.1 mm);
  hisSurfaceAgainstTheBall   lid_teeth.py --his at that column (what the row of B1824 (1) was read against).
Said per ball: how far the tier's edge stands from the painted line at most and where, how many of the columns stand 0.5 mm or more from
it, and the painted line's own greatest step between neighbouring columns. His file is only read (never in git; its sha256 is written).
What it does not say: how the eye looks, or what a still from the seat shows.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import his_surface, glbedit, eye_rows as er
ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'his', 'place', 'kinds', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
Pm, T, how = his_surface.placed(a.his, a.place); kind = np.load(a.kinds)['kind']; assert len(kind) == len(T), 'the kinds are not of his file'; Te = T[kind == 5]
def teeth(glb, his):
    p = subprocess.run([sys.executable, os.path.join(here, 'lid_teeth.py'), glb] + (['--his', a.his, '--place', a.place] if his else []), capture_output=True, text=True)
    assert p.returncode == 0, p.stderr[-400:]; return json.loads(p.stdout.strip().splitlines()[-1])['eyes']
out = dict(tool='pipeline/heads/donnie/tripo/lid_paint_line.py', his=dict(file=os.path.basename(a.his), sha256=sha(a.his), paintedEyeTriangles=int(len(Te)), kinds=os.path.basename(a.kinds), kindsSha256=sha(a.kinds), placedBy=os.path.basename(a.place)),
           says='heights in mm under the ball\'s middle, straight from the front, at rest; + mm from the ball\'s middle is toward the nose on eyeball_R and toward the outer corner on eyeball_L', tiers={})
for tier in ('film', 'rough'):
    glb = getattr(a, tier); J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); M = er.load(glb); h0 = M['head']['P'][0] - np.asarray(m['P'], np.float64)[0]
    Q = Pm / 1000.0 + h0; own, his = teeth(glb, False), teeth(glb, True); row = dict(headSha256=sha(glb), balls={})
    for side in ('R', 'L'):
        e = er.eye(M, side, 0.0001, whole=True); tri = Q[Te]; tri = tri[(np.abs(tri[:, :, 0] - e['ecx']) < 0.02).all(1)]
        pts = np.concatenate([tri[:, i] * (1 - t) + tri[:, j] * t for i, j in ((0, 1), (1, 2), (2, 0)) for t in np.linspace(0, 1, 9)]); xm = (pts[:, 0] - e['ecx']) * 1000; ym = (e['ecy'] - pts[:, 1]) * 1000
        eo = own['eyeball_' + side]['lowerEdgeMmUnderTheBallsMiddleEveryHalfMm']; eh = his['eyeball_' + side]['lowerEdgeMmUnderTheBallsMiddleEveryHalfMm']; cols = {}
        for kx in sorted(eo, key=float):
            sel = np.abs(xm - float(kx)) < 0.15
            if sel.any(): cols[kx] = dict(painted=round(float(ym[sel].max()), 1), tier=eo[kx], hisSurfaceAgainstTheBall=eh.get(kx))
        ks = list(cols); d = {k: round(cols[k]['painted'] - cols[k]['tier'], 1) for k in ks}; w = max(ks, key=lambda k: abs(d[k])); pv = [cols[k]['painted'] for k in ks]; st = [abs(pv[i + 1] - pv[i]) for i in range(len(pv) - 1)]; si = int(np.argmax(st))
        row['balls']['eyeball_' + side] = dict(columnsRead=len(ks), tiersEdgeStandsFromThePaintedLineAtMostMm=abs(d[w]), atMmFromTheBallsMiddle=float(w), tiersEdgeIsAboveThePaintedLineThere=d[w] > 0,
                                               columnsHalfAMmOrMoreFromThePaintedLine=[k for k in ks if abs(d[k]) >= 0.5], paintedLinesOwnGreatestStepMmBetweenNeighbours=round(float(st[si]), 1), paintedStepAtMm=float(ks[si]), everyHalfMm=cols)
    out['tiers'][tier] = row
json.dump(out, open(a.out, 'w'), indent=1)
print(json.dumps({t: {b: (v['tiersEdgeStandsFromThePaintedLineAtMostMm'], v['atMmFromTheBallsMiddle'], v['columnsHalfAMmOrMoreFromThePaintedLine']) for b, v in r['balls'].items()} for t, r in out['tiers'].items()}))
