"""scratch: a pair's file laid with the weights the page laid, in the page's own place, seen by the still's eye; prints the opening by jawOpen.
   python3 at_still.py <pair folder> <tier> <json: {"shapes":{}, "world":[16]}> <cam "fx,fy,fz,ax,ay,az,fov"> [jawOpen steps, comma]"""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT
def lay(g, shapes): 
    Q = g["P"].copy()
    for nm, v in shapes.items():
        if nm in g["T"]: Q = Q + v * g["T"][nm]
    return Q
def proj(Q, world, cam, W=1280, H=720):
    M = np.array(world, float).reshape(4, 4).T; Pw = Q @ M[:3, :3].T + M[:3, 3]
    c = [float(x) for x in cam.split(',')]; fr = np.array(c[:3]); aim = np.array(c[3:6]); fov = c[6]
    f = aim - fr; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); d = Pw - fr; t = np.tan(np.radians(fov) / 2); z = d @ f
    return np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2), z], 1)
def parts(g):
    P, part, tri, T = g["P"], g["part"], g["tri"], g["T"]; n = len(P)
    sb = np.zeros(n, bool); sb[np.array(g["extras"]["skinBehindTheLips"], int)] = True; sb &= part == 0
    key = {}; grp = np.arange(n)
    for i in np.nonzero(part == 0)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); ts = tri[(part[tri] == 0).all(1)]; G = grp[ts]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(n, bool); line[mixed.ravel()] = True; line &= sbg
    up = line & (T["jawOpen"][:, 1] >= -LT.K["lineNotWithTheJawM"]); lo = line & ~up
    return {"sb": sbg[grp] & (part == 0), "line": line, "upLine": up, "loLine": lo, "grp": grp}
def opening(px, pt):
    U = px[pt["upLine"]]; Lo = px[pt["loLine"]]; x0 = max(U[:, 0].min(), Lo[:, 0].min()); x1 = min(U[:, 0].max(), Lo[:, 0].max()); allx = px[pt["line"]][:, 0]; width = allx.max() - allx.min()
    xs = np.arange(np.ceil(x0), np.floor(x1) + 1); ou = np.argsort(U[:, 0]); ol = np.argsort(Lo[:, 0]); yu = np.interp(xs, U[ou, 0], U[ou, 1]); yl = np.interp(xs, Lo[ol, 0], Lo[ol, 1]); h = yl - yu
    return width, float(h.max()), float(xs[h.argmax()]), float(h[len(h) // 2])
if __name__ == "__main__":
    pair, tier, wj, cam = sys.argv[1:5]; w = json.load(open(wj)); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = parts(g)
    steps = [float(x) for x in sys.argv[5].split(',')] if len(sys.argv) > 5 else [w["shapes"].get("jawOpen", 0)]
    for j in steps:
        s = dict(w["shapes"]); s["jawOpen"] = j; px = proj(lay(g, s), w["world"], cam); wd, h, hx, hm = opening(px, pt)
        print("%s jawOpen %.4f: between the line's ends %.1f px, the line's two halves apart at the most %.1f px (x %.0f) = %.3f of that width; at the middle %.1f px = %.3f" % (tier, j, wd, h, hx, h / wd, hm, hm / wd))
