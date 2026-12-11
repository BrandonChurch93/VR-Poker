"""hidden_rows.py -- a read by file, no make: the lead's B6575 (2) (a) and (c); words and forecast in hidden_rows_words.txt, pushed first.
On one tier of the placed pair: the skin and hair rows of the point colour 157, 52, 44 (fit_head.py line 2638's) in the shapes' sparse
lists, and the skin rows at their picture place that do not carry the colour.
use (through the guard, cwd the clone): hidden_rows.py <rough|film>
"""
import sys, os, json, hashlib, shutil, resource, time
sys.dont_write_bytecode = True
free = shutil.disk_usage("/").free // (1024 * 1024); t00 = time.time()
print("hidden_rows.py %s | root free at the start: %d MB (no run under 1,640 MB), /dev/shm %d MB" % (" ".join(sys.argv[1:]), free, shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
if free < 1640: print("NOT RUN: root's free disk reads under 1,640 MB."); sys.exit(3)
import numpy as np
sys.path.insert(0, "/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo")
import mouth_read as M
tier = sys.argv[1]; assert tier in ("rough", "film"); glb = "public/assets/men/vince-head.%s.glb" % tier
gb = lambda p: hashlib.sha1(b"blob %d\0" % os.path.getsize(p) + open(p, "rb").read()).hexdigest()
g = M.load(glb); h = g["head"]; j = g["json"]; P0 = np.asarray(h["P"], float); T0 = np.asarray(h["T"]).astype(np.int64); part = np.asarray(h["part"]); ex = h["node"]["extras"]; num = ex["partNumbers"]; N = len(P0)
names = list(h["names"]); at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]; UV = g["acc"](at["TEXCOORD_0"]).astype(float); CO = g["acc"](at["COLOR_0"])
print("the file: %s blob %s, %d B | rows %d | point colours' type %s" % (glb, gb(glb), os.path.getsize(glb), N, CO.dtype))
skin = part == num["skin"]; hair = part == num["hair"]; used = np.zeros(N, bool); used[T0.ravel()] = True
behind = np.zeros(N, bool); behind[np.asarray(ex.get("skinBehindTheLips", []), int)] = True
balls = [np.array(nd.get("translation", [0, 0, 0]), float) for nd in j["nodes"] if str(nd.get("name", "")).startswith("eyeball_")]
byeye = np.zeros(N, bool)
for tr in balls: byeye |= np.linalg.norm(P0 - tr, axis=1) * 1000 <= 45
raw = open(glb, "rb").read(); nj = int.from_bytes(raw[12:16], "little"); bin_ = raw[20 + nj + 8:]
tacc = [j["accessors"][h["targets"][i]["POSITION"]] for i in range(len(names))]
def splist(a_):
    if "sparse" not in a_: return None
    sp = a_["sparse"]; bi = j["bufferViews"][sp["indices"]["bufferView"]]
    return np.frombuffer(bin_, M.CT[sp["indices"]["componentType"]], sp["count"], bi.get("byteOffset", 0) + sp["indices"].get("byteOffset", 0)).astype(np.int64)
SL = [splist(a_) for a_ in tacc]; isz = sorted({int(np.dtype(M.CT[a_["sparse"]["indices"]["componentType"]]).itemsize) for a_ in tacc if "sparse" in a_}); vsz = sorted({int(np.dtype(M.CT[a_["componentType"]]).itemsize) for a_ in tacc})
entry = max(isz) + 3 * max(vsz) if isz else 0; total = sum(len(s) for s in SL if s is not None)
print("the shapes %d, with a sparse list %d; entries in all %d; bytes of an index %s, of one of a move's three numbers %s; one entry = %d B (padding and the count's words NOT counted)" % (len(names), sum(s is not None for s in SL), total, isz, vsz, entry))
ofc = (CO[:, :3] == np.array([157, 52, 44])).all(1); hs = skin & ofc; hh = hair & ofc
print("rows of the colour 157, 52, 44: skin %d (a triangle holds %d), hair %d (a triangle holds %d), other parts %d" % (int(hs.sum()), int((hs & used).sum()), int(hh.sum()), int((hh & used).sum()), int((ofc & ~skin & ~hair).sum())))
# (a) the hidden rows in the lists
cnt = np.zeros(N, np.int64); zer = np.zeros(N, np.int64); per = []
for i, s in enumerate(SL):
    if s is None: continue
    cnt[s] += 1; d_ = g["acc"](h["targets"][i]["POSITION"]).astype(float)[s]; z = (d_ == 0).all(1); zer[s[z]] += 1; per.append((int(hs[s].sum()), names[i], len(s)))
def row(tag, m):
    e = int(cnt[m].sum()); print("   %s: rows %d | in at least one list %d | entries %d = %d B (%.2f of 100 of the lists' entries) | of those entries a move of 0: %d | entries a row: least %d, greatest %d"
                                  % (tag, int(m.sum()), int((cnt[m] > 0).sum()), e, e * entry, 100.0 * e / max(total, 1), int(zer[m].sum()), int(cnt[m].min()) if m.any() else 0, int(cnt[m].max()) if m.any() else 0))
print("######## (%s) (a) THE HIDDEN ROWS IN THE SHAPES' LISTS" % tier)
row("hidden skin rows, all", hs); row("of them a triangle holds", hs & used); row("of them no triangle holds", hs & ~used)
row("of them in the skin behind the lips", hs & behind); row("of them no more than 45 mm from an eyeball node's place (and not behind the lips)", hs & byeye & ~behind); row("of them neither", hs & ~byeye & ~behind)
row("hidden hair rows", hh); row("for scale: all skin rows", skin); row("for scale: all rows", np.ones(N, bool))
per.sort(reverse=True); print("   the ten shapes with the most hidden skin rows in their list (hidden entries of the list's entries): " + "; ".join("%s %d of %d" % (nm, a, b) for a, nm, b in per[:10]))
print("   shapes with no hidden skin row in their list: %d of %d" % (sum(1 for a, _, _ in per if a == 0), len(per)))
# (c) the skin rows at the hidden rows' picture place that do not carry the colour
print("######## (%s) (c) THE SKIN ROWS AT THE HIDDEN ROWS' PICTURE PLACE WITHOUT THE COLOUR" % tier)
if hs.any():
    uq, cn = np.unique(UV[hs], axis=0, return_counts=True); top = uq[int(np.argmax(cn))]; at_top = (np.abs(UV - top) < 1e-9).all(1); oth = skin & at_top & ~ofc; ro = np.nonzero(oth)[0]; rh = np.nonzero(hs)[0]
    print("   the picture place %.4f, %.4f | skin rows there %d, of the colour %d, NOT of the colour %d | rows of other parts there: %s" % (top[0], top[1], int((skin & at_top).sum()), int((skin & at_top & ofc).sum()), len(ro),
          ", ".join("%s %d" % (k, int(((part == v) & at_top).sum())) for k, v in sorted(num.items(), key=lambda q: q[1]) if v != num["skin"])))
    if len(ro):
        cu, cc = np.unique(CO[ro], axis=0, return_counts=True); o_ = np.argsort(-cc)
        print("   their colours: %d distinct; the commonest: %s" % (len(cu), "; ".join("%s on %d" % (cu[k].tolist(), int(cc[k])) for k in o_[:8])))
        print("   a triangle holds %d of %d | in the skin behind the lips %d; by an eye (45 mm, not behind the lips) %d; neither %d | in at least one list %d; entries %d"
              % (int(used[ro].sum()), len(ro), int(behind[ro].sum()), int((byeye & ~behind)[ro].sum()), int((~byeye & ~behind)[ro].sum()), int((cnt[ro] > 0).sum()), int(cnt[ro].sum())))
        print("   row numbers: these %d to %d | the hidden skin rows %d to %d | hidden skin rows in the skin behind the lips %d; the list skinBehindTheLips holds %d rows, of the colour %d"
              % (ro.min(), ro.max(), rh.min(), rh.max(), int((hs & behind).sum()), int(behind.sum()), int((behind & ofc).sum())))
        key = lambda Q: np.round(Q * 1e6).astype(np.int64); kk = {}
        for r in range(N): kk.setdefault(tuple(key(P0[r])), []).append(r)
        tw_c = tw_w = alone = 0
        for r in ro:
            o = [q for q in kk[tuple(key(P0[r]))] if q != r]
            if not o: alone += 1
            if any(ofc[q] for q in o): tw_c += 1
            if any((CO[q, :3] == np.iinfo(CO.dtype).max).all() if CO.dtype.kind == "u" else (CO[q, :3] == 1).all() for q in o): tw_w += 1
        print("   at the same place (to 0.001 mm) stands: no other row for %d; a row of the colour for %d; a white row for %d" % (alone, tw_c, tw_w))
        tri_o = T0[np.isin(T0, ro).any(1)]; pt = part[tri_o[:, 0]]
        print("   triangles that hold one of them: %d | of those wholly of them %d; with a corner of the colour %d; with a corner in the pictures (not at the place) %d"
              % (len(tri_o), int(np.isin(tri_o, ro).all(1).sum()), int(ofc[tri_o].any(1).sum()), int((~at_top[tri_o]).any(1).sum())))
        ys = P0[ro] * 1000; print("   their places at rest, mm: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f" % (ys[:, 0].min(), ys[:, 0].max(), ys[:, 1].min(), ys[:, 1].max(), ys[:, 2].min(), ys[:, 2].max()))
print("ended | %.1f s | the greatest memory held %d MB | root free %d MB, /dev/shm %d MB" % (time.time() - t00, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024, shutil.disk_usage("/").free // (1024 * 1024), shutil.disk_usage("/dev/shm").free // (1024 * 1024)))
