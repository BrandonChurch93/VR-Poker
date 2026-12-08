"""lid_looks.py: the lower lid's edge on the file with each ball TURNED as the page turns it, at the looks the page draws (numpy; no render).

    python3 lid_looks.py --film donnie-head.film.glb --rough donnie-head.rough.glb --his donnie_head_tripo_5b6fceb5.glb --place cut.json
                         --kinds donnie.kinds.tri.npz --out lid_looks_on_the_file.json

Why (B1971 (3)): lid_paint_line.py (bar 0.5 mm) and lid_teeth.py (bar under 0.5 mm) read the file at its rest, the balls as the file has
them. The painted disc stands 1.6 mm proud of the white (ball_rings.py), so where the lower lid's skin stands nearer the white than that,
the disc comes through it once the ball turns under it. The page never draws a ball with no aim laid.
The looks, each ball turned about its own middle as src/faces/head.ts turns it (Euler YXZ: yaw about the head's up, then pitch; yaw + is to
his left, pitch + is down), and the head's shapes laid as src/faces/live.ts lays them (a shape's share = degrees over the eye's most:
in 30, out 32, up 22, down 26; the most a look uses is 0.9 of that, config/showcase.json eyeUse):
  rest            no turn, no shape (the two readers' own state)
  towardTheNose   27 degrees toward the nose, eyeLookIn 0.9
  away            28.8 degrees away from the nose, eyeLookOut 0.9
  up              19.8 degrees up, eyeLookUp 0.9
  downAtTheCards  the page's look at his cards (hand.whole, seed 2, tick 4555, as the page's probe prints it on the heads' tip 165cafa0): 9.11 degrees
                  down, his left ball 14.57 degrees toward the nose, his right 4.08 degrees away; eyeLookDown 0.3504, eyeBlink 0.0347,
                  eyeLookInLeft 0.4855, eyeLookOutRight 0.1275
  held            the look held on the player from the seat: his left ball 13.75 degrees out, his right 17.97 degrees in, both 2.96 degrees
                  down; eyeLookOutLeft 0.4296, eyeLookInRight 0.5989, eyeLookDown 0.114, eyeBlink 0.0101 (the shapes the page had set in the
                  held stills' records)
  heldEachBallOnItsOwnLine   the same look on the faces' page 75eaf0d8, where each ball is aimed along its own forward (B2174 (2)): his
                  left ball 4.04 degrees to his right and 2.77 down, his right 10.48 degrees to his left and 4.31 down; eyeLookOutLeft
                  0.0637, eyeLookInRight 0.2081, eyeLookDown 0.0579, eyeBlink 0.0107 (the film still's record on scratch f0953755)
Each look is read twice: lidsAtRest (the ball turned, no shape laid: what the rest shape alone does) and pagesLids (the ball turned and the
look's shapes laid: what the page draws). Straight from the front, every column of each ball's box at 0.1 mm, a place is the ball's where
the ball is the nearest surface. Said per tier, look, reading and ball:
  fromHisPaintedLine   how far the lower edge stands from the lower end of his painted eye at most (lid_paint_line.py's reading, every 0.5 mm
                       from -12 to +12 mm of the ball's middle), where, and the columns 0.5 mm or more from it. With the look's shapes laid
                       his line is carried with the skin: the place of the tier's skin 0.5 mm under his line at rest is followed into the
                       look and the line's place moves as that place moves.
  ownStep              the lower edge's greatest step from its median over 5.4 mm (lid_teeth.py's reading), and where.
  discThroughTheSkin   the places where the ball shows although a plain ball of the white's own radius about the ball's middle would be
                       hidden there by the skin (the skin 0.1 mm or more in front of it, the readers' own rule): the proud disc through
                       the lid's skin. Places, mm2, how far the disc stands in
                       front of the skin at most, and how far under the ball's middle the places lie.
His file is only read (never in git). What it does not say: how the eye looks, or what a still from the seat shows.
"""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import his_surface, glbedit, eye_rows as er
from lid_clear import raster
ap = argparse.ArgumentParser()
for k in ('film', 'rough', 'his', 'place', 'kinds', 'out'): ap.add_argument('--' + k, required=True)
ap.add_argument('--more-looks');   # json {name: {"L": [yaw, pitch], "R": [yaw, pitch], "shapes": {..}}}: looks read beside the tool's own (for readings outside the rows; the rows' json is written without it)
ap.add_argument('--step-mm', type=float, default=0.1); ap.add_argument('--window-mm', type=float, default=5.4); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); step = a.step_mm / 1000.0
LOOKS = {  # per ball: yaw (+ to his left), pitch (+ down), degrees; the head's shapes
    'rest': dict(L=(0, 0), R=(0, 0), shapes={}),
    'towardTheNose': dict(L=(-27.0, 0), R=(27.0, 0), shapes={'eyeLookInLeft': 0.9, 'eyeLookInRight': 0.9}),
    'away': dict(L=(28.8, 0), R=(-28.8, 0), shapes={'eyeLookOutLeft': 0.9, 'eyeLookOutRight': 0.9}),
    'up': dict(L=(0, -19.8), R=(0, -19.8), shapes={'eyeLookUpLeft': 0.9, 'eyeLookUpRight': 0.9}),
    'downAtTheCards': dict(L=(-14.565, 9.11), R=(-4.08, 9.11), shapes={'eyeLookDownLeft': 0.3504, 'eyeLookDownRight': 0.3504, 'eyeBlinkLeft': 0.0347, 'eyeBlinkRight': 0.0347, 'eyeLookInLeft': 0.4855, 'eyeLookOutRight': 0.1275}),
    'held': dict(L=(13.75, 2.96), R=(17.97, 2.96), shapes={'eyeLookOutLeft': 0.4296, 'eyeLookInRight': 0.5989, 'eyeLookDownLeft': 0.114, 'eyeLookDownRight': 0.114, 'eyeBlinkLeft': 0.0101, 'eyeBlinkRight': 0.0101}),
    'heldEachBallOnItsOwnLine': dict(L=(-4.04, 2.77), R=(10.48, 4.31), shapes={'eyeLookOutLeft': 0.0637, 'eyeLookInRight': 0.2081, 'eyeLookDownLeft': 0.0579, 'eyeLookDownRight': 0.0579, 'eyeBlinkLeft': 0.0107, 'eyeBlinkRight': 0.0107}),
}
if a.more_looks: LOOKS.update({k: dict(L=tuple(v['L']), R=tuple(v['R']), shapes=v['shapes']) for k, v in json.load(open(a.more_looks)).items()})
def turn(yaw, pitch):
    y, p = np.radians(yaw), np.radians(pitch); Ry = np.array([[np.cos(y), 0, np.sin(y)], [0, 1, 0], [-np.sin(y), 0, np.cos(y)]]); Rx = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]]); return Ry @ Rx
