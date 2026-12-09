#!/usr/bin/env python3
"""scratch print and trial step (lead's B4166 (3), B4205 (3): the point 1740 step). Rough's opening begins above
film's at the middle of the laugh. Read here by the triangles alone, no still needed: the upper lip's lowest showing
row in each column of the 13.3 degree still (showing triangles whose points do not go with the jaw, within 20 mm of
the middle), rough's less film's, at the laugh, at jawOpen alone and at the laugh with other weights of jawOpen.
   python3 mid_line_step.py <pair folder> <spec json: shapes, world, cam>                                   the print, writes nothing
   python3 mid_line_step.py <pair folder> <spec json> <out folder> '{"1740":0.65,"1694":0.8}' [out json]    the trial's pair, film copied as it is
The step: in jawOpen alone, each named upper line point of rough (and the points that stand at its place) is given a
share of the way from its own move to the move of the roll's point in front of it (point 1691). On film the points
that hold the edge at the middle go down with the jaw's shape by 4.0 mm at 1 and the line's front points by 1.8 to
2.3; on rough the roll goes the same 4.0 and the line's points 1740 and 1694 by 0.24 and 0.46, and rough has no
point where film's lowest ridge is, so its line holds the edge. No rest place, no other shape, no triangle and no
stored normal changes; film is not touched."""
import hashlib, json, os, shutil, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}; ROLL = 1691; XS = list(range(496, 577, 8))
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]; cam = spec["cam"] if isinstance(spec["cam"], str) else ",".join(str(x) for x in spec["cam"])
def prep(g, lim=0.020):
    pt = A.parts(g); P = g["P"]; ok = (g["part"] == 0) & (g["T"]["jawOpen"][:, 1] >= -0.008) & (np.abs(P[:, 0]) <= lim) & (P[:, 1] > -0.112) & (P[:, 1] < -0.090) & (P[:, 2] > 0.045)
    return pt, np.nonzero(ok[g["tri"]].all(1) & ~pt["sb"][g["tri"]].all(1))[0]
def env(g, ks, w):
    px = A.proj(A.lay(g, w), spec["world"], cam); tri = g["tri"]; out = []
    for x in XS:
        best = -1.0
        for k in ks:
            p = px[tri[k]]
            if p[:, 0].min() > x or p[:, 0].max() < x: continue
            ys = [p[a, 1] + (p[b, 1] - p[a, 1]) * (x - p[a, 0]) / (p[b, 0] - p[a, 0]) for a, b in ((0, 1), (1, 2), (2, 0)) if (p[a, 0] - x) * (p[b, 0] - x) <= 0 and p[a, 0] != p[b, 0]]
            if ys: best = max(best, max(ys))
        out.append(best)
    return np.array(out)
POSES = [("the laugh", W), ("the laugh with jawOpen 0.1", dict(W, jawOpen=0.1)), ("the laugh with jawOpen 0.7", dict(W, jawOpen=0.7)), ("jawOpen alone 0.5", {"jawOpen": 0.5}), ("jawOpen alone 1", {"jawOpen": 1})]
gf = LT.load(pair + "/vince-head.film.glb"); g = LT.load(pair + "/vince-head.rough.glb"); ptf, kf = prep(gf); pt, kr = prep(g); grp = pt["grp"]; EF = {nm: env(gf, kf, w) for nm, w in POSES}; J0 = g["T"]["jawOpen"].copy()
def show(gg, tag, pts=(1741, 1740, 1694, 1691, 1692, 1837)):
    print(tag); res = {}
    for nm, w in POSES:
        d = env(gg, kr, w) - EF[nm]; res[nm] = [round(float(v), 1) for v in d]; print("   %-28s %s" % (nm + ":", " ".join("%+5.1f" % v if abs(v) < 100 else "    ." for v in d)))
    px = A.proj(A.lay(gg, W), spec["world"], cam); print("   at the laugh: " + "; ".join("%d%s px (%.0f, %.1f)" % (i, " line" if pt["upLine"][i] else "", px[i, 0], px[i, 1]) for i in pts)); return res
print("rough's less film's, px, the upper lip's lowest showing row by its triangles, at x " + ", ".join(str(x) for x in XS) + " (a dot: no such triangle in the column)")
print("in jawOpen at 1: the roll's point %d moves (%.2f, %.2f, %.2f) mm; %s" % (ROLL, *(J0[ROLL] * 1000), "; ".join("line point %d (%.2f, %.2f, %.2f)" % (i, *(J0[i] * 1000)) for i in (1741, 1740, 1694, 1837))))
before = show(g, "as it stands")
if len(sys.argv) < 5: sys.exit(0)
out = sys.argv[3]; shares = {int(k): float(v) for k, v in json.loads(sys.argv[4]).items()}; os.makedirs(out, exist_ok=True); src = pair + "/vince-head.rough.glb"; raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
ac = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac; sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]
ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int); changed = {}
for p, l in shares.items():
    new = (J0[p] + l * (J0[ROLL] - J0[p])).astype("<f4")
    for i in np.nonzero(grp == grp[p])[0]:
        slot = np.nonzero(ix == i)[0]; assert len(slot) == 1, "point %d has no place in jawOpen's list" % i
        o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * int(slot[0]); raw[o:o + 12] = new.tobytes(); changed[int(i)] = {"before": [round(float(v) * 1000, 3) for v in J0[i]], "after": [round(float(v) * 1000, 3) for v in new], "shareOfTheWayToTheRolls": l}
dst = out + "/vince-head.rough.glb"; open(dst, "wb").write(bytes(raw)); shutil.copyfile(pair + "/vince-head.film.glb", out + "/vince-head.film.glb"); g2 = LT.load(dst)
print("the step: " + "; ".join("point %d jawOpen (%.2f, %.2f, %.2f) -> (%.2f, %.2f, %.2f) mm" % (i, *c["before"], *c["after"]) for i, c in changed.items()))
after = show(g2, "written, read back from the file"); mv = (A.lay(g2, W) - A.lay(g, W)) * 1000; print("   the changed points stand from where they stood at the laugh: " + "; ".join("%d (%.2f, %.2f, %.2f) mm" % (i, *mv[i]) for i in changed))
blob = lambda p: subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip(); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip(); T = g["T"]
rec = {"what": "the trial pair of mid_line_step.py: rough alone changes (jawOpen's move of the named upper line points), film is copied as it is", "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False,
       "pairRead": pair, "columns": XS, "roughLessFilmPxBefore": before, "roughLessFilmPxAfter": after, "pointsChanged": changed,
       "rough": {"bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [blob(src), blob(dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest(), "restPlacesMoved": int((g2["P"] != g["P"]).any(1).sum()),
                 "shapesWhoseMovesChanged": sorted(k for k in T if not np.array_equal(g2["T"][k], T[k])), "pointsWhoseMoveChanged": sorted({int(i) for k in T for i in np.nonzero((g2["T"][k] != T[k]).any(1))[0]}), "trianglesChanged": int((g2["tri"] != g["tri"]).any(1).sum())},
       "film": {"bytes": os.path.getsize(out + "/vince-head.film.glb"), "gitBlob": blob(out + "/vince-head.film.glb"), "sameAsBefore": blob(out + "/vince-head.film.glb") == blob(pair + "/vince-head.film.glb")}}
if len(sys.argv) > 5: json.dump(rec, open(sys.argv[5], "w"), indent=1)
print(json.dumps({k: rec[k] for k in ("commit", "changes", "rough", "film")}))
