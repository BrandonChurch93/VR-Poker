# four.py: by files, no draw: at the 4 px of the made still that turned darker (and at the lump's px), how far behind the showing skin does triangle 10301
# (rows 6214, 6165, 6178) lie along the eye's line, on the carried file and on the made file? bar4s.py's camera; the px's centre and its four corners' middles.
import sys, json, math, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
d = json.load(open("/dev/shm/mi/vh2/page_weights.laugh.rough.placed.json")); w = dict(d["shapes"]); Mw = np.array(d["world"], float).reshape(4, 4).T
eye = np.array([0, 1.25, 0.898]); aim = np.array([-0.859, 1.23, 0.0]); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = math.tan(math.radians(13.3) / 2)
def ray(x, y): return f + r * ((x / 1280 * 2 - 1) * t * 1280 / 720) + u * ((1 - y / 720 * 2) * t)
def hit(dv, A, B, C):
    e1 = B - A; e2 = C - A; p = np.cross(dv, e2); det = e1 @ p
    if abs(det) < 1e-15: return None
    s = eye - A; uu = (s @ p) / det; q = np.cross(s, e1); vv = (dv @ q) / det; tt = (e2 @ q) / det
    return (tt * (dv @ f), uu, vv)
for nm, glb in (("the carried file", "/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb"), ("the made file", "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb")):
    g = M.load(glb); h = g["head"]; T = h["T"]; part = h["part"]; P = M.posed(g, w) @ Mw[:3, :3].T + Mw[:3, 3]; skinT = np.nonzero((part[T] == 0).all(1))[0]; beh = np.zeros(len(part), bool); beh[h["node"]["extras"]["skinBehindTheLips"]] = True
    print(f"== {nm}")
    for (x, y) in ((754, 380), (754, 381), (754, 382), (753, 384), (756, 375), (757, 372), (752, 386), (751, 388)):
        out = []
        for ox, oy in ((0.5, 0.5), (0.25, 0.25), (0.75, 0.25), (0.25, 0.75), (0.75, 0.75)):
            dv = ray(x + ox, y + oy); zl = hit(dv, *P[T[10301]]); zs = None
            for ti in skinT:
                if beh[T[ti]].any(): continue
                q = hit(dv, *P[T[ti]])
                if q and q[1] >= 0 and q[2] >= 0 and q[1] + q[2] <= 1 and q[0] > 0 and (zs is None or q[0] < zs): zs = q[0]
            inside = zl is not None and zl[1] >= 0 and zl[2] >= 0 and zl[1] + zl[2] <= 1
            out.append(("no skin" if zs is None else (f"{(zl[0] - zs) * 1000:+.2f}" if inside else "off")))
        print(f"   px x {x}, y {y}: the triangle behind the nearest showing skin by (mm; + is behind; 'off' = the eye's line misses the triangle): centre {out[0]}; quarters {', '.join(out[1:])}")
