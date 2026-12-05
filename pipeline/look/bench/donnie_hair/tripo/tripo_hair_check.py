"""What the two tiers of tripo_hair_pack.py are, measured from the files as written.

    python3 tripo_hair_check.py --work <folder> --name donnie --hair <folder of tripo_hair_pack.py> --out <file.json> [--mm 529.262]

For each tier: the unwrapping (charts' area in the square, whether any triangle lies over another: the drawn share of the square against
the sum of the triangles' areas; the stretch by area at the 5th, 50th and 95th hundredth of the hair's area, 1 = the mean), and how far
the tier's points and its triangles' middles lie from the nearest point of his hair (1.18 million points, about 0.0009 units apart).
"""
import argparse, json, os
import numpy as np, cv2
from scipy.spatial import cKDTree


def unwrapping(z):
    co, uv, tri, nf = z["co"], z["uv"], z["tri"], int(z["trianglesBeforeTheRim"]); t = tri[:nf]; p = uv[t]
    e1, e2 = p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]; a2 = 0.5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0])
    a3 = 0.5 * np.linalg.norm(np.cross(co[t[:, 1]] - co[t[:, 0]], co[t[:, 2]] - co[t[:, 0]]), axis=1)
    R = 4096; m = np.zeros((R, R), np.uint8); cv2.fillPoly(m, [np.round(x * R).astype(np.int32) for x in p], 255)
    r = a2 / np.maximum(a3, 1e-12); r = r / np.average(r, weights=a3); o = np.argsort(r); cw = np.cumsum(a3[o]) / a3.sum(); q = lambda f: round(float(r[o][np.searchsorted(cw, f)]), 2)
    return dict(sumOfTheTrianglesAreasInTheSquare=round(float(a2.sum()), 4), drawnShareOfTheSquare=round(float((m > 0).mean()), 4), stretchByArea_5_50_95=[q(.05), q(.5), q(.95)],
                box=[uv.min(0).round(3).tolist(), uv.max(0).round(3).tolist()], hairAreaInUnits2=round(float(a3.sum()), 5))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--work", required=True); ap.add_argument("--name", required=True); ap.add_argument("--hair", required=True)
    ap.add_argument("--out", required=True); ap.add_argument("--mm", type=float, default=529.262); a = ap.parse_args()
    T = cKDTree(np.load(os.path.join(a.work, a.name, "hair_hi.npz"))["co"]); out = dict(mmToAUnit=a.mm)
    for t in ("film", "rough"):
        z = np.load(os.path.join(a.hair, "%s_hair.%s.npz" % (a.name, t))); nf = int(z["trianglesBeforeTheRim"]); d, _ = T.query(z["co"][np.unique(z["tri"][:nf])]); dm, _ = T.query(z["co"][z["tri"][:nf]].mean(1))
        f = lambda x: dict(units=[round(float(x.mean()), 5), round(float(np.percentile(x, 99)), 5), round(float(x.max()), 5)], mm=[round(float(x.mean() * a.mm), 2), round(float(np.percentile(x, 99) * a.mm), 2), round(float(x.max() * a.mm), 2)])
        out[t] = dict(points=int(len(z["co"])), triangles=int(len(z["tri"])), trianglesBeforeTheRim=nf, unwrapping=unwrapping(z),
                      toHisNearestPoint_mean_p99_most=dict(points=f(d), trianglesMiddles=f(dm)),
                      loopsOfTheCut=[dict(points=int(len(z[k])), middle=z[k].mean(0).round(3).tolist()) for k in sorted((k for k in z.files if k.startswith("edge")), key=lambda s: int(s[4:]))])
    json.dump(out, open(a.out, "w"), indent=1); print(json.dumps(out))


if __name__ == "__main__":
    main()
