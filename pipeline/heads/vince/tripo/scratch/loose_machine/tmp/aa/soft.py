"""scratch: a small z-buffer of the mouth from the seat's side, to count the skin behind the lips without a draw. soft.py <glb> [sign]"""
import sys, json, struct, numpy as np
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
def load(src):
    raw = open(src, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; ex = {**head.get("extras", {}), **mesh.get("extras", {})}
    def dense(i):
        ac = g["accessors"][i]; n = ac["count"] * W[ac["type"]]; a = np.zeros((ac["count"], W[ac["type"]]))
        if "bufferView" in ac:
            bv = g["bufferViews"][ac["bufferView"]]; a = np.frombuffer(raw, DT[ac["componentType"]], n, b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
        if "sparse" in ac:
            sp = ac["sparse"]; bi = g["bufferViews"][sp["indices"]["bufferView"]]; bv = g["bufferViews"][sp["values"]["bufferView"]]
            ix = np.frombuffer(raw, DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int)
            a = a.copy(); a[ix] = np.frombuffer(raw, "<f4", sp["count"] * 3, b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0)).reshape(-1, 3)
        return a
    names = list(mesh["extras"]["targetNames"]); P = dense(pr["attributes"]["POSITION"]); part = dense(pr["attributes"]["_PART"]).ravel().round().astype(int); tris = dense(pr["indices"]).reshape(-1, 3).astype(int)
    T = lambda nm: dense(pr["targets"][names.index(nm)]["POSITION"]); n = len(P); sb = np.zeros(n, bool); sb[np.asarray(ex["skinBehindTheLips"], int)] = True; sb &= part == 0
    return P, part, tris, T, sb, names
def count(Q, part, tris, sb, yaw_deg, pitch_deg=0.0, pxm=5000.0, img=False):
    a = np.radians(yaw_deg); b = np.radians(pitch_deg); v = np.array([np.sin(a) * np.cos(b), np.sin(b), np.cos(a) * np.cos(b)])   # toward the eye
    r = np.cross([0, 1, 0], v); r /= np.linalg.norm(r); u = np.cross(v, r)
    near = (np.abs(Q[:, 0]) < 0.07) & (Q[:, 1] > -0.16) & (Q[:, 1] < -0.05) & (Q[:, 2] > -0.03); tk = near[tris].all(1); T = tris[tk]
    X = Q @ r * pxm; Y = -(Q @ u) * pxm; Z = Q @ v; x0 = np.floor(X[near].min()) - 1; y0 = np.floor(Y[near].min()) - 1; Wd = int(X[near].max() - x0) + 3; Hd = int(Y[near].max() - y0) + 3
    zb = np.full((Hd, Wd), -1e9); who = np.full((Hd, Wd), -1); wt = np.zeros((Hd, Wd)); sbf = sb.astype(float)
    for ti, t in enumerate(T):
        xs = X[t] - x0; ys = Y[t] - y0; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), Wd - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), Hd - 1))
        if xb < xa or yb < ya: continue
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
        m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); z = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= z > sub
        sub[m] = z[m]; who[ya:yb + 1, xa:xb + 1][m] = ti; wt[ya:yb + 1, xa:xb + 1][m] = (l0 * sbf[t[0]] + l1 * sbf[t[1]] + l2 * sbf[t[2]])[m]
    seen = who >= 0; tsb = sb[T].all(1); behind = np.zeros(who.shape, bool); behind[seen] = tsb[who[seen]]
    # a px is the skin behind's by blend when any corner is: holes.mjs paints by points; count the triangles with all three (whole) and with any (blend)
    anyb = np.zeros(who.shape, bool); anyb[seen] = sb[T].any(1)[who[seen]]
    return (int((wt > 0.5).sum()), int(behind.sum()), int(anyb.sum())) + ((who, T, wt),) * img
if __name__ == "__main__":
    P, part, tris, T, sb, names = load(sys.argv[1]); Q = P + T("viseme_aa")
    for yaw in (-30, 30):
        for pitch in (-12, -6, 0, 6): print("yaw", yaw, "pitch", pitch, count(Q, part, tris, sb, yaw, pitch))