Pm, T, how = his_surface.placed(a.his, a.place); kind = np.load(a.kinds)['kind']; assert len(kind) == len(T), 'the kinds are not of his file'; Te = T[kind == 5]
half = int(round(a.window_mm / a.step_mm / 2)); skip = int(round(1.5 / a.step_mm))
out = dict(tool='pipeline/heads/donnie/tripo/lid_looks.py', his=dict(file=os.path.basename(a.his), sha256=sha(a.his), kinds=os.path.basename(a.kinds), kindsSha256=sha(a.kinds), placedBy=os.path.basename(a.place)),
           looks={k: dict(yawPitchDegHisLeftBall=list(v['L']), yawPitchDegHisRightBall=list(v['R']), shapes=v['shapes']) for k, v in LOOKS.items()}, stepMm=a.step_mm, windowMm=a.window_mm,
           says='yaw + is to his left, pitch + is down; + mm from the ball\'s middle is toward the nose on eyeball_R and toward the outer corner on eyeball_L; heights in mm under the ball\'s middle', tiers={})
for tier in ('film', 'rough'):
    glb = getattr(a, tier); J, B = glbedit.load(glb); m = glbedit.read(J, B, 'head'); M = er.load(glb); head = M['head']; I = head['I']; h0 = head['P'][0] - np.asarray(m['P'], np.float64)[0]
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(head['P']), int); skin = I[(part[I] == 0).all(1)]
    Q0 = head['P']; Qh = Pm / 1000.0 + h0; row = dict(headSha256=sha(glb), looks={})
    mid = {}
    for n in J['nodes']:
        if 'mesh' in n and J['meshes'][n['mesh']]['name'] in ('eyeball_L', 'eyeball_R'): mid[J['meshes'][n['mesh']]['name'][-1]] = np.array(n.get('translation') or [0, 0, 0], np.float64)
    base = {}
    for side in ('R', 'L'):
        e = er.eye(M, side, step, whole=True); x0, x1, y0, y1 = e['box']; ball = M['eyeball_' + side]; c = mid[side]; rw = float(np.linalg.norm(ball['P'] - c, axis=1).min())
        tri = Qh[Te]; tri = tri[(np.abs(tri[:, :, 0] - e['ecx']) < 0.02).all(1)]
        pts = np.concatenate([tri[:, i] * (1 - t) + tri[:, j] * t for i, j in ((0, 1), (1, 2), (2, 0)) for t in np.linspace(0, 1, 9)]); xm = (pts[:, 0] - e['ecx']) * 1000; ym = (e['ecy'] - pts[:, 1]) * 1000
        line = {}
        for xk in np.arange(-12.0, 12.01, 0.5):
            sel = np.abs(xm - xk) < 0.15
            if sel.any(): line['%+.1f' % xk] = (e['ecx'] + xk / 1000.0, e['ecy'] - float(ym[sel].max()) / 1000.0)
        zr, tr = raster(Q0, skin, x0, x1, y0, y1, step); anchors = {}
        for k, (lx, ly) in line.items():  # the tier's skin 0.5 mm under his line at rest: the triangle and the place's weights in it
            ix = int((lx - x0) / step); iy = int((ly - 0.0005 - y0) / step)
            if not (0 <= ix < tr.shape[1] and 0 <= iy < tr.shape[0]) or tr[iy, ix] < 0: continue
            t = skin[tr[iy, ix]]; A, Bq, C = Q0[t]; px, py = x0 + (ix + 0.5) * step, y0 + (iy + 0.5) * step; den = (Bq[1] - C[1]) * (A[0] - C[0]) + (C[0] - Bq[0]) * (A[1] - C[1])
            w0 = ((Bq[1] - C[1]) * (px - C[0]) + (C[0] - Bq[0]) * (py - C[1])) / den; w1 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den
            anchors[k] = (t, np.array([w0, w1, 1 - w0 - w1]), np.array([px, py]))
        base[side] = dict(e=e, ball=ball, c=c, rw=rw, line=line, anchors=anchors)
    for look, L in LOOKS.items():
        lr = {}
        for reading, w in (('lidsAtRest', {}), ('pagesLids', L['shapes'])):
            if look == 'rest' and reading == 'pagesLids': continue
            Q = er.posed(head, w); rr = {}
            for side in ('R', 'L'):
                b = base[side]; e = b['e']; x0, x1, y0, y1 = e['box']; Pb = b['c'] + (b['ball']['P'] - b['c']) @ turn(*L[side]).T
                ze = er.zbuffer(Pb, b['ball']['I'], x0, x1, y0, y1, step); zh, tid = raster(Q, skin, x0, x1, y0, y1, step); vis = (ze > -1e8) & (ze >= zh - 1e-4); ny, nx = vis.shape
                cols = np.where(vis.sum(0) >= 3)[0]; d = dict(columns=int(len(cols)))
                if len(cols) > 2 * skip + 3:
                    lo = np.array([np.where(vis[:, cc])[0].min() for cc in cols]); med = np.array([np.median(lo[max(0, i - half):i + half + 1]) for i in range(len(lo))]); st = (lo - med) * a.step_mm; st[:skip] = 0; st[-skip:] = 0; k = int(np.argmax(np.abs(st)))
                    d['ownStep'] = dict(greatestStepMm=round(float(abs(st[k])), 2), atMmFromTheBallsMiddle=round((x0 + (cols[k] + 0.5) * step - e['ecx']) * 1000, 1)); col_of = {int(cc): i for i, cc in enumerate(cols)}; dist = {}
                    for kx, (lx, ly) in b['line'].items():
                        if reading == 'pagesLids':
                            if kx not in b['anchors']: continue
                            t, wt, at = b['anchors'][kx]; now = (wt[:, None] * Q[t]).sum(0)[:2]; lx, ly = lx + now[0] - at[0], ly + now[1] - at[1]
                        cc = int((lx - x0) / step)
                        if cc in col_of: dist[kx] = round(float((e['ecy'] - ly) * 1000 - (e['ecy'] - (y0 + (lo[col_of[cc]] + 0.5) * step)) * 1000), 1)   # + : the tier's edge is above his line (skin over his paint); - : the ball shows under his line
                    if dist:
                        wk = max(dist, key=lambda q: abs(dist[q])); d['fromHisPaintedLine'] = dict(columnsRead=len(dist), atMostMm=abs(dist[wk]), atMmFromTheBallsMiddle=float(wk), theBallShowsUnderHisLineThere=dist[wk] < 0, columnsHalfAMmOrMore=[q for q in dist if abs(dist[q]) >= 0.5], everyHalfMm=dist)
                X, Y = np.meshgrid(x0 + (np.arange(nx) + 0.5) * step, y0 + (np.arange(ny) + 0.5) * step); r2 = b['rw'] ** 2 - (X - b['c'][0]) ** 2 - (Y - b['c'][1]) ** 2; zs = np.where(r2 > 0, b['c'][2] + np.sqrt(np.maximum(r2, 0)), -1e9)
                thr = vis & (tid >= 0) & (zs < zh - 1e-4) & (zs > -1e8); n = int(thr.sum()); ys = (e['ecy'] - Y[thr]) * 1000
                d['discThroughTheSkin'] = dict(places=n, mm2=round(n * a.step_mm ** 2, 2), discInFrontOfTheSkinAtMostMm=round(float((ze - zh)[thr].max()) * 1000, 2) if n else 0.0, mmUnderTheBallsMiddleFromTo=[round(float(ys.min()), 1), round(float(ys.max()), 1)] if n else [], underTheMiddle=int((ys > 0).sum()) if n else 0)
                rr['eyeball_' + side] = d
            lr[reading] = rr
        row['looks'][look] = lr
    out['tiers'][tier] = row
out['commit'] = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=here).stdout.strip()
json.dump(out, open(a.out, 'w'), indent=1)
for tier, row in out['tiers'].items():
    for look, lr in row['looks'].items():
        for reading, rr in lr.items():
            for ball, d in rr.items():
                p = d.get('fromHisPaintedLine', {}); s = d.get('ownStep', {}); t = d['discThroughTheSkin']
                print('%-5s %-14s %-10s %s  line %s mm at %s (%s columns over)  step %s mm  disc through the skin %s places, %s mm2, %s mm, under the middle %s' % (tier, look, reading, ball, p.get('atMostMm'), p.get('atMmFromTheBallsMiddle'), len(p.get('columnsHalfAMmOrMore', [])), s.get('greatestStepMm'), t['places'], t['mm2'], t['discInFrontOfTheSkinAtMostMm'], t['underTheMiddle']))
