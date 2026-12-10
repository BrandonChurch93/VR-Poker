#!/usr/bin/env python3
# read96.py (B5547 (3)): BARS_f.md's reads by files: (k1), (k2), (g1), (g2). No file is changed.
#   python3 read96.py <base film glb 30fd4eeb> <made film glb> <VT94f recipe> <VT96f recipe> <the fit's report json>
import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
was, made, r0, r1, rep = sys.argv[1:6]; ok = lambda b: "MET" if b else "NOT MET"; Q = 24259
a = json.load(open(r0)); b = json.load(open(r1)); keys = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k))
k1 = keys == ["trial", "wallsIn"] and b["wallsIn"].get("rough") == a["wallsIn"]["rough"] and sorted(b["wallsIn"]) == ["film", "rough"] and b["wallsIn"]["film"] == [{"rings": [2], "turnFrom": 0.04, "turnTo": 0.043, "mm": 1.5, "shape": "viseme_aa"}]
print(f"(k1) {ok(k1)}: the recipes differ in the keys {keys}; film's wallsIn was {json.dumps(a['wallsIn'].get('film'))}, is {json.dumps(b['wallsIn'].get('film'))}")
w = json.load(open(rep)).get("wallsIn"); k2 = isinstance(w, list) and len(w) == 1 and w[0].get("points") == [Q]
print(f"(k2) {ok(k2)}: the report's wallsIn: {json.dumps(w)[:400]}")
A = M.load(was); B = M.load(made); ha = A["head"]; hb = B["head"]; ja = A["json"]; jb = B["json"]
num = ha["node"]["extras"]["partNumbers"]; T = hb["T"]; hasSkin = (hb["part"][T] == num["skin"]).any(1); p0 = hb["part"][T[:, 0]]; inside = int((~hasSkin & np.isin(p0, [num[n] for n in ("teeth_upper", "teeth_lower", "gums", "tongue", "mouth_interior")])).sum())
same_T = ha["T"].shape == hb["T"].shape and bool((ha["T"] == hb["T"]).all()); rest = int((np.abs(ha["P"] - hb["P"]).max(1) > 0).sum()) if ha["P"].shape == hb["P"].shape else -1
pa = [m for m in ja["meshes"] if "targets" in m["primitives"][0] and m["extras"]["targetNames"] == ha["names"]][0]["primitives"][0]; pb = [m for m in jb["meshes"] if "targets" in m["primitives"][0] and m["extras"]["targetNames"] == hb["names"]][0]["primitives"][0]
moved = []; nrm = []
for i, nm in enumerate(hb["names"]):
    for key in sorted(set(pa["targets"][i]) | set(pb["targets"][i])):
        if key not in pa["targets"][i] or key not in pb["targets"][i]: (moved if key == "POSITION" else nrm).append((nm, key, "held by one file alone")); continue
        x = A["acc"](pa["targets"][i][key]).astype(float); y = B["acc"](pb["targets"][i][key]).astype(float); rows = np.nonzero(np.abs(x - y).max(1) > 0)[0]
        if len(rows): (moved if key == "POSITION" else nrm).append((nm, key, rows.tolist(), (y - x)[rows]))
g1 = same_T and rest == 0 and len(hb["P"]) == 24524 and len(T) == 43171 and inside <= 6000 and len(moved) == 1 and moved[0][0] == "viseme_aa" and moved[0][2] == [Q]
print(f"(g1) rows {len(hb['P'])}, triangles {len(T)}, the index list the same: {same_T}; the mouth's inside {inside} triangles (cap 6,000); POSITION at rest differs on {rest} rows; shapes whose POSITION step differs: {[(m[0], m[2] if len(m[2]) < 30 else str(len(m[2])) + ' rows') for m in moved]}")
if len(moved) == 1 and len(moved[0]) > 3 and moved[0][2] == [Q]:
    dv = moved[0][3][0]; L = np.linalg.norm(dv) * 1000; s = np.array([-0.924, -0.269, -0.272]); ang = np.degrees(np.arccos(np.clip(dv @ s / np.linalg.norm(dv) / np.linalg.norm(s), -1, 1))); g1 = g1 and 1.49 <= L <= 1.51 and ang <= 3
    print(f"     row {Q}'s step in viseme_aa moved by {L:.4f} mm (1.49 to 1.51), direction {np.round(dv / np.linalg.norm(dv), 3).tolist()}, {ang:.2f} degrees from the sum's (3 or less)")
print(f"(g1) {ok(g1)}")
allow = {24210, 24211, 24258, 24259, 24260, 24307, 24308}; others = {}
for key in sorted(set(pa["attributes"]) | set(pb["attributes"])):
    if key == "POSITION": continue
    if key not in pa["attributes"] or key not in pb["attributes"]: others[key] = "held by one file alone"; continue
    x = A["acc"](pa["attributes"][key]).astype(float); y = B["acc"](pb["attributes"][key]).astype(float); others[key] = np.nonzero(np.abs(x - y).max(1) > 0)[0].tolist() if x.shape == y.shape else "another shape"
col = others.get("COLOR_0"); nr = others.get("NORMAL"); outn = sorted(set(q for m in nrm if len(m) > 3 for q in m[2]) - allow) + ([q for q in nr if q not in allow] if isinstance(nr, list) else [-1])
g2 = col == [] and not outn and not any(len(m) == 3 for m in nrm)
print(f"(g2) {ok(g2)}: COLOR_0 differs on {col if not isinstance(col, list) else len(col)} rows; NORMAL at rest on rows {nr}; shapes' normal steps that differ: {[(m[0], m[1], m[2]) for m in nrm][:6]}; rows outside the 7 allowed: {outn[:12]}; the other attributes: " + "; ".join(f"{k} {v if not isinstance(v, list) else len(v)} rows" for k, v in others.items() if k not in ("COLOR_0", "NORMAL")))
x = np.frombuffer(open(was, "rb").read(), np.uint8); y = np.frombuffer(open(made, "rb").read(), np.uint8)
print(f"the bytes: base {len(x)}, made {len(y)}" + (f"; bytes that differ: {int((x != y).sum())}" if len(x) == len(y) else ""))
