"""Two builds of the same man, one from a file in our frame and one from the same file with another axis up (or with
a rig of its own): how far apart are the two results?

  python3 pipeline/generated/check_turn.py <a_folder> <b_folder> <man> <out.json>

Each folder is a build_body.sh OUT folder (fit.json, <man>-body.gen.film.glb, <man>-body.gen.rough.glb). Prints and
writes, all MEASURED: the turn each fit found; the largest difference between the two fits' joints; for film and rough
whether the two files are the same bytes, and if not the distance from every point of one to the surface of the other
(sampled every 1.5 mm), both ways. A wrong or mirrored turn shows as decimetres here, a right one as rounding.
"""
import json, os, sys, hashlib
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glbio import Glb

STEP = 0.0015  # metres between the sample points laid on the other file's triangles

def points(path):
    """the file's points, and its surface as points no more than STEP apart (so a distance to the surface reads at
    most about 1 mm over the true one)"""
    g = Glb(path); P = []; S = []
    for i, n in g.mesh_nodes():
        a = g.mesh_arrays(i); v = np.asarray(a[0], float); t = v[np.asarray(a[2])]; P.append(v); S.append(v)
        e = np.stack([np.linalg.norm(t[:, i_] - t[:, (i_ + 1) % 3], axis=1) for i_ in range(3)], 1).max(1); n_ = np.maximum(np.ceil(e / STEP).astype(int), 1)
        for k in np.unique(n_):
            if k < 2: continue
            tk = t[n_ == k]; ij = np.array([(i_, j) for i_ in range(k + 1) for j in range(k + 1 - i_)], float) / k
            S.append((tk[:, None, 0] * (1 - ij[:, 0] - ij[:, 1])[None, :, None] + tk[:, None, 1] * ij[None, :, 0, None] + tk[:, None, 2] * ij[None, :, 1, None]).reshape(-1, 3))
    return np.concatenate(P), np.concatenate(S)

def main():
    a, b, man, out = sys.argv[1:5]; fa, fb = (json.load(open(os.path.join(x, "fit.json"))) for x in (a, b))
    ja, jb = fa["joints"], fb["joints"]; dj = {k: float(np.linalg.norm(np.array(ja[k]) - np.array(jb[k]))) * 1000 for k in ja}
    worst = max(dj, key=dj.get)
    rec = dict(a=dict(raw=fa["raw"], turn=fa.get("turn")), b=dict(raw=fb["raw"], turn=fb.get("turn")),
               jointsLargestDifferenceMm=round(dj[worst], 4), jointWithIt=worst, scaleDifference=abs(fa["scale"] - fb["scale"]), widenDifference=abs(fa["widen"] - fb["widen"]),
               collarCutDifferenceMm=round(1000 * max(float(np.linalg.norm(np.array(fa[k]) - np.array(fb[k]))) for k in ("nape", "chin_notch")), 4), files={})
    for t in ("film", "rough"):
        pa, pb = (os.path.join(x, f"{man}-body.gen.{t}.glb") for x in (a, b)); sa, sb = (hashlib.sha256(open(p, "rb").read()).hexdigest() for p in (pa, pb))
        r = dict(aSha256=sa, bSha256=sb, aBytes=os.path.getsize(pa), bBytes=os.path.getsize(pb), sameBytes=sa == sb)
        if sa != sb:
            (va, sa_), (vb, sb_) = points(pa), points(pb); dab = cKDTree(sb_).query(va)[0] * 1000; dba = cKDTree(sa_).query(vb)[0] * 1000; d = np.concatenate([dab, dba])
            r.update(pointsA=len(va), pointsB=len(vb), toTheOtherSurfaceMm=dict(median=round(float(np.median(d)), 4), p99=round(float(np.percentile(d, 99)), 3), worst=round(float(d.max()), 3), shareOver1Mm=round(float((d > 1).mean()), 5), sampleStepMm=STEP * 1000))
        rec["files"][t] = r
    json.dump(rec, open(out, "w"), indent=1)
    print(f"turn a: {fa.get('turn', {}).get('upAxisInFile')} up, front {fa.get('turn', {}).get('frontInFile')}   turn b: {fb.get('turn', {}).get('upAxisInFile')} up, front {fb.get('turn', {}).get('frontInFile')}")
    print(f"fits: joints differ by at most {rec['jointsLargestDifferenceMm']} mm ({worst}); collar cut by {rec['collarCutDifferenceMm']} mm; widen by {rec['widenDifference']:.6f}")
    for t, r in rec["files"].items():
        print(f"{t}: " + ("the same bytes" if r["sameBytes"] else f"different bytes ({r['aBytes']} / {r['bBytes']}); points to the other file's surface: median {r['toTheOtherSurfaceMm']['median']} mm, p99 {r['toTheOtherSurfaceMm']['p99']} mm, worst {r['toTheOtherSurfaceMm']['worst']} mm, {100 * r['toTheOtherSurfaceMm']['shareOver1Mm']:.3f} % over 1 mm"))

if __name__ == "__main__": main()
