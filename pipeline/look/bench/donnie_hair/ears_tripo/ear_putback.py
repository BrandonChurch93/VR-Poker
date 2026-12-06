"""Put back the head's own triangles that were closing a see-through place (B1287 (3)).

    python3 -B ear_putback.py --head <head>.glb --tier film --work <folder> --at <ear_slits.py's json of the head with the piece> [--yaws 0,-35,35,14 --reach 0.5 --fromCut 2]

MEASURED cause: ear_shards.py --drop takes out the head's mixed hair-and-skin triangles that stand over the ear's bare skin; some of them were also the only
thing between the eye and the room behind the ear (behind the helix, where the piece was trimmed along a welded run and has no skin of its own). For every
see-through place named in --at (the views of --yaws only) the triangles of `goesMore` (in ear_low.<tier>.<side>.npz) that face the eye in that view and whose
picture lies within --reach mm + half the place's own width (the root of its area) of the place's middle are put back: taken out of `goesMore` and written
as `putBack` (ear_shards.py --drop leaves a triangle of `putBack` in). Says which, their area, and how many places found none.

--fromCut <mm2> (B1299 (3)): for a place of that many mm2 or more, the triangles of the cut's own list (`goes` of ear_cut.<tier>.<side>.npz, less `stays`) are
tried the same way and written into `stays` as well as `putBack`. MEASURED cause on Sal's film head 49bc8ff0 with the cut widened 18 mm behind the helix: three
large triangles of the nape (20891 on his left, 20704 and 20705 on his right, 20 to 40 mm2 each) lie in the cut's list, ear_cover.py counts them covered because
the nearest place on the piece is not on its rim, and yet from behind (the game's turn of 29 degrees) no part of the piece stands before them.
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); W = arg['--work']; tier = arg['--tier']; REACH = float(arg.get('--reach', 0.5)); yaws = [float(v) for v in arg.get('--yaws', '0,-35,35,14').split(',')]; FC = float(arg.get('--fromCut', 0))
M = g.read_mesh(*g.load(arg['--head']), 'head'); Q = M['P'] * 1000.0; HT = M['T']; D = json.load(open(arg['--at'])); zc = (D['box_zy_mm'][0] + D['box_zy_mm'][2]) / 2.0; out = {}
def dist(p, t):   # a point to a triangle, in the picture (0 inside)
    d = 1e9; s = []
    for i in range(3):
        u, v = t[i], t[(i + 1) % 3]; e = v - u; k = np.clip(((p - u) @ e) / max(e @ e, 1e-12), 0, 1); d = min(d, np.linalg.norm(p - u - k * e)); s.append(e[0] * (p[1] - u[1]) - e[1] * (p[0] - u[0]))
    return 0.0 if (min(s) >= 0 or max(s) <= 0) else d
for sg, nm in ((1, 'hisLeft'), (-1, 'hisRight')):
    f = '%s/ear_low.%s.%s.npz' % (W, tier, nm); L = dict(np.load(f)); more = L['goesMore'].astype(np.int64) if 'goesMore' in L else np.zeros(0, np.int64); back = set(); none = 0; named = 0; cb = set()
    cut = np.setdiff1d(np.load('%s/ear_cut.%s.%s.npz' % (W, tier, nm))['goes'].astype(np.int64), np.union1d(L['stays'] if 'stays' in L else [], more).astype(np.int64)) if FC > 0 else np.zeros(0, np.int64)
    for k, v in D['sides'].items():
        n_, _, yaw = k.split(' ')
        if n_ != nm or float(yaw) not in yaws: continue
        r = np.radians(float(yaw)); vd = np.array([-sg * np.cos(r), 0, -np.sin(r)]); rt = np.array([-sg * np.sin(r), 0, np.cos(r)])
        p = Q[HT[more]]; nrm = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); face = nrm @ vd < 0; uv = np.stack([(p - [0, 0, zc]) @ rt, p[:, :, 1]], axis=2)
        pc = Q[HT[cut]]; fc = np.cross(pc[:, 1] - pc[:, 0], pc[:, 2] - pc[:, 0]) @ vd < 0; uc = np.stack([(pc - [0, 0, zc]) @ rt, pc[:, :, 1]], axis=2)
        for x in v['theLargest']:
            named += 1; c = np.array([x['acrossMm'], x['y']]); got = [int(more[i]) for i in np.nonzero(face)[0] if dist(c, uv[i]) < REACH + 0.5 * np.sqrt(x['mm2'])]
            if FC > 0 and x['mm2'] >= FC:
                gc = [int(cut[i]) for i in np.nonzero(fc & (np.abs(uc[:, :, 0].mean(1) - c[0]) < 30) & (np.abs(uc[:, :, 1].mean(1) - c[1]) < 30))[0] if dist(c, uc[i]) < REACH + 0.5 * np.sqrt(x['mm2'])]; cb |= set(gc); got += gc
            none += not got; back |= set(got)
    cb = np.array(sorted(cb), np.int64); back = np.array(sorted(back | set(cb.tolist())), np.int64)
    if len(cb): L['stays'] = np.union1d(L['stays'] if 'stays' in L else np.zeros(0, np.int64), cb).astype(np.int64)
    L['goesMore'] = np.setdiff1d(more, back); L['putBack'] = np.union1d(L['putBack'] if 'putBack' in L else np.zeros(0, np.int64), back).astype(np.int64); np.savez(f, **L)
    pb = Q[HT[back]]; out[nm] = dict(seeThroughPlacesNamed=named, ofThoseWithNoTriangleToPutBack=int(none), trianglesPutBack=[int(i) for i in back], ofThoseFromTheCutsOwnList=[int(i) for i in cb],
                                     theirAreaMm2=round(float(np.linalg.norm(np.cross(pb[:, 1] - pb[:, 0], pb[:, 2] - pb[:, 0]), axis=1).sum() / 2), 1) if len(back) else 0.0, goesMoreAfter=int(len(L['goesMore'])))
print(json.dumps(dict(tool='ear_putback.py', tier=tier, yaws=yaws, reachMm=REACH, sides=out)))
