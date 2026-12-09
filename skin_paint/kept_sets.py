"""kept_sets.py: the fill points behind the lips that are off the line's own points, by which word of lip_shade.py keeps them bright."""
import sys, json, numpy as np
sys.path.insert(0, "pipeline/heads/vince/tripo"); import mouth_read as M
C = json.load(open("pipeline/heads/vince/tripo/tripo.json"))["fit"]["lipShade"]
for tier in ("film", "rough"):
    g = M.load("public/assets/men/vince-head.%s.glb" % tier); h = g["head"]; j = g["json"]; P = h["P"]; part = h["part"]; T = h["T"]
    at = j["meshes"][h["node"]["mesh"]]["primitives"][0]["attributes"]; ex = h["node"]["extras"]; sk = ex["partNumbers"]["skin"]
    sb = np.zeros(len(part), bool); sb[ex["skinBehindTheLips"]] = True; sb &= part == sk
    J = M.posed(g, {"jawOpen": 1.0}) - M.posed(g, {})
    low = sb & (J[:, 1] < C["goesWithTheJawUnderM"]) & (np.abs(P[:, 0]) < C["keepLowerMiddleWithinM"])
    far = sb & (J[:, 1] < C.get("keepsWhatGoesWithTheJawUnderM", {}).get(tier, -1e9))
    key = {}; grp = np.arange(len(part))
    for i in np.nonzero(part == sk)[0]: grp[i] = key.setdefault(tuple(np.round(P[i] * 1e6).astype(np.int64)), i)
    sbg = np.zeros(len(part), bool); np.logical_or.at(sbg, grp, sb); G = grp[T[(part[T] == sk).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]
    line = np.zeros(len(part), bool); line[mixed.ravel()] = True; line = line[grp] & sbg[grp] & (part == sk)
    col = g["acc"](at["COLOR_0"])[:, :3]; fill = (col == np.array([157, 52, 44])).all(1) & (part == sk)
    off = fill & sb & ~line
    print(tier, "fill behind the lips off the line:", int(off.sum()), "| kept at the lower middle:", int((off & low).sum()), "| kept by the tier's word alone:", int((off & far & ~low).sum()), "| by neither:", int((off & ~low & ~far).sum()))
    q = P[off] * 1000; print("   x mm %.1f..%.1f, y mm %.1f..%.1f, z mm %.1f..%.1f; jawOpen's whole move down mm: least %.1f, greatest %.1f" % (q[:, 0].min(), q[:, 0].max(), q[:, 1].min(), q[:, 1].max(), q[:, 2].min(), q[:, 2].max(), -J[off, 1].max() * 1000, -J[off, 1].min() * 1000))
    print("   the line's own fill:", int((fill & sb & line).sum()), "of them also at the lower middle:", int((fill & sb & line & low).sum()))
