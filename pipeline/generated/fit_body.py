#!/usr/bin/env python3
"""Step 1 of a generated body: where our skeleton's joints lie inside a generated standing A-pose mesh.

  python3 pipeline/generated/fit_body.py <raw.glb> <base-body.glb> <standing height m> <out dir> [man]

Reads the raw generated mesh (glb frame: +x his left, +y up, +z front) and the current body's file
(for the skeleton's rest pose). Writes <out>/fit.json (scale, shift, the fitted joints, cut planes) and
<out>/fit_debug.png (front and side outline with the joints drawn). Nothing is typed by hand: every
landmark is read from the mesh's outline.
"""
import sys, os, json
import numpy as np, trimesh
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb
from turn import find_turn, apply as turn_apply

RES = 0.005  # metres per cell of the outline grid
MEN = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "men.json")))
TRUNK_SHAPE = MEN["sal"]["trunkShape"]        # set from the man's row in __main__
WIDEN_SHARE = float(os.environ.get("GEN_WIDEN_SHARE", "0.5"))      # share of the arm-length mismatch taken by widening the whole mesh sideways; the rest is taken along the arm bones.
# MEASURED on Sal's stand-in with the Pass 2 envelope (seat still rows 700/760/820/840, V1 510/558/632/667; upper-arm stretch, every 4th step):
#   0.5 -> 515/629/612/613 px, x2.90/x2.87      0 -> 500/665/630/596 px, x3.64/x3.21.   0.5 is kept.

def runs(row):
    d = np.diff(np.concatenate([[0], row.astype(np.int8), [0]]))
    return list(zip(np.where(d == 1)[0], np.where(d == -1)[0] - 1))

LONG = 0.008  # metres: a triangle with an edge over this gets sample points for the outline readings (a row is 8 mm tall)

def with_samples(v, tri):
    """The mesh's points and, on every triangle with an edge over LONG, a lattice of points no more than 4 mm apart.
    The fit reads outlines from rows of points 8 mm tall; a delivered file thinned to long triangles leaves rows with
    no point of the back or the front in them. A file with no such triangle is returned untouched."""
    e = np.stack([np.linalg.norm(tri[:, i] - tri[:, (i + 1) % 3], axis=1) for i in range(3)], 1).max(1); big = e > LONG
    rec = dict(longestEdgeMm=round(float(e.max()) * 1000, 2), trianglesOverMm=LONG * 1000, triangles=int(big.sum()), pointsAdded=0)
    if not big.any(): return v, rec
    n = np.ceil(e[big] / 0.004).astype(int); t = tri[big]; add = []
    for k in np.unique(n):
        tk = t[n == k]; ij = np.array([(i, j) for i in range(k + 1) for j in range(k + 1 - i) if (i, j) not in ((0, 0), (k, 0), (0, k))], float) / k
        add.append((tk[:, None, 0] * (1 - ij[:, 0] - ij[:, 1])[None, :, None] + tk[:, None, 1] * ij[None, :, 0, None] + tk[:, None, 2] * ij[None, :, 1, None]).reshape(-1, 3))
    add = np.concatenate(add); rec["pointsAdded"] = int(len(add))
    return np.concatenate([v, add]), rec

