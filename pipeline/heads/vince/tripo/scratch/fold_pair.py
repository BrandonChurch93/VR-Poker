#!/usr/bin/env python3
"""scratch print and trial step (lead's B4193 (2) row A, (4)): the pair of triangles under the rough's lower lip that
folds at the laugh, which shape folds it, and three ways to mend it, each read before anything is written.
   python3 fold_pair.py <pair folder> <spec json: shapes, world, cam>                      the print, writes nothing
   python3 fold_pair.py <pair folder> <spec json> <out folder> jaw|swap|side|side:<share>|both [out json]         the trial's pair, film copied as it is
The band is row A's (tests/faces.head.vince.test.ts): the showing skin within 30 mm of the middle whose rest place
lies from 0 to 10 mm under the lower lip's line; a side is one two of the band's triangles share; its angle is the
angle between the two triangles.
Print, for rough: every side over 90 degrees at the laugh with its two triangles, their points' rest places, the
triangles' areas at rest, and each point's move in jawOpen beside the move of film's nearest showing point; the
angle at that side with each shape of the laugh taken out in turn, with jawOpen alone from 0 to 1, and with every
shape alone at 1 where it passes 60 degrees. Then the three mends, read and not written:
  jaw:  the one point of the folded triangle that jawOpen takes down past the side it lies on is given, in jawOpen
        alone, the move of film's nearest showing point. No rest place, no stored normal, no other shape changes.
  swap: the two triangles keep their four points and trade the side they share for the other one. No place and no
        shape changes; six numbers of the triangles' list do.
  side: the same one point is given, in jawOpen alone, the move of the place under it on the side it lies on (the
        two ends' moves, by its share of the way along), so the thin triangle keeps its form as the jaw opens. It
        does not lean on film's reading, so it holds on a rough whose lip another step has raised.
For each: the band's sides over 20, 60 and 90 degrees at rest and at the laugh, the greatest, the angle with every
shape alone at 1 that folded it before, and how far the changed point stands from where it stood at the laugh."""
import hashlib, json, os, shutil, struct, subprocess, sys, numpy as np
sys.dont_write_bytecode = True; HERE = '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0, HERE)
import at_still as A, lip_teeth_row as LT
pair, specf = sys.argv[1:3]; spec = json.load(open(specf)); W = spec["shapes"]
DT = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def band(g):
    P, part = g["P"], g["part"]; pt = A.parts(g); lo = np.nonzero(pt["loLine"])[0]; inb = np.zeros(len(P), bool)
    for i in np.nonzero((part == 0) & ~pt["sb"] & ~pt["line"] & (np.abs(P[:, 0]) <= 0.030) & (P[:, 2] > 0.02))[0]:
        m = np.abs(P[lo, 0] - P[i, 0]) < 0.003; t = (P[lo[m], 1].min() if m.any() else P[lo[np.abs(P[lo, 0] - P[i, 0]).argmin()], 1]) - P[i, 1]; inb[i] = 0 <= t < 0.010
    return inb, pt
def sides(tri, inb, grp):
    ed = {}
    for k in np.nonzero(inb[tri].all(1))[0]:
        G = grp[tri[k]]
        for i, j in ((0, 1), (1, 2), (2, 0)): ed.setdefault((min(G[i], G[j]), max(G[i], G[j])), []).append(int(k))
    return np.array([v for v in ed.values() if len(v) == 2])
def fnorm(X, tri): return unit(np.cross(X[tri[:, 1]] - X[tri[:, 0]], X[tri[:, 2]] - X[tri[:, 0]]))
def ang(X, tri, prs): f = fnorm(X, tri); return np.degrees(np.arccos(np.clip((f[prs[:, 0]] * f[prs[:, 1]]).sum(1), -1, 1)))
def area(X, t): return float(np.linalg.norm(np.cross(X[t[1]] - X[t[0]], X[t[2]] - X[t[0]])) / 2 * 1e6)
def lay(P, T, w): 
    Q = P.copy()
    for k, v in w.items():
        if k in T: Q = Q + v * T[k]
    return Q
def read(P, T, tri, inb, grp, tag):
    prs = sides(tri, inb, grp); a0 = ang(P, tri, prs); a1 = ang(lay(P, T, W), tri, prs); w = int(a1.argmax())
    print("   %s: %d sides; over 20 degrees %d at rest, %d at the laugh; over 60: %d, %d; over 90: %d, %d; the greatest at the laugh %.1f between triangles %d and %d" % (tag, len(prs), (a0 > 20).sum(), (a1 > 20).sum(), (a0 > 60).sum(), (a1 > 60).sum(), (a0 > 90).sum(), (a1 > 90).sum(), a1.max(), prs[w, 0], prs[w, 1]))
    return prs, a0, a1
