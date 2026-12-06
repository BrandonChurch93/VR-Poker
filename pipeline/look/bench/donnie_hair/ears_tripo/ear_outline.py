"""The piece's outline brought out to Brandon's outline where the eye looks past it from the side (B1331 (5): the two places behind Vince's right helix's top).

    python3 -B ear_outline.py --ears <name>_ears.<tier>.npz --his <folder: P.npy I.npy> --frames frames.json --key vince.rough
        --at "hisRight:ymin,ymax,zmin,zmax;hisRight:..." [--grow 3 --rounds 2 --reach 1.5 --ends 1 --endsAt "hisRight:ymin,ymax,zmin,zmax" --clear 0.6 --fold 6 --turn 0.5 --face 0 --json out.json]

MEASURED cause (Vince's rough piece on merge 4's rough head, his right, ear_pit_trace.py): along the helix's top and its upper back the reduced piece's points
lie on Brandon's surface but not on his OUTLINE as seen from the side, and the straight edges between them cut inside his curve by up to about 1 mm; through
that thin band the eye meets the piece's own skin behind the helix, 8 to 13 mm behind his surface.

Here, inside each box of --at (head mm, grown by --grow), every edge of the piece that is an outline edge from the side (one of its two triangles faces the
eye, the other faces away; a free rim edge is not one) is split at its middle, and the new point is set on the point of Brandon's surface within --reach mm
of the middle that stands furthest OUT across the outline (away from the piece, in the picture's plane), if that point's surface is seen edge-on (its normal
within 30 degrees of the picture's plane) and it gains 0.03 to --reach mm; else on the nearest place of his surface. With --ends 1 the two ends of each such
edge are moved the same way first (never a welded point, a strip's or a plug's). --rounds times. The unwrapping of a new point is the middle of its edge's.
An edge of a fold INSIDE the ear (the helix's roll over the scapha) is such an edge too and is left alone: --clear mm beyond the edge in the picture the
piece's own surface stands less than --fold mm behind it (first run without this: a dark sliver opened on Vince's left helix's inner edge, STATED from the still).
No fold is made: an end is not moved, and a middle goes to the nearest place of his surface instead, if a triangle would turn by more than the angle whose
cosine is --turn (default 0.5: 60 degrees) from what it was as the piece came (not from its last round's: the turns add up), or would face the eye where it faced away (second and fourth runs without this: a dark tick, then a thin dark
wedge of the helix's back drawn over its front at Vince's right helix's top, STATED from the stills); a middle that cannot go there either stays where it was.
A new point's normal is the middle of its edge's two (made one long), and a moved end keeps its own: with Brandon's own normal at the outline (edge-on) a
dark crease ran in from Vince's right helix's top (third run, STATED from the still).
So is an edge that looks toward the ear's middle (the middle of that side's points in the picture), and an edge beyond which the piece itself stands 0.5 mm
or more nearer the eye (the eye does not see it).
--face f: a change of facing counts only if the triangle then stands more than f toward or away from the eye (its normal's part along the eye's line); 0 counts every change.
--endsAt boxes: the ends are moved only inside these boxes (Vince's right: only the helix's upper back; with the ends moved at the helix's top a faint wedge still stood).
Says the edges split, the points moved and how far, the points and triangles added, and the moved and new points' distances to his surface.
"""
import sys, os, json, numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); GROW = float(arg.get('--grow', 3.0)); ROUNDS = int(arg.get('--rounds', 2)); REACH = float(arg.get('--reach', 1.5)); ENDS = int(arg.get('--ends', 1)); CLEAR = float(arg.get('--clear', 0.6)); FOLD = float(arg.get('--fold', 6.0)); TURN = float(arg.get('--turn', 0.5)); FACE = float(arg.get('--face', 0.0))
E = dict(np.load(arg['--ears'])); said = json.loads(str(E['said']))
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3)
boxes = []
for part in arg['--at'].split(';'):
    nm, _, v = part.partition(':'); y0, y1, z0, z1 = [float(x) for x in v.split(',')]; boxes.append((0 if nm == 'hisLeft' else 1, y0 - GROW, y1 + GROW, z0 - GROW, z1 + GROW))
endbox = None
if '--endsAt' in arg:      # the ends are moved only inside these boxes (as given, not grown)
    endbox = []
    for part in arg['--endsAt'].split(';'):
        nm, _, v = part.partition(':'); y0, y1, z0, z1 = [float(x) for x in v.split(',')]; endbox.append((0 if nm == 'hisLeft' else 1, y0, y1, z0, z1))