def fit(raw_path, base_path, height_m, out, widen=1.0):
    os.makedirs(out, exist_ok=True)
    g = Glb(base_path); names, par, W, _ = g.skeleton(); R = {n: W[i][:3, 3].copy() for i, n in enumerate(names)}
    shoes = next(g.mesh_arrays(i)[0] for i, n in g.mesh_nodes() if n["name"].endswith("shoes"))        # every man's table row has a mesh named <man>_shoes
    ankle_h = float(R["foot_L"][1] - shoes[:, 1].min())
    m = trimesh.load(raw_path, force="mesh", process=False)
    v = np.asarray(m.vertices, float); M, turn_rec = find_turn(v); v = turn_apply(M, v)        # a file with another axis up is turned into our frame
    s = height_m / (v[:, 1].max() - v[:, 1].min())
    v = v * s; v[:, 1] -= v[:, 1].min()
    v[:, 0] *= widen       # see fit_widen() below
    # outline grid, front view (x, y)
    x0 = v[:, 0].min() - 0.02; nx = int((v[:, 0].max() - x0 + 0.04) / RES); ny = int(height_m / RES) + 2
    grid = np.zeros((ny, nx), bool)
    tri = v[np.asarray(m.faces)]
    v, coarse = with_samples(v, tri)        # the readings below take rows of points: a file of long triangles gets points on them
    for a in (0.0, 0.5, 1.0):      # corners and edge midpoints fill the grid at this size
        for b in (0.0, 0.5):
            if a + b > 1: continue
            p = tri[:, 0] * (1 - a - b) + tri[:, 1] * a + tri[:, 2] * b
            grid[np.clip((p[:, 1] / RES).astype(int), 0, ny - 1), np.clip(((p[:, 0] - x0) / RES).astype(int), 0, nx - 1)] = True
    from scipy import ndimage
    grid = ndimage.binary_closing(grid, np.ones((3, 3)), border_value=0)
    X = lambda c: x0 + (c + 0.5) * RES
    Y = lambda r: (r + 0.5) * RES
    cx_col = int((np.median(v[:, 0]) - x0) / RES)
    # crotch: the highest row below 55% of the height where the middle column is empty between two legs
    crotch_r = None
    for r in range(int(0.08 / RES), int(0.55 * ny)):
        rr = runs(grid[r])
        gap = [(a2 - 1, b1 + 1) for (a1, b1), (a2, b2) in zip(rr[:-1], rr[1:]) if b1 < cx_col + 8 and a2 > cx_col - 8]
        if gap: crotch_r = r
        elif crotch_r is not None and r - crotch_r > 4: break
    assert crotch_r is not None, "the legs are joined: no crotch found"
    rr = runs(grid[crotch_r - 2]); mid = [(b1 + a2) / 2 for (a1, b1), (a2, b2) in zip(rr[:-1], rr[1:]) if b1 < cx_col + 8 and a2 > cx_col - 8][0]
    cx = X(mid)
    v[:, 0] -= cx; x0 -= cx; cx_col = int((0 - x0) / RES)
    crotch_y = Y(crotch_r)
    # depth: the generated trunk's middle at our chest joint's height is set on the current body's trunk middle there
    hb = np.concatenate([g.mesh_arrays(i)[0] for i, n in g.mesh_nodes() if any(n["name"].endswith("_" + k) for k in TRUNK_SHAPE)])
    y_c = R["chest"][1]; q = hb[(np.abs(hb[:, 1] - y_c) < 0.02) & (np.abs(hb[:, 0]) < 0.15)]; hb_mid = (q[:, 2].min() + q[:, 2].max()) / 2
    q = v[(np.abs(v[:, 1] - y_c) < 0.02) & (np.abs(v[:, 0]) < 0.15)]; g_mid = (q[:, 2].min() + q[:, 2].max()) / 2
    dz = hb_mid - g_mid
    v[:, 2] += dz
    # arm pits: per side, the highest row where the arm is a run of its own beside the trunk's run
    dbg = []
    def side(sign):
        pit_r = None; mids = {}
        for r in range(crotch_r, int(0.9 * ny)):
            rr = runs(grid[r]); t = next((k for k, (a, b) in enumerate(rr) if a <= cx_col <= b), None)
            if t is None: continue
            k = t + (1 if sign > 0 else -1)
            if 0 <= k < len(rr):
                gapmid = (rr[t][1] + rr[k][0]) / 2 if sign > 0 else (rr[k][1] + rr[t][0]) / 2
                mids[r] = X(gapmid); pit_r = r
            elif pit_r is not None and r - pit_r > 3: break
        assert pit_r is not None, "an arm is joined to the trunk all the way: no arm pit found"
        rows = np.array(sorted(mids)); gx = np.array([mids[r] for r in rows])
        # the arm: every vertex outside the gap line, below the pit; under the lowest gap row the line goes on straight
        k = np.polyfit(Y(rows), gx, 1)
        line = np.polyval(k, v[:, 1])
        arm = (sign * (v[:, 0] - line) > 0) & (v[:, 1] < Y(pit_r)) & (v[:, 1] > Y(rows[0]) - 0.30)
        dbg.append(v[arm])
        A = v[arm]
        # the arm's line: through the middles of level slices of the sleeve (a level slice of a leaning tube has its
        # middle on the tube's line), from 3 cm under the pit down to 20 cm over the lowest finger tip
        ylo = A[:, 1].min() + 0.20; yhi = Y(pit_r) - 0.03
        sl = [(A[np.abs(A[:, 1] - y) < 0.006]) for y in np.arange(ylo, yhi, 0.01)]
        C = np.array([[(q[:, 0].min() + q[:, 0].max()) / 2, q[:, 1].mean(), (q[:, 2].min() + q[:, 2].max()) / 2] for q in sl if len(q) > 30])
        kx = np.polyfit(C[:, 1], C[:, 0], 1); kz = np.polyfit(C[:, 1], C[:, 2], 1)
        d = np.array([kx[0], 1.0, kz[0]]); d = -d / np.linalg.norm(d)      # points down the arm
        ym = C[:, 1].mean(); c = np.array([np.polyval(kx, ym), ym, np.polyval(kz, ym)])
        t = (A - c) @ d; rad = np.linalg.norm((A - c) - np.outer(t, d), axis=1)
        tip = t.max(); bins = np.arange(t.min(), tip, 0.01)
        prof = np.array([np.median(rad[(t >= b) & (t < b + 0.01)]) if ((t >= b) & (t < b + 0.01)).sum() > 20 else np.nan for b in bins])
        prof = np.array([np.nanmean(prof[max(0, i - 1):i + 2]) for i in range(len(prof))])
        cen = lambda tt: A[(t >= tt - 0.01) & (t < tt + 0.01)].mean(0)
        pitp = np.array([mids[pit_r], Y(pit_r), c[2]]); t_pit = (pitp - c) @ d
        # the wrist: the thinnest place of the arm between 25 cm and 12 cm short of the finger tips
        half = np.where((bins > tip - 0.25) & (bins < tip - 0.12))[0]
        i = half[np.nanargmin(prof[half])]
        tw = bins[i] + 0.005
        wrist = cen(tw)
        up_sel = (bins > t_pit + 0.04) & (bins < t_pit + 0.12)
        r_up = np.nanmedian(prof[up_sel])
        # the shoulder joint: on the arm's line (through the middle of a section 4 cm under the pit). The generated
        # man's shoulders and arms are not as long as our skeleton's, so the joint is put where the stretch of the
        # shoulder bone and the stretch of the arm (shoulder to wrist) come out equal: no part takes it alone.
        c0 = cen(t_pit + 0.04); t0 = t_pit + 0.04
        sfx = "_L" if sign > 0 else "_R"
        clav = np.linalg.norm(R["upper_arm" + sfx] - R["shoulder" + sfx]); armlen = np.linalg.norm(R["forearm" + sfx] - R["upper_arm" + sfx]) + np.linalg.norm(R["hand" + sfx] - R["forearm" + sfx])
        best = None
        for tt in np.arange(t0, t0 - 0.45, -0.002):
            q = c0 + (tt - t0) * d
            root = R["shoulder" + sfx] + np.array([0, q[1] - R["upper_arm" + sfx][1], 0])
            kc = clav / np.linalg.norm(q - root); ka = armlen / np.linalg.norm(wrist - q)
            if best is None or abs(kc - ka) < best[0]: best = (abs(kc - ka), tt, kc, ka)
        t_sh = best[1]; shoulder = c0 + (t_sh - t0) * d
        stretch = dict(shoulder_bone=float(best[2]), arm=float(best[3]))
        fr = np.linalg.norm(R["forearm_L"] - R["upper_arm_L"]) / (np.linalg.norm(R["forearm_L"] - R["upper_arm_L"]) + np.linalg.norm(R["hand_L"] - R["forearm_L"]))
        te = t_sh + fr * (tw - t_sh); elbow = cen(te)
        # the cuff's end: the steepest fall of the radius before the wrist
        pre = (bins > tw - 0.10) & (bins < tw)
        dprof = np.diff(prof); pi = np.where(pre[:-1])[0]
        t_cuff = bins[pi[np.nanargmin(dprof[pi])]] + 0.01 if len(pi) else tw - 0.02
        return dict(stretch=stretch, pit=[float(mids[pit_r]), float(Y(pit_r)), 0.0], shoulder=shoulder.tolist(), elbow=elbow.tolist(), wrist=wrist.tolist(), axis=d.tolist(),
                    tip=(c + tip * d).tolist(), cuff_end=(c + t_cuff * d).tolist(), radius_upper=float(r_up), radius_wrist=float(prof[i]),
                    profile=[[round(float(b - tw), 3), None if np.isnan(p) else round(float(p), 4)] for b, p in zip(bins, prof)])
    armL = side(+1); armR = side(-1)
    # legs
    def leg(sign):
        P = v[(sign * v[:, 0] > 0) & (v[:, 1] < crotch_y)]
        def cen(y, h=0.015):
            q = P[np.abs(P[:, 1] - y) < h]; return np.array([(q[:, 0].min() + q[:, 0].max()) / 2, y, (q[:, 2].min() + q[:, 2].max()) / 2])
        a = cen(ankle_h + 0.05); ankle = np.array([a[0], ankle_h, a[2]])
        top = cen(crotch_y - 0.03)
        shoe = P[P[:, 1] < 0.05]; toe_z = shoe[:, 2].max(); toe = np.array([shoe[shoe[:, 2] > toe_z - 0.03][:, 0].mean(), 0.0, toe_z])
        return dict(ankle=ankle.tolist(), top=top.tolist(), toe=toe.tolist())
    legL = leg(+1); legR = leg(-1)
    # the hips bone of the current body lies at the bottom of the pelvis (2 cm over the seat), so here 2 cm over the crotch
    hip_y = crotch_y + 0.02
    sh_y = (armL["shoulder"][1] + armR["shoulder"][1]) / 2
    # the trunk: chest, neck, head and the two shoulder roots keep their size and are moved so that the shoulder joints
    # meet the generated ones; the two spine joints under them take the difference (that part is under the table)
    drop = R["upper_arm_L"][1] - sh_y
    chest_y = R["chest"][1] - drop; k_tr = (chest_y - hip_y) / (R["chest"][1] - R["hips"][1])
    def trunk(p):
        if p[1] >= R["chest"][1]: return np.array([p[0], p[1] - drop, p[2]])
        return np.array([p[0], hip_y + (p[1] - R["hips"][1]) * k_tr, p[2]])
    J = {}
    for n in ("root", "hips", "spine_1", "spine_2", "chest", "neck", "head"):
        if n in R: J[n] = trunk(R[n])        # Vince's skeleton has no bone named root
    J["neck_tip"] = trunk(R["neck"] + np.array([0, 0.1, 0])); J["hips_low"] = np.array([0.0, hip_y - 0.1, R["hips"][2]])
    if "root" in R: J["root"] = np.array([0.0, 0.0, R["root"][2]])
    for sfx, arm, lg in (("_L", armL, legL), ("_R", armR, legR)):
        J["shoulder" + sfx] = trunk(R["shoulder" + sfx]); J["upper_arm" + sfx] = np.array(arm["shoulder"]); J["forearm" + sfx] = np.array(arm["elbow"]); J["hand" + sfx] = np.array(arm["wrist"])
        J["thigh" + sfx] = trunk(R["thigh" + sfx])
        ank = np.array(lg["ankle"]); fr = np.linalg.norm(R["shin" + sfx] - R["thigh" + sfx]) / (np.linalg.norm(R["shin" + sfx] - R["thigh" + sfx]) + np.linalg.norm(R["foot" + sfx] - R["shin" + sfx]))
        knee = J["thigh" + sfx] + fr * (ank - J["thigh" + sfx])
        P = v[(np.sign(ank[0]) * v[:, 0] > 0) & (np.abs(v[:, 1] - knee[1]) < 0.015)]
        knee = np.array([(P[:, 0].min() + P[:, 0].max()) / 2, knee[1], (P[:, 2].min() + P[:, 2].max()) / 2])
        J["shin" + sfx] = knee; J["foot" + sfx] = ank
        toe = np.array(lg["toe"]); J["toe" + sfx] = np.array([toe[0], ankle_h - 0.038, toe[2] - 0.03])
    # collar cut, read on the side outline of the middle strip (|x| < 0.04): the nape (the back outline's most forward
    # point above the shoulders) and the notch under the chin (the front outline's most backward point above the chest)
    strip = v[np.abs(v[:, 0]) < 0.04]
    ys = np.arange(sh_y - 0.10, height_m - 0.05, 0.005)
    back = np.array([strip[np.abs(strip[:, 1] - y) < 0.004][:, 2].min() for y in ys]); front = np.array([strip[np.abs(strip[:, 1] - y) < 0.004][:, 2].max() for y in ys])
    up = (ys > sh_y - 0.02) & (ys < sh_y + 0.30)
    i_n = np.where(up)[0][np.argmax(back[up])]; nape = [0.0, float(ys[i_n]), float(back[i_n])]
    lo = (ys > sh_y - 0.10) & (ys < ys[i_n] + 0.06)
    i_c = np.where(lo)[0][np.argmin(front[lo])]; notch = [0.0, float(ys[i_c]), float(front[i_c])]
    rec = dict(raw=raw_path, base=base_path, standing_height_m=height_m, scale=float(s), widen=float(widen), shift_x=float(-cx), shift_z=float(dz), floor_y_raw=float(turn_apply(M, np.asarray(m.vertices, float))[:, 1].min()), turn=turn_rec, longTriangles=coarse,
               ankle_height_m=ankle_h, crotch_y=float(crotch_y), hip_y=float(hip_y), shoulder_y=float(sh_y), lower_trunk_stretch=float(1 / k_tr), chest_drop_m=float(drop),
               arm_L=armL, arm_R=armR, leg_L=legL, leg_R=legR, nape=nape, chin_notch=notch,
               joints={k: [float(x) for x in p] for k, p in J.items()}, rest={k: [float(x) for x in p] for k, p in R.items()},
               bounds=[v.min(0).tolist(), v.max(0).tolist()],
               arm_angle_from_down_deg={"L": float(np.degrees(np.arccos(-armL["axis"][1]))), "R": float(np.degrees(np.arccos(-armR["axis"][1])))})
    json.dump(rec, open(os.path.join(out, "fit.json"), "w"), indent=1)
    # debug picture
    S = 600; sc = S / (height_m * 1.08)
    im = Image.new("RGB", (S * 2, S), (20, 20, 20)); dr = ImageDraw.Draw(im)
    def px(p, view): return ((S / 2 + (p[0] if view == 0 else p[2]) * sc) + view * S, S - 12 - p[1] * sc)
    sub = v[::7]
    for view in (0, 1):
        for p in sub: dr.point(px(p, view), (95, 95, 95))
    for A_ in dbg:
        for p in A_[::5]:
            for view in (0, 1): dr.point(px(p, view), (60, 110, 60))
    bones = [("hips", "spine_1"), ("spine_1", "spine_2"), ("spine_2", "chest"), ("chest", "neck")]
    for sfx in ("_L", "_R"):
        bones += [("chest", "shoulder" + sfx), ("shoulder" + sfx, "upper_arm" + sfx), ("upper_arm" + sfx, "forearm" + sfx), ("forearm" + sfx, "hand" + sfx), ("hips", "thigh" + sfx), ("thigh" + sfx, "shin" + sfx), ("shin" + sfx, "foot" + sfx), ("foot" + sfx, "toe" + sfx)]
    for view in (0, 1):
        for a, b in bones: dr.line([px(J[a], view), px(J[b], view)], (255, 200, 40), 2)
        for k, p in J.items():
            q = px(p, view); dr.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], (255, 60, 60))
        for arm in (armL, armR):
            for k, col in (("cuff_end", (60, 255, 120)), ("tip", (60, 160, 255)), ("pit", (255, 255, 255))):
                q = px(arm[k], view); dr.ellipse([q[0] - 3, q[1] - 3, q[0] + 3, q[1] + 3], col)
        dr.line([px(nape, view), px(notch, view)], (60, 255, 255), 2)
        dr.line([px([-1, crotch_y, -1], view), px([1, crotch_y, 1], view)], (80, 80, 200), 1)
    im.save(os.path.join(out, "fit_debug.png"))
    return rec

