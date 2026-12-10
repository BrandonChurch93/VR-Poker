# the clay's layout by where a triangle lies along the hand: mm a texel along its long and short way (no draw)
import sys, json, struct, numpy as np
sys.path.insert(0, "/tmp/wp/g2/hands"); import grain_normal as G
for side in ("left", "right"):
    raw = open(f"/tmp/wp/nail/old/{side}-hand.film.glb", "rb").read(); n = struct.unpack("<I", raw[12:16])[0]; j = json.loads(raw[20:20 + n]); b = raw[20 + n + 8:]
    mat_i = next(i for i, m in enumerate(j["materials"]) if m["name"] == "hand_clay"); prim = next(p for m in j["meshes"] for p in m["primitives"] if p.get("material") == mat_i); at = prim["attributes"]
    pos, uv = G.accessor(j, b, at["POSITION"]), G.accessor(j, b, at["TEXCOORD_0"]); tris = G.accessor(j, b, prim["indices"]).astype(int).reshape(-1, 3)
    P = np.stack([pos[tris[:, 1]] - pos[tris[:, 0]], pos[tris[:, 2]] - pos[tris[:, 0]]], axis=2); U = np.stack([uv[tris[:, 1]] - uv[tris[:, 0]], uv[tris[:, 2]] - uv[tris[:, 0]]], axis=2)
    det = U[:, 0, 0] * U[:, 1, 1] - U[:, 0, 1] * U[:, 1, 0]; ok = np.abs(det) > 1e-12; J = P[ok] @ np.linalg.inv(U[ok]); sv = np.linalg.svd(J, compute_uv=False) / G.RES * 1000.0
    z = pos[tris[ok]].mean(1)[:, 2]; a3 = 0.5 * np.linalg.norm(np.cross(P[ok][:, :, 0], P[ok][:, :, 1]), axis=1)
    print(f"{side}: z of the clay {pos[:, 2].min():.3f} to {pos[:, 2].max():.3f} m; {int(ok.sum())} triangles")
    for lo, hi in ((-1, -0.150), (-0.150, -0.120), (-0.120, -0.090), (-0.090, -0.045), (-0.045, 0.0), (0.0, 1)):
        m = (z >= lo) & (z < hi)
        if m.sum() < 5: continue
        w = a3[m]; o = np.argsort(sv[m][:, 0]); c = np.cumsum(w[o]) / w.sum(); q = [sv[m][:, 0][o][np.searchsorted(c, p)] for p in (0.5, 0.9, 0.99)]; s = np.median(sv[m][:, 1])
        print(f"   z {lo:+.3f} to {hi:+.3f}: {int(m.sum())} triangles, share of the skin {w.sum() / a3.sum():.3f}; long way mm a texel: middle {q[0]:.3f}, 9 in 10 under {q[1]:.3f}, 99 in 100 under {q[2]:.3f}; short way middle {s:.3f}; share of the area with the long way over 0.6 mm {w[sv[m][:, 0] > 0.6].sum() / w.sum():.3f}")