g = LT.load("%s/vince-head.rough.glb" % pair); gf = LT.load("%s/vince-head.film.glb" % pair); P, T, tri = g["P"], g["T"], g["tri"]; inb, pt = band(g); grp = pt["grp"]; inf, ptf = band(gf); showf = np.nonzero((gf["part"] == 0) & ~ptf["sb"])[0]
print("rough, the band under the lower lip's line: %d points" % inb.sum()); prs, a0, a1 = read(P, T, tri, inb, grp, "as it stands"); folded = prs[a1 > 90]; plan = None
def nearest_film(i): d = np.linalg.norm(gf["P"][showf] - P[i], axis=1); j = showf[d.argmin()]; return int(j), float(d.min()) * 1000
for a, b in folded:
    ta, tb = tri[a], tri[b]; shared = sorted(set(grp[ta]) & set(grp[tb])); Q = lay(P, T, W)
    print("  folded: triangles %d %s (%.2f mm2 at rest, %.2f at the laugh) and %d %s (%.2f, %.2f); at rest %.1f degrees, at the laugh %.1f; the side they share: points %s" % (a, ta.tolist(), area(P, ta), area(Q, ta), b, tb.tolist(), area(P, tb), area(Q, tb), ang(P, tri, np.array([[a, b]]))[0], ang(Q, tri, np.array([[a, b]]))[0], [int(x) for x in shared]))
    for i in sorted(set(ta.tolist()) | set(tb.tolist())):
        j, d = nearest_film(i); print("     point %d rest (%.2f, %.2f, %.2f) mm; jawOpen at 1 moves it (%.2f, %.2f, %.2f); film's nearest showing point %d, %.2f mm off, moves (%.2f, %.2f, %.2f)" % (i, *(P[i] * 1000), *(T["jawOpen"][i] * 1000), j, d, *(gf["T"]["jawOpen"][j] * 1000)))
    one = np.array([[a, b]])
    print("     the laugh with one shape taken out: " + "; ".join("%s %.1f" % (k, ang(lay(P, T, {n: v for n, v in W.items() if n != k}), tri, one)[0]) for k in W if k in T and np.abs(T[k][sorted(set(ta) | set(tb))]).max() * W[k] > 2e-4))
    print("     jawOpen alone: " + "; ".join("%.2f: %.1f" % (w, ang(P + w * T["jawOpen"], tri, one)[0]) for w in (0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.36, 0.5, 0.7, 1.0)))
    alone = {k: float(ang(P + T[k], tri, one)[0]) for k in T}; print("     every shape alone at 1 that takes it past 60 degrees: " + "; ".join("%s %.1f" % (k, v) for k, v in alone.items() if v > 60))
    # the sliver: the triangle of the two with the smaller area at rest; its point off the shared side is the one that passes it
    s = a if area(P, ta) < area(P, tb) else b; o = b if s == a else a; off = [int(i) for i in tri[s] if grp[i] not in shared][0]; offo = [int(i) for i in tri[o] if grp[i] not in shared][0]; sh = [int(i) for i in tri[s] if grp[i] in shared]
    e = P[sh[1]] - P[sh[0]]; u = float((P[off] - P[sh[0]]) @ e / (e @ e)); J = T["jawOpen"]; onside = J[sh[0]] + u * (J[sh[1]] - J[sh[0]])
    print("     the thin one is %d; its point %d lies %.2f of the way along the side %d to %d, %.2f mm off it at rest; jawOpen at 1 takes it %.2f mm further down than the side under it (%.2f against %.2f)" % (s, off, u, sh[0], sh[1], float(np.linalg.norm(P[off] - P[sh[0]] - u * e)) * 1000, (onside[1] - J[off][1]) * 1000, J[off][1] * 1000, onside[1] * 1000))
    plan = {"thin": int(s), "other": int(o), "point": off, "far": offo, "side": sh, "alone": [k for k, v in alone.items() if v > 60]}