def fit_widen(raw_path, base_path, height_m, out):
    """The generated man stands as tall as ours from hip to crown, but his shoulders and arms are shorter than our
    skeleton's (stretch s1 along the shoulder bone and the arm at no widening). The mismatch is split in two equal
    shares: the whole mesh is widened sideways (one factor, x only) until the stretch left along the bones is
    sqrt(s1); the bones take the rest. The factor is found here, not typed: at most 5 fits."""
    S = lambda k: float(np.mean([fit(raw_path, base_path, height_m, out, k)[a]["stretch"]["arm"] for a in ("arm_L", "arm_R")]))
    s1 = S(1.0); goal = float(s1 ** (1.0 - WIDEN_SHARE))
    if WIDEN_SHARE == 0:        # Pass 2: nothing is widened; the bones take the whole mismatch along their length
        rec = fit(raw_path, base_path, height_m, out, 1.0); rec["stretch_at_no_widening"] = s1; rec["stretch_goal"] = s1; rec["widen_tries"] = [[1.0, round(s1, 4)]]; rec["widen_share"] = 0.0
        bad = [k for k, p in rec["joints"].items() if not np.all(np.isfinite(p))]
        assert not bad, f"no place found in the mesh for {bad}: the outline does not read as a standing man with his arms out from the trunk"
        json.dump(rec, open(os.path.join(out, "fit.json"), "w"), indent=1); return rec
    k0, f0 = 1.0, s1 - goal; k1 = float(s1 ** WIDEN_SHARE); f1 = S(k1) - goal; tries = [(k0, f0 + goal), (k1, f1 + goal)]
    for _ in range(3):
        if abs(f1) < 0.004 or f1 == f0: break
        k0, k1, f0 = k1, float(np.clip(k1 - f1 * (k1 - k0) / (f1 - f0), 0.9, 1.5)), f1
        f1 = S(k1) - goal; tries.append((k1, f1 + goal))
    rec = fit(raw_path, base_path, height_m, out, k1)
    bad = [k for k, p in rec["joints"].items() if not np.all(np.isfinite(p))]
    assert not bad, f"no place found in the mesh for {bad}: the outline does not read as a standing man with his arms out from the trunk"
    rec["stretch_at_no_widening"] = s1; rec["stretch_goal"] = goal
    rec["widen_tries"] = [[round(float(a), 4), round(float(b), 4)] for a, b in tries]
    json.dump(rec, open(os.path.join(out, "fit.json"), "w"), indent=1)
    return rec

if __name__ == "__main__":
    if len(sys.argv) > 5: TRUNK_SHAPE = MEN[sys.argv[5]]["trunkShape"]
    r = fit_widen(sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4])
    print(json.dumps({k: r[k] for k in ("scale", "widen", "widen_tries", "shift_x", "shift_z", "crotch_y", "hip_y", "shoulder_y", "lower_trunk_stretch", "chest_drop_m", "arm_angle_from_down_deg", "nape", "chin_notch")}, indent=1))
    print({k: [round(x, 3) for x in p] for k, p in r["joints"].items()})