co = E['co'].astype(np.float64) * 1000.0; tri = E['tri'].astype(np.int64); side = E['side'].astype(np.int64); n0 = len(co); t0 = len(tri)
_n = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]); anc = _n / np.maximum(np.linalg.norm(_n, axis=1), 1e-12)[:, None]      # each triangle's normal as the piece came: its halves keep it
fixed = (E['weld'] >= 0) | (E['skirt'] if 'skirt' in E else np.zeros(n0, bool)) | (E['under'] > 0)
# his surface near the boxes
hm = HP[HI].mean(1); reg = np.zeros(len(HI), bool)
for s, y0, y1, z0, z1 in boxes: reg |= ((1 if s == 0 else -1) * hm[:, 0] > 0) & (hm[:, 1] > y0 - 6) & (hm[:, 1] < y1 + 6) & (hm[:, 2] > z0 - 6) & (hm[:, 2] < z1 + 6)
us, iv = np.unique(HI[reg], return_inverse=True); HT = iv.reshape(-1, 3); HQ = HP[us]; HIS = ear_surf.Surf(HQ, HT); tn = np.cross(HQ[HT[:, 1]] - HQ[HT[:, 0]], HQ[HT[:, 2]] - HQ[HT[:, 0]])
vn = np.zeros_like(HQ)
for k in range(3): np.add.at(vn, HT[:, k], tn)
vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-12)[:, None]; tree = cKDTree(HQ)
def out_point(m, o, reach):
    """the point of his surface within reach of m furthest out along o (a unit vector in the picture's plane), edge-on; None if none gains"""
    idx = tree.query_ball_point(m, reach)
    if not idx: return None, 0.0
    idx = np.array(idx); idx = idx[np.abs(vn[idx, 0]) < 0.5]
    if not len(idx): return None, 0.0
    gain = (HQ[idx] - m) @ o; k = int(np.argmax(gain))
    return (HQ[idx[k]], float(gain[k])) if 0.03 <= gain[k] <= reach else (None, 0.0)
