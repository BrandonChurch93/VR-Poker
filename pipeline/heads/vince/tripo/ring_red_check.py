"""ring_red_check.py <folder with vince-head.{film,rough}.glb and fit_head.json> <out folder> [<off degrees>]

The red check of the eyeballs' ring row in tests/faces.head.vince.test.ts (lead's B3121 (3)): writes a copy of the pair in
which ONE doubled place of eyeball_L (both of its points) is moved off the ring by the degrees given (0.05), along the
great circle through the ring's axis and the place, away from the axis, keeping its distance from the node's origin.
Nothing else changes; each file keeps its count of bytes. The row must read red on the copy. ring_red_check.sh runs it."""
import sys, os, json, struct, shutil
import numpy as np
sys.dont_write_bytecode = True


def one(src, dst, off_deg):
    raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    node = [n for n in g["nodes"] if n.get("name") == "eyeball_L"][0]; ac = g["accessors"][g["meshes"][node["mesh"]]["primitives"][0]["attributes"]["POSITION"]]
    bv = g["bufferViews"][ac["bufferView"]]; assert bv.get("byteStride") in (None, 12); o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    P = np.frombuffer(bytes(raw), "<f4", ac["count"] * 3, o).reshape(-1, 3).copy(); places = {}
    for i, p in enumerate(P): places.setdefault(tuple(float("%.6f" % x) for x in p), []).append(i)
    dbl = [l for l in places.values() if len(l) > 1]; D = P[[l[0] for l in dbl]].astype(np.float64)
    n = np.linalg.solve(D.T @ D, D.sum(0)); a = n / np.linalg.norm(n)                   # the plane through the doubled places: n . p = 1
    l = dbl[0]; p = D[0]; r = np.linalg.norm(p); u = p / r; t = a - (a @ u) * u; t /= np.linalg.norm(t)     # t: toward the axis, along the ball
    w = np.radians(off_deg); q = r * (np.cos(w) * u - np.sin(w) * t)                    # away from the axis by off_deg
    before = float(np.degrees(np.arccos(np.clip(u @ a, -1, 1)))); after = float(np.degrees(np.arccos(np.clip(q @ a / r, -1, 1))))
    P[l] = q.astype("<f4"); raw[o:o + P.nbytes] = P.astype("<f4").tobytes(); open(dst, "wb").write(bytes(raw))
    return {"doubledPlaces": len(dbl), "pointsOfThePlaceMoved": [int(i) for i in l], "itsAngleFromTheRingsAxisDegBeforeAndAfter": [round(before, 4), round(after, 4)],
            "bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)]}


if __name__ == "__main__":
    src, dst = sys.argv[1:3]; off = float(sys.argv[3]) if len(sys.argv) > 3 else 0.05; os.makedirs(dst, exist_ok=True); out = {"offDeg": off}
    for t in ("film", "rough"): out[t] = one(os.path.join(src, f"vince-head.{t}.glb"), os.path.join(dst, f"vince-head.{t}.glb"), off)
    shutil.copy(os.path.join(src, "fit_head.json"), os.path.join(dst, "fit_head.json")); print(json.dumps(out))
