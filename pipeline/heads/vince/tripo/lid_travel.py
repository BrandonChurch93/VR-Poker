"""lid_travel.py <vince-head.film.glb> <vince-head.rough.glb> [faces json]

Lead's B1493 (4): the lids' travel in mm at weight 1 on both tiers, read on the files' own points (no page).
Each eye is drawn from straight in front of it in the head's own frame as lid_ball.py draws it (1.2 m off, 8.37 deg,
960 px: one px is 0.18 mm at the eye). At rest, in each column of the ball's px within bandMm of the ball's middle, the
head px directly over the ball's top px is the upper lid's edge and the one directly under its lowest px the lower
lid's; the edge's place on its own triangle is found along the px's ray. A shape's travel of an edge is what the
shape's own numbers move that place by at weight 1 (the triangle's three corners' moves blended at the place), the mean
over the band's columns: up (mm, + is up) and forward (mm). Printed for every shape that moves either edge of either
eye by 0.3 mm or more on either tier, film beside rough and rough as a share of film; and for each face of the faces
json the opening's height at the ball's middle column in mm (the ball's px in that column) on both tiers.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.environ.get("VINCE_TRIPO", os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, HERE)
import fold_px as fp, mouth_read as mr, lid_ball as lb
Rb, FOV, DIST, U, ST = lb.Rb, lb.FOV, lb.DIST, lb.U, lb.ST; BAND = 0.005
PX = 2 * (DIST - Rb) * np.tan(np.radians(FOV) / 2) / 960


def raster(P, T, c):
    cam = {"placeM": list(c + [0, 0, DIST]), "aimM": list(c + [0, 0, Rb]), "fovDeg": FOV}
    near = np.linalg.norm(P - c, axis=1) < 0.07; Ts = np.where(near[T].all(1))[0]
    tb = fp.draw(np.vstack([P, c + Rb * U]), np.vstack([T[Ts], ST + len(P)]), cam)
    return tb, Ts, cam


def edges(P, T, c):
    """per lid: list of (triangle, weights of its three corners) at the edge's place in each column of the band"""
    tb, Ts, cam = raster(P, T, c); ball = tb >= len(Ts)
    eye = np.array(cam["placeM"]); f = np.array(cam["aimM"]) - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); s = 480 / np.tan(np.radians(FOV) / 2)
    half = int(round(BAND / PX)); out = {"upper": [], "lower": []}
    for x in range(480 - half, 480 + half + 1):
        ys = np.where(ball[:, x])[0]
        if not len(ys):
            continue
        for lid, y in (("upper", int(ys.min()) - 1), ("lower", int(ys.max()) + 1)):
            if not (0 <= y < 960) or not (0 <= tb[y, x] < len(Ts)):
                continue
            ti = Ts[tb[y, x]]; dr = f + ((x + 0.5 - 480) / s) * r - ((y + 0.5 - 480) / s) * u; a_, b_, c_ = P[T[ti]]; n_ = np.cross(b_ - a_, c_ - a_); q = eye + (((a_ - eye) @ n_) / (dr @ n_)) * dr
            m = np.stack([b_ - a_, c_ - a_], 1); w12 = np.linalg.lstsq(m, q - a_, rcond=None)[0]; out[lid].append((ti, np.array([1 - w12.sum(), w12[0], w12[1]])))
    return out


def opening(P, T, c):
    tb, Ts, _ = raster(P, T, c); ball = tb >= len(Ts); return float(ball[:, 478:483].sum(0).mean() * PX * 1e3)


if __name__ == "__main__":
    G = {t: mr.load(p) for t, p in (("film", sys.argv[1]), ("rough", sys.argv[2]))}; res = {"onePxMm": round(PX * 1e3, 3), "bandEitherSideOfTheBallsMiddleMm": BAND * 1e3, "shapes": {}, "faces": {}}
    trav = {}
    for t, g in G.items():
        h = g["head"]; T = h["T"]
        for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
            c = np.array(g[nm]["node"]["translation"], float); E = edges(h["P"], T, c)
            res.setdefault("openingAtRestMm", {}).setdefault(side, {})[t] = round(opening(h["P"], T, c), 2)
            for k_, tg in zip(h["names"], h["targets"]):
                D = g["acc"](tg["POSITION"]).astype(float)
                for lid in ("upper", "lower"):
                    if E[lid]:
                        mv = np.array([(D[T[ti]] * w[:, None]).sum(0) for ti, w in E[lid]]).mean(0) * 1e3
                        trav[(k_, side, lid, t)] = (round(float(mv[1]), 2), round(float(mv[2]), 2), len(E[lid]))
    for k_ in G["film"]["head"]["names"]:
        row = {}
        for side in ("left", "right"):
            for lid in ("upper", "lower"):
                a = trav.get((k_, side, lid, "film")); b = trav.get((k_, side, lid, "rough"))
                if a and b and max(abs(a[0]), abs(b[0])) >= 0.3:
                    row[f"{side} {lid}"] = {"filmUpMm": a[0], "roughUpMm": b[0], "roughOverFilm": round(b[0] / a[0], 3) if abs(a[0]) > 1e-9 else None, "filmForwardMm": a[1], "roughForwardMm": b[1]}
        if row:
            res["shapes"][k_] = row
    if len(sys.argv) > 3:
        for fn, fw in json.load(open(sys.argv[3])).items():
            w = fw.get("shapes", fw); res["faces"][fn] = {}
            for side, nm in (("left", "eyeball_L"), ("right", "eyeball_R")):
                o = {}
                for t, g in G.items():
                    o[t] = round(opening(mr.posed(g, w), g["head"]["T"], np.array(g[nm]["node"]["translation"], float)), 2)
                o["roughOverFilm"] = round(o["rough"] / o["film"], 3) if o["film"] else None; res["faces"][fn][side] = o
    print(json.dumps(res, indent=1))
