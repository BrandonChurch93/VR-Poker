"""lid_ball.py <vince-head.TIER.glb> <faces json: {"name": {"shapes": {shape: weight}} or {"name": {shape: weight}}}> [--shapes]

Lead's B1442 (3) (b): the lower lid's edge against the ball, read on the file's own points (no page, no picture).
Each eye is drawn from straight in front of it in the head's own frame (1.2 m off, the 6x field of 8.37 deg, 960 px: one
px is 0.18 mm at the eye): the ball as its sphere (the node's place, fit.eyeballRadiusM), the head's triangles near it
posed by the face's weights. In each column of the ball's px the head px directly under the ball's lowest px is the
lower lid's edge as that camera sees it; its place on its own triangle along the px's ray, less the ball's radius from
the ball's middle, is how far the edge STANDS OFF the ball there. The ball's own turn does not matter (a sphere).
Printed per eye and face: columns, the stand-off's middle, most and least (mm), and the columns where it is over
fit.lidClearM + one px ("gapColumns"), and the px of depth that is ("gapPxOfDepth" = sum over columns of
(stand-off - lidClearM) / one px, floored at 0): a count of how far the lid floats in front, NOT of see-through px.
With --shapes: for the laugh-most face (the last one), the edge's own triangles' corners: how far each shape of the
face carries them OUT from the ball's middle (mm, mean over the edge's columns), and how far they stood off at rest.
"""
import json, os, sys
import numpy as np
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fold_px as fp, mouth_read as mr
K = json.load(open(os.path.join(HERE, "tripo.json")))["fit"]; Rb = float(K["eyeballRadiusM"]); CLEAR = float(K["lidClearM"]); FOV = 8.37; DIST = 1.2
th = np.linspace(0, np.pi, 49)[:, None]; ph = np.linspace(0, 2 * np.pi, 97)[None, :-1]
U = np.stack([np.sin(th) * np.cos(ph), np.cos(th) * np.ones_like(ph), np.sin(th) * np.sin(ph)], 2).reshape(-1, 3); ST = []
for i in range(48):
    for j in range(96):
        a = i * 96 + j; b = i * 96 + (j + 1) % 96; ST += [(a, b, a + 96), (b, b + 96, a + 96)]
ST = np.array(ST)


def edge(P, T, c):
    """per column of the ball's px: (column, stand-off m, the edge's triangle, the edge's place)"""
    cam = {"placeM": list(c + [0, 0, DIST]), "aimM": list(c + [0, 0, Rb]), "fovDeg": FOV}
    near = np.linalg.norm(P - c, axis=1) < 0.07; Ts = np.where(near[T].all(1))[0]
    tb = fp.draw(np.vstack([P, c + Rb * U]), np.vstack([T[Ts], ST + len(P)]), cam); ball = tb >= len(Ts)
    eye = np.array(cam["placeM"]); f = np.array(cam["aimM"]) - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); s = 480 / np.tan(np.radians(FOV) / 2)
    out = []
    for x in np.where(ball.any(0))[0]:
        yb = int(np.where(ball[:, x])[0].max())
        if yb + 1 >= 960 or not (0 <= tb[yb + 1, x] < len(Ts)):
            continue
        ti = Ts[tb[yb + 1, x]]; dr = f + ((x + 0.5 - 480) / s) * r - ((yb + 1.5 - 480) / s) * u; a_, b_, c_ = P[T[ti]]; n_ = np.cross(b_ - a_, c_ - a_); t_ = ((a_ - eye) @ n_) / (dr @ n_); q = eye + t_ * dr
        out.append((int(x), float(np.linalg.norm(q - c) - Rb), int(ti), q))
    return out, int(ball.sum())


if __name__ == "__main__":
    g = mr.load(sys.argv[1]); h = g["head"]; T = h["T"]; faces = json.load(open(sys.argv[2])); PX = 2 * (DIST - Rb) * np.tan(np.radians(FOV) / 2) / 960; res = {}
    for side, nm, sfx in (("left", "eyeball_L", "Left"), ("right", "eyeball_R", "Right")):
        c = np.array(g[nm]["node"]["translation"], float); res[side] = {}
        for fn, fw in faces.items():
            w = fw.get("shapes", fw); P = mr.posed(g, w); E, npx = edge(P, T, c); so = np.array([e[1] for e in E])
            res[side][fn] = {"slitPx": npx, "columns": len(E), "standOffMm": {"middle": round(float(np.median(so)) * 1e3, 2), "most": round(float(so.max()) * 1e3, 2), "least": round(float(so.min()) * 1e3, 2)},
                             "gapColumns": int((so > CLEAR + PX).sum()), "gapPxOfDepth": int(np.maximum((so - CLEAR) / PX, 0).sum())}
        if "--shapes" in sys.argv:
            tri = np.unique([e[2] for e in E]); v = np.unique(T[tri]); rad = P[v] - c; rad /= np.linalg.norm(rad, axis=1, keepdims=True); by = {}
            for k_, wt in w.items():
                if wt and k_ in h["names"]:
                    D = g["acc"](h["targets"][h["names"].index(k_)]["POSITION"]).astype(float)[v]; by[k_] = [round(float(((wt * D) * rad).sum(1).mean()) * 1e3, 2), round(float((wt * D[:, 1]).mean()) * 1e3, 2), round(float((wt * D[:, 2]).mean()) * 1e3, 2)]
            res[side]["edgeOfTheLastFace"] = {"corners": int(len(v)), "theyStoodOffAtRestMm": round(float((np.linalg.norm(h["P"][v] - c, axis=1) - Rb).mean()) * 1e3, 2), "theyStandOffNowMm": round(float((np.linalg.norm(P[v] - c, axis=1) - Rb).mean()) * 1e3, 2),
                                           "atRestUnderTheBallsMiddleMm": round(float((c[1] - h["P"][v, 1]).mean()) * 1e3, 2), "eachShapeCarriesThem_out_up_forward_Mm": {k_: by[k_] for k_ in sorted(by, key=lambda q: -abs(by[q][0])) if any(by[k_])}}
    print(json.dumps({"glb": os.path.basename(sys.argv[1]), "onePxMm": round(PX * 1e3, 3), "lidClearMm": CLEAR * 1e3, "eyes": res}, indent=1))