if plan is None: print("  no side over 90 degrees at the laugh: nothing to mend"); sys.exit(0)
# the two mends, read
j, d = nearest_film(plan["point"]); Tj = dict(T); Jn = T["jawOpen"].copy(); Jn[plan["point"]] = gf["T"]["jawOpen"][j]; Tj["jawOpen"] = Jn; one = np.array([[plan["thin"], plan["other"]]])
print("  mend jaw: point %d's move in jawOpen (%.2f, %.2f, %.2f) mm becomes film's point %d's (%.2f, %.2f, %.2f), %.2f mm off at rest" % (plan["point"], *(T["jawOpen"][plan["point"]] * 1000), j, *(Jn[plan["point"]] * 1000), d))
read(P, Tj, tri, inb, grp, "with it"); mv = (lay(P, Tj, W) - lay(P, T, W))[plan["point"]] * 1000
print("     the point stands (%.2f, %.2f, %.2f) mm from where it stood at the laugh; jawOpen alone: %s; the shapes that folded it alone at 1: %s" % (*mv, "; ".join("%.2f: %.1f" % (w, ang(P + w * Jn, tri, one)[0]) for w in (0.1, 0.2, 0.36, 0.5, 1.0)), "; ".join("%s %.1f" % (k, ang(P + Tj[k], tri, one)[0]) for k in plan["alone"])))
tri2 = tri.copy(); p, q = plan["point"], plan["far"]; s0, s1 = plan["side"]; ts = tri[plan["thin"]].tolist(); k = ts.index(p); ts = ts[k:] + ts[:k]  # (p, x, y) in its own winding
tri2[plan["thin"]] = [p, ts[1], q]; tri2[plan["other"]] = [p, q, ts[2]]
print("  mend swap: triangles %d and %d become %s and %s (the side %d to %d given up for %d to %d); areas at rest %.2f and %.2f mm2" % (plan["thin"], plan["other"], tri2[plan["thin"]].tolist(), tri2[plan["other"]].tolist(), s0, s1, p, q, area(P, tri2[plan["thin"]]), area(P, tri2[plan["other"]])))
read(P, T, tri2, inb, grp, "with it")
f0 = fnorm(P, tri[[plan["thin"], plan["other"]]]); f1 = fnorm(P, tri2[[plan["thin"], plan["other"]]]); print("     the two new triangles face within %.1f and %.1f degrees of the old other one at rest; jawOpen alone: %s; the shapes that folded it alone at 1: %s" % (*np.degrees(np.arccos(np.clip(f1 @ f0[1], -1, 1))), "; ".join("%.2f: %.1f" % (w, ang(P + w * T["jawOpen"], tri2, one)[0]) for w in (0.1, 0.2, 0.36, 0.5, 1.0)), "; ".join("%s %.1f" % (k, ang(P + T[k], tri2, one)[0]) for k in plan["alone"])))
sh = plan["side"]; e = P[sh[1]] - P[sh[0]]; u = float((P[p] - P[sh[0]]) @ e / (e @ e)); Js = T["jawOpen"].copy(); Js[p] = T["jawOpen"][sh[0]] + u * (T["jawOpen"][sh[1]] - T["jawOpen"][sh[0]]); Js = Js.astype("<f4").astype(float); Tside = dict(T); Tside["jawOpen"] = Js
print("  mend side: point %d's move in jawOpen (%.2f, %.2f, %.2f) mm becomes the side's under it (%.2f, %.2f, %.2f)" % (p, *(T["jawOpen"][p] * 1000), *(Js[p] * 1000)))
read(P, Tside, tri, inb, grp, "with it"); mv = (lay(P, Tside, W) - lay(P, T, W))[p] * 1000
print("     the point stands (%.2f, %.2f, %.2f) mm from where it stood at the laugh; jawOpen alone: %s; the shapes that folded it alone at 1: %s" % (*mv, "; ".join("%.2f: %.1f" % (w, ang(P + w * Js, tri, one)[0]) for w in (0.1, 0.2, 0.36, 0.5, 1.0)), "; ".join("%s %.1f" % (k, ang(P + Tside[k], tri, one)[0]) for k in plan["alone"])))
# side and swap together (lead's B4221 (4)): the diagonal turned over the side's mend, read before anything is written
def bandmost(X, tr): pr = sides(tr, inb, grp); a = ang(X, tr, pr); return float(a.max()), int((a > 90).sum())
print("  mend both (side, then the diagonal turned over it): the angle between the two triangles, then the band's greatest angle and its sides over 90")
for nm, w in [("the laugh", W)] + [("%s alone at 1" % k, {k: 1.0}) for k in ("jawOpen", "mouthRollLower", "viseme_FF", "viseme_PP")] + [("jawOpen alone at 0.5", {"jawOpen": 0.5})]:
    row = []
    for tag, TT, tr in (("as it stands", T, tri), ("side", Tside, tri), ("swap", T, tri2), ("both", Tside, tri2)):
        X = lay(P, TT, w); m, n = bandmost(X, tr); row.append("%s %.1f (band %.1f, %d over 90)" % (tag, ang(X, tr, one)[0], m, n))
    print("     %s: %s" % (nm, "; ".join(row)))
