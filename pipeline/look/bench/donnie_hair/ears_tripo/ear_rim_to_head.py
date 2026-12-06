"""The turned-under rim of an ear piece set close under the head's own panes, so the head's cut edge makes no step over the piece.

    python3 -B ear_rim_to_head.py --ears <piece.npz, written in place> --head <the builder's bound head.glb> --bound <the piece as he bound it .npz>
        [--gap 0.04] [--reach 0.45] [--flush 1.5] [--raiseOnly 1] [--leave 12,34] [--box z0,y0,z1,y1 mm] [--side 0|1] [--json out.json]

Why: the rim is turned 0.2 mm under Brandon's surface so the head covers it; the builder's head stands a little off Brandon's surface too, and the two add to
a step of 0.02 to 0.3 mm at the head's cut edge, which a still lit by the sky draws as a dark zigzag line in the hair (Sal's film places L-G, R-D).
Each point of the piece that is turned under (`under` over 0) and not welded is moved along its own normal until the head's nearest pane on that line (within
--reach mm, before or behind) stands --gap mm before it. Points with no pane of the head within reach are left. The head's panes are the head mesh's rows that
do not stand wholly at places of the piece's points; idle rows (no area) are not panes. Only `co` changes.
--flush: a turned-under point with NO pane of the head on its line at all (within 5 mm: the head is cut away over it, so the eye sees it beside the head's cut
edge) is moved along its normal to the level of the head's nearest place, where that place is within --flush mm and the move within --reach: level with the edge,
no gap, since nothing lies over it. Without --flush such points are left.
--raiseOnly 1: a point is only ever moved outward (towards the head's pane before it); a point the head stands behind is left, since sinking it
makes the step at the head's edge beside it larger (read ear_step.py).
--side: only the points of that side (0 his left, 1 his right); with --box, for a second pass at one place.
--leave: points of the piece named here are not moved (where sinking a point under the head opens a see-through place: read ear_slits.py after every run).
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g, ear_surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); E = dict(np.load(arg['--ears'], allow_pickle=True)); A = np.load(arg['--bound'], allow_pickle=True); J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); gap = float(arg.get('--gap', 0.04)); reach = float(arg.get('--reach', 0.45))
P = M['P'] * 1000.0; T = M['T']; ne = len(A['co']); n0 = [int(h) for h in np.nonzero(np.abs(M['P'] - A['co'][0]).max(1) == 0)[0] if h + ne <= len(P) and np.abs(M['P'][h:h + ne] - A['co']).max() == 0]; assert len(n0) == 1, n0
n0 = n0[0]; own = set(map(bytes, M['P'][n0:n0 + ne])); atOwn = np.array([bytes(q) in own for q in M['P']]); H = T[~atOwn[T].all(1)]; hp = P[H]; ar = np.linalg.norm(np.cross(hp[:, 1] - hp[:, 0], hp[:, 2] - hp[:, 0]), axis=1); hp = hp[ar > 1e-9]; a0 = hp[:, 0]; e1 = hp[:, 1] - a0; e2 = hp[:, 2] - a0; cen = hp.mean(1)
co = E['co'].astype(np.float64) * 1000.0; no = E['no'].astype(np.float64); no /= np.linalg.norm(no, axis=1)[:, None]; box = [float(v) for v in arg['--box'].split(',')] if '--box' in arg else None; moved = []; was = []; level = []; flush = float(arg['--flush']) if '--flush' in arg else None
if flush is not None: us, iv = np.unique(H[ar > 1e-9], return_inverse=True); SF = ear_surf.Surf(P[us], iv.reshape(-1, 3))
leave = [int(v) for v in arg['--leave'].split(',')] if '--leave' in arg else []
UP = arg.get('--raiseOnly', '0') == '1'
SIDE = int(arg['--side']) if '--side' in arg else None; setPts = []
for i in np.nonzero((E['under'] > 0) & (E['weld'] < 0))[0]:
    p = co[i]; d = no[i]
    if i in leave or (SIDE is not None and E['side'][i] != SIDE): continue
    if box and not (box[0] <= p[2] <= box[2] and box[1] <= p[1] <= box[3]): continue
    m = np.abs(cen - p).max(1) < 12; A0 = a0[m]; E1 = e1[m]; E2 = e2[m]; h = np.cross(d, E2); det = (E1 * h).sum(1); ok = np.abs(det) > 1e-12; s = p - A0; u = (s * h).sum(1) / np.where(ok, det, 1); q = np.cross(s, E1); v = (q @ d) / np.where(ok, det, 1); t = (E2 * q).sum(1) / np.where(ok, det, 1)
    t = t[ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (np.abs(t) <= 5.0)]
    if not len(t):
        if flush is None: continue
        dq, cq, _ = SF.closest(p[None]); tq = float((cq[0] - p) @ d)
        if dq[0] > flush or abs(tq) > reach or (UP and tq <= 0): continue
        co[i] = p + d * tq; level.append(tq); continue
    t = t[np.abs(t) <= reach]
    if not len(t): continue
    t = t[np.argmin(np.abs(t))]
    if UP and t - gap <= 0: continue
    was.append(float(t)); co[i] = p + d * (t - gap); moved.append(float(t - gap)); setPts.append(int(i))
E['co'] = (co / 1000.0).astype(E['co'].dtype); np.savez(arg['--ears'], **E); mv = np.abs(np.array(moved)); was = np.array(was)
said = dict(tool='ear_rim_to_head.py', head=os.path.basename(arg['--head']), gapMm=gap, reachMm=reach, pointsTurnedUnderNotWelded=int(((E['under'] > 0) & (E['weld'] < 0)).sum()), pointsSet=int(len(mv)), theHeadStoodBeforeThemMm_mean_median_least_most=[round(float(v), 3) for v in (was.mean(), np.median(was), was.min(), was.max())],
            ofThemTheHeadBehindThePoint=int((was < 0).sum()), movedMm_mean_p95_most=[round(float(v), 3) for v in (mv.mean(), np.percentile(mv, 95), mv.max())],
            raiseOnly=UP, side=SIDE, box_zy_mm=box, pointsSetByNumber=setPts if len(setPts) <= 40 else None, pointsLeftByName=leave, flushMm=flush, pointsWithNoPaneOverThemSetLevel=len(level), theirMoveMm_mean_least_most=[round(float(v), 3) for v in (np.mean(level), np.min(level), np.max(level))] if level else None); print(json.dumps(said))
if '--json' in arg: json.dump(said, open(arg['--json'], 'w'), indent=1)
