"""lip_band_read.py -- the read of lip_band_words.txt (pushed before this tool existed). Opens the placed pair's two files for reading alone; writes nothing; no bar. No line is cut."""
import sys
sys.dont_write_bytecode = True
import json, struct
import numpy as np
D = "/home/user/workspace/VR-Poker/public/assets/men"
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4", 5120: "i1", 5122: "<i2"}; W = {"SCALAR": 1, "VEC3": 3, "VEC4": 4, "VEC2": 2}
print("lip_band_read.py: the placed pair in %s, read alone. Lengths in mm of the mesh's own frame; the normal is the file's NORMAL at rest (not the page's world normal)." % D)
for tier in ("rough", "film"):
    raw = open("%s/vince-head.%s.glb" % (D, tier), "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g["nodes"] if n.get("name") == "head"][0]; mesh = g["meshes"][head["mesh"]]; assert len(mesh["primitives"]) == 1; pr = mesh["primitives"][0]
    ex = dict(head.get("extras", {})); ex.update(mesh.get("extras", {}))
    def dense(i):
        ac = g["accessors"][i]; assert "sparse" not in ac and "bufferView" in ac; bv = g["bufferViews"][ac["bufferView"]]; assert "byteStride" not in bv or bv["byteStride"] == np.dtype(DT[ac["componentType"]]).itemsize * W[ac["type"]]
        a = np.frombuffer(raw, DT[ac["componentType"]], ac["count"] * W[ac["type"]], b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)).reshape(-1, W[ac["type"]]).astype(np.float64)
        return a, ac
    P, _ = dense(pr["attributes"]["POSITION"]); Nn, acn = dense(pr["attributes"]["NORMAL"]); part = dense(pr["attributes"]["_PART"])[0].ravel().round().astype(int); tris = dense(pr["indices"])[0].reshape(-1, 3).astype(int)
    if acn.get("normalized"): Nn = Nn / (127.0 if acn["componentType"] == 5120 else 32767.0)
    Nn = Nn / np.maximum(np.linalg.norm(Nn, axis=1, keepdims=True), 1e-12)
    S = np.zeros(len(P), bool); S[np.asarray(ex["skinBehindTheLips"], int)] = True
    p0 = (part[tris] == 0).all(1); st = S[tris]; mix = p0 & st.any(1) & (~st).any(1)
    line = np.zeros(len(P), bool); line[tris[mix][st[mix]]] = True
    L = P[line] * 1000.0
    print("== %s: file bytes %d; points %d; triangles %d; the line's own points %d; their x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f" % (tier, len(raw), len(P), len(tris), int(line.sum()), L[:, 0].min(), L[:, 0].max(), L[:, 1].min(), L[:, 1].max(), L[:, 2].min(), L[:, 2].max()))
    print("   (1) the line by bins of x (8 mm wide): centre | points | mean y | least y | greatest y | mean z")
    for c in (-24, -16, -8, 0, 8, 16, 24):
        s = L[np.abs(L[:, 0] - c) <= 4.0]
        if len(s): print("       x %+3d | %3d | %7.2f | %7.2f | %7.2f | %6.2f" % (c, len(s), s[:, 1].mean(), s[:, 1].min(), s[:, 1].max(), s[:, 2].mean()))
        else: print("       x %+3d |   0 | none" % c)
    mid = L[np.abs(L[:, 0]) <= 4.0]; y0 = float(mid[:, 1].mean())
    print("   the line's middle y (mean of the %d points of the bin at 0): %.2f mm" % (len(mid), y0))
    skin = (part == 0) & (~S) & (np.abs(P[:, 0]) <= 0.028) & (P[:, 2] >= 0.020); Q = P[skin] * 1000.0; NQ = Nn[skin]
    print("   (2) FORM 2 (z no less than 20 mm; lip_band_words_note1.txt): the skin's points with |x| no more than 28 mm, by bands of 2 mm of y from the line's middle (plus is over it): band | y of the band's foot | points | mean z | middle of the normal's y | points with normal y under -0.10 | under -0.40")
    for k in range(6, -17, -1):
        lo = y0 + 2.0 * k; m = (Q[:, 1] >= lo) & (Q[:, 1] < lo + 2.0); n = int(m.sum())
        if n: print("       %+3d to %+3d | %8.2f | %4d | %6.2f | %+.3f | %4d | %4d" % (2 * k, 2 * k + 2, lo, n, Q[m, 2].mean(), float(np.median(NQ[m, 1])), int((NQ[m, 1] < -0.10).sum()), int((NQ[m, 1] < -0.40).sum())))
        else: print("       %+3d to %+3d | %8.2f |    0 | none" % (2 * k, 2 * k + 2, lo))
print("ended")