alone2 = {k: (float(ang(P + Tside[k], tri2, one)[0]), bandmost(P + Tside[k], tri2)[0]) for k in T}; print("     both: every shape alone at 1 that takes the band past 90 degrees: " + ("; ".join("%s %.1f" % (k, v[1]) for k, v in alone2.items() if v[1] > 90) or "none") + "; as it stands: " + ("; ".join("%s %.1f" % (k, bandmost(P + T[k], tri)[0]) for k in T if bandmost(P + T[k], tri)[0] > 90) or "none"))
# the side's mend at smaller sizes (lead's B4411 A): the point goes a share of the way from its own move in jawOpen to the side's under it
def sized(sv): Jz = T["jawOpen"].copy(); Jz[p] = T["jawOpen"][p] + sv * (Js[p] - T["jawOpen"][p]); return Jz.astype("<f4").astype(float)
print("  mend side at a share of the way (side:<share>): the angle between the two triangles at the laugh, the band's greatest and its sides over 90, how far the point stands from where it stood at the laugh")
for sv in (1.0, 0.9, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.25):
    Tz = dict(T); Tz["jawOpen"] = sized(sv); X = lay(P, Tz, W); m, n = bandmost(X, tri); print("     %.2f: %.1f (band %.1f, %d over 90); %.2f mm; jawOpen alone at 1: %.1f" % (sv, ang(X, tri, one)[0], m, n, float(np.linalg.norm((X - lay(P, T, W))[p])) * 1000, ang(P + Tz["jawOpen"], tri, one)[0]))
if len(sys.argv) < 5: sys.exit(0)
# the trial's pair
out, way = sys.argv[3:5]; os.makedirs(out, exist_ok=True); src = "%s/vince-head.rough.glb" % pair; raw = bytearray(open(src, "rb").read()); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in G["nodes"] if n.get("name") == "head"][0]; mesh = G["meshes"][head["mesh"]]; pr = mesh["primitives"][0]; names = list(mesh["extras"]["targetNames"])
if way in ("jaw", "side", "both") or way.startswith("side:"):
    Jn = Jn if way == "jaw" else (sized(float(way.split(":")[1])) if ":" in way else Js)
    ac = G["accessors"][pr["targets"][names.index("jawOpen")]["POSITION"]]; assert "sparse" in ac and "bufferView" not in ac; sp = ac["sparse"]; bi = G["bufferViews"][sp["indices"]["bufferView"]]; bv = G["bufferViews"][sp["values"]["bufferView"]]
    ix = np.frombuffer(bytes(raw), DT[sp["indices"]["componentType"]], sp["count"], b0 + bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(int); slot = int(np.nonzero(ix == plan["point"])[0][0])
    o = b0 + bv.get("byteOffset", 0) + sp["values"].get("byteOffset", 0) + 12 * slot; raw[o:o + 12] = Jn[plan["point"]].astype("<f4").tobytes()
if way in ("swap", "both"):
    ac = G["accessors"][pr["indices"]]; bv = G["bufferViews"][ac["bufferView"]]; dt = DT[ac["componentType"]]; w = np.dtype(dt).itemsize; o = b0 + bv.get("byteOffset", 0) + ac.get("byteOffset", 0)
    for t in (plan["thin"], plan["other"]): raw[o + 3 * t * w:o + 3 * t * w + 3 * w] = tri2[t].astype(dt).tobytes()
if way not in ("jaw", "swap", "side", "both") and not way.startswith("side:"): raise SystemExit("jaw, swap, side, side:<share> or both")
dst = "%s/vince-head.rough.glb" % out; open(dst, "wb").write(bytes(raw)); shutil.copyfile("%s/vince-head.film.glb" % pair, "%s/vince-head.film.glb" % out); g2 = LT.load(dst)
blob = lambda p: subprocess.check_output(["git", "hash-object", os.path.abspath(p)]).decode().strip(); git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
rec = {"what": "the trial pair of fold_pair.py, mend %s: rough alone changes, film is copied as it is" % way, "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "mend": way, "plan": plan,
       "rough": {"bytesBeforeAndAfter": [os.path.getsize(src), os.path.getsize(dst)], "gitBlobBeforeAndAfter": [blob(src), blob(dst)], "sha256After": hashlib.sha256(open(dst, "rb").read()).hexdigest(), "restPlacesMoved": int((g2["P"] != g["P"]).any(1).sum()),
                 "shapesWhoseMovesChanged": sorted(k for k in T if not np.array_equal(g2["T"][k], T[k])), "pointsWhoseMoveChanged": sorted({int(i) for k in T for i in np.nonzero((g2["T"][k] != T[k]).any(1))[0]}), "trianglesChanged": [int(t) for t in np.nonzero((g2["tri"] != tri).any(1))[0]]},
       "film": {"bytes": os.path.getsize("%s/vince-head.film.glb" % out), "gitBlob": blob("%s/vince-head.film.glb" % out), "sameAsBefore": blob("%s/vince-head.film.glb" % out) == blob("%s/vince-head.film.glb" % pair)}}
inb2, pt2 = band(g2); print("  written (%s), read back from the file:" % way); read(g2["P"], g2["T"], g2["tri"], inb2, pt2["grp"], "the trial's rough")
if len(sys.argv) > 5: json.dump(rec, open(sys.argv[5], "w"), indent=1)
print(json.dumps(rec))