unit = lambda v_: v_ / np.maximum(np.linalg.norm(v_, axis=1), 1e-12)[:, None]
res = dict(tool='ear_outline.py', turnLeastCos=TURN, faceMost=FACE, growMm=GROW, reachMm=REACH, rounds=[]); moved_all = {}
for rnd in range(ROUNDS):
    _, w = np.unique(np.round(co, 3), axis=0, return_inverse=True); w = w.ravel(); W = w[tri]
    nrm = np.cross(co[tri[:, 1]] - co[tri[:, 0]], co[tri[:, 2]] - co[tri[:, 0]]); sgT = np.where(side[tri[:, 0]] == 0, 1.0, -1.0); front = nrm[:, 0] * sgT > 0
    geo = {}; first = []
    for i, t in enumerate(W.tolist()):
        k = tuple(sorted(t))
        if k not in geo: geo[k] = i; first.append(i)      # a twin (the same three places the other way round) is read as its first
    edges = {}
    for i in first:
        t = W[i]
        for k in range(3):
            e = (min(t[k], t[(k + 1) % 3]), max(t[k], t[(k + 1) % 3])); edges.setdefault(e, []).append(i)
    mid2 = {s_: np.median(co[(side == s_) & ~fixed][:, 1:], axis=0) for s_ in (0, 1) if ((side == s_) & ~fixed).any()}; todo = []; inner = 0; hidden = 0; P2 = co[tri][:, :, 1:]; sd = side[tri[:, 0]]; cr = lambda u_, v_: u_[:, 0] * v_[:, 1] - u_[:, 1] * v_[:, 0]     # (welded edge, the front triangle, o)
    for e, ts in edges.items():
        if len(ts) != 2 or front[ts[0]] == front[ts[1]]: continue
        f = ts[0] if front[ts[0]] else ts[1]; pa = co[tri[f][W[f] == e[0]][0]]; pb = co[tri[f][W[f] == e[1]][0]]; pc = co[tri[f][(W[f] != e[0]) & (W[f] != e[1])][0]]; m = (pa + pb) / 2; s = int(side[tri[f, 0]])
        if not any(s == bs and y0 < m[1] < y1 and z0 < m[2] < z1 for bs, y0, y1, z0, z1 in boxes): continue
        d = (pb - pa)[1:]; o2 = np.array([-d[1], d[0]]); o2 /= max(np.linalg.norm(o2), 1e-9)
        if o2 @ (pc - m)[1:] > 0: o2 = -o2
        # the piece's OUTER outline only: an edge of a fold inside the ear (the helix's roll over the scapha) has the piece's own surface beyond it in the picture
        ms = np.nonzero(sd == s)[0]; A2, B2, C2 = P2[ms, 0], P2[ms, 1], P2[ms, 2]
        def behind(q2):      # how far behind the edge's middle each surface of the piece stands at a place of the picture (mm; under 0: nearer the eye)
            d1 = cr(B2 - A2, q2 - A2); d2 = cr(C2 - B2, q2 - B2); d3 = cr(A2 - C2, q2 - C2); dep = []
            for i in ms[((d1 >= 0) & (d2 >= 0) & (d3 >= 0)) | ((d1 <= 0) & (d2 <= 0) & (d3 <= 0))]:
                a3 = co[tri[i]]; wgt = np.linalg.lstsq(np.vstack([a3[:, 1:].T, np.ones(3)]), np.append(q2, 1.0), rcond=None)[0]; dep.append(float((m[0] - wgt @ a3[:, 0]) * (1.0 if s == 0 else -1.0)))
            return dep
        out_ = behind(m[1:] + o2 * CLEAR); away = float(o2 @ (m[1:] - mid2[s]))
        if os.environ.get('OUTLINE_SAY'): print('edge', s, [round(float(v), 1) for v in m], 'beyond', sorted(round(v, 2) for v in out_), 'away from the middle', round(away, 1))
        if any(v < -0.5 for v in out_): hidden += 1; continue      # the eye does not see this edge: the piece itself stands before the place beyond it
        if any(v < FOLD for v in out_) or away <= 0: inner += 1; continue
        todo.append((e, np.array([0.0, o2[0], o2[1]]), m))
    r = dict(outlineEdgesInTheBoxes=len(todo), foldEdgesInsideTheEarLeftAlone=inner, edgesTheEyeDoesNotSeeLeftAlone=hidden, endsMoved=0, endsMoveMm_mean_most=None, middlesSetOnHisOutline=0, middlesSetOnHisNearestPlace=0, middlesGainMm_mean_most=None)
    if ENDS:
        osum = {}
        for e, o, m in todo:
            for v in e: osum.setdefault(v, []).append(o)
        mv = []
        for v, os_ in osum.items():
            pts = np.nonzero(w == v)[0]
            if fixed[pts].any(): continue
            if endbox is not None and not any(side[pts[0]] == bs and y0 < co[pts[0], 1] < y1 and z0 < co[pts[0], 2] < z1 for bs, y0, y1, z0, z1 in endbox): continue
            o = np.sum(os_, axis=0); o /= max(np.linalg.norm(o), 1e-9); p, g_ = out_point(co[pts[0]], o, min(REACH, 1.0))
            if p is None: continue
            use = np.nonzero(np.isin(tri, pts).any(1))[0]; nb = anc[use]; was = co[pts].copy(); co[pts] = p
            na_ = unit(np.cross(co[tri[use, 1]] - co[tri[use, 0]], co[tri[use, 2]] - co[tri[use, 0]]))
            if ((nb * na_).sum(1) < TURN).any() or ((np.sign(nb[:, 0]) != np.sign(na_[:, 0])) & (np.abs(na_[:, 0]) > FACE)).any(): co[pts] = was; r['endsLeftATriangleWouldTurn'] = r.get('endsLeftATriangleWouldTurn', 0) + 1; continue      # no fold: a crease with a dark tick stood at Vince's right helix's top
            mv.append(float(np.linalg.norm(p - was[0])))      # the point keeps its own normal
            for q in pts: moved_all[int(q)] = True
        r['endsMoved'] = len(mv); r['endsMoveMm_mean_most'] = [round(float(np.mean(mv)), 3), round(float(np.max(mv)), 3)] if mv else None
    newpt = {}; gains = []; add = dict(co=[], no=[], uv=[], side=[], chart=[], under=[]); ntri = tri.tolist(); nanc = anc.tolist(); kill = set()
    for e, o, _ in todo:
        on = np.nonzero(((W == e[0]).any(1)) & ((W == e[1]).any(1)))[0]      # every triangle on this edge, the twins too
        if any(int(i) in kill for i in on): r['edgesLeftForTheNextRound'] = r.get('edgesLeftForTheNextRound', 0) + 1; continue      # a triangle is split once a round
        for i in on:
            t = tri[i]; ka = int(np.nonzero(W[i] == e[0])[0][0]); kb = int(np.nonzero(W[i] == e[1])[0][0]); kc = 3 - ka - kb; ia, ib, ic = int(t[ka]), int(t[kb]), int(t[kc]); key = (min(ia, ib), max(ia, ib))
            if key not in newpt:
                m = (co[ia] + co[ib]) / 2; p, g_ = out_point(m, o, REACH)
                def turns(p_):      # no fold: neither half of any triangle on this edge may turn from its whole by more than --turn, nor face the eye where its whole faced away (or the other way)
                    for j in on:
                        tj = tri[j]; n0_ = anc[j]; ja = int(np.nonzero(W[j] == e[0])[0][0]); jb = int(np.nonzero(W[j] == e[1])[0][0])
                        for y_ in (ja, jb):
                            c3 = co[tj].copy(); c3[y_] = p_; n1_ = unit(np.cross(c3[1] - c3[0], c3[2] - c3[0])[None])[0]
                            if n1_ @ n0_ < TURN or (np.sign(n1_[0]) != np.sign(n0_[0]) and abs(n1_[0]) > FACE): return True
                    return False
                if p is not None and turns(p): p = None; r['middlesTakenBackATriangleWouldTurn'] = r.get('middlesTakenBackATriangleWouldTurn', 0) + 1
                if p is None:
                    p = HIS.closest(m[None])[1][0]
                    if turns(p): p = m; r['middlesLeftWhereTheyWere'] = r.get('middlesLeftWhereTheyWere', 0) + 1
                    else: r['middlesSetOnHisNearestPlace'] += 1
                else: r['middlesSetOnHisOutline'] += 1; gains.append(g_)
                newpt[key] = n0 + len(add['co']); add['co'].append(p); add['no'].append(unit((E['no'][ia].astype(np.float64) + E['no'][ib])[None])[0]); add['uv'].append((E['uv'][ia].astype(np.float64) + E['uv'][ib]) / 2); add['side'].append(E['side'][ia]); add['chart'].append(E['chart'][ia]); add['under'].append(0.0)
            q = newpt[key]; kill.add(int(i)); tt = [0, 0, 0]
            for x, y in ((ka, kb), (kb, ka)):       # two triangles in the same winding: the edge's one end is replaced by the new point in each
                tt = t.tolist(); tt[y] = q; ntri.append(tt); nanc.append(anc[i].tolist())
    r['middlesGainMm_mean_most'] = [round(float(np.mean(gains)), 3), round(float(np.max(gains)), 3)] if gains else None; na = len(add['co'])
    if na:
        co = np.r_[co, np.array(add['co'])]; side = np.r_[side, np.array(add['side'])]; fixed = np.r_[fixed, np.zeros(na, bool)]
        E['no'] = np.r_[E['no'], np.array(add['no'])].astype(E['no'].dtype); E['uv'] = np.r_[E['uv'], np.array(add['uv'])].astype(E['uv'].dtype); E['side'] = np.r_[E['side'], np.array(add['side'])].astype(E['side'].dtype)
        E['chart'] = np.r_[E['chart'], np.array(add['chart'])].astype(E['chart'].dtype); E['under'] = np.r_[E['under'], np.zeros(na)].astype(E['under'].dtype); E['rim'] = np.r_[E['rim'], np.zeros(na, bool)]
        E['weld'] = np.r_[E['weld'], np.full(na, -1)].astype(E['weld'].dtype); E['weldToHis'] = np.r_[E['weldToHis'], np.zeros(na, bool)]
        if 'skirt' in E: E['skirt'] = np.r_[E['skirt'], np.zeros(na, bool)]
        tri = np.array([t for i, t in enumerate(ntri) if i not in kill], np.int64); anc = np.array([t for i, t in enumerate(nanc) if i not in kill]); n0 = len(co)
    r['pointsAdded'] = na; r['trianglesAfter'] = int(len(tri)); res['rounds'].append(r)
E['co'] = (co / 1000.0).astype(E['co'].dtype); E['tri'] = tri.astype(E['tri'].dtype)
ch = np.array(sorted(set(moved_all) | set(range(len(E['weld']) - sum(r['pointsAdded'] for r in res['rounds']), len(co)))), np.int64)
if len(ch): dd = HIS.closest(co[ch])[0]; res['movedAndNewPointsToHisSurfaceMm_mean_most'] = [round(float(dd.mean()), 4), round(float(dd.max()), 4)]
res.update(pointsBefore=int(len(E['weld']) - sum(r['pointsAdded'] for r in res['rounds'])), pointsAfter=int(len(co)), trianglesBefore=int(t0), trianglesAfter=int(len(tri)), pointsMoved=len(moved_all))
said.setdefault('outline', []).append(res); E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)
