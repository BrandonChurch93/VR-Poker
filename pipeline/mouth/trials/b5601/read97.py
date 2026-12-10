#!/usr/bin/env python3
# read97.py (B5601 (5)): BARS_t.md's reads by files: (k1), (g1). No file is changed.
#   python3 read97.py <VT96f film glb fa3640d3> <made film glb> <VT96f recipe> <VT97f recipe> <the fit's report json>
import sys, json, numpy as np
sys.path.insert(0, "/dev/shm/mi/vh2"); import mouth_read as M
was, made, r0, r1, rep = sys.argv[1:6]; ok = lambda b: "MET" if b else "NOT MET"
a = json.load(open(r0)); b = json.load(open(r1)); keys = sorted(k for k in set(a) | set(b) if a.get(k) != b.get(k)); ta, tb = a["tongueTint"], b["tongueTint"]
k1 = keys == ["tongueTint", "trial"] and tb["rough"] == ta["rough"] and sorted(tb) == ["film", "rough"] and tb["film"][0] == ta["film"][0] and tb["film"][2] == ta["film"][2] and tb["film"][1] == 2.29344 and ta["film"][1] == 2.389
print(f"(k1) {ok(k1)}: the recipes differ in the keys {keys}; film's tongueTint was {ta['film']}, is {tb['film']} (green x {tb['film'][1] / ta['film'][1]:.5f}); rough's was {ta['rough']}, is {tb['rough']}")
print(f"     the fit's report, tongueTint: {json.dumps(json.load(open(rep)).get('tongueTint'))[:300]}")
A = M.load(was); B = M.load(made); ha = A["head"]; hb = B["head"]; ja = A["json"]; jb = B["json"]; num = ha["node"]["extras"]["partNumbers"]
same_T = ha["T"].shape == hb["T"].shape and bool((ha["T"] == hb["T"]).all()); rest = int((np.abs(ha["P"] - hb["P"]).max(1) > 0).sum()) if ha["P"].shape == hb["P"].shape else -1
pa = [m for m in ja["meshes"] if "targets" in m["primitives"][0] and m["extras"]["targetNames"] == ha["names"]][0]["primitives"][0]; pb = [m for m in jb["meshes"] if "targets" in m["primitives"][0] and m["extras"]["targetNames"] == hb["names"]][0]["primitives"][0]
steps = []
for i, nm in enumerate(hb["names"]):
    for key in sorted(set(pa["targets"][i]) | set(pb["targets"][i])):
        if key not in pa["targets"][i] or key not in pb["targets"][i]: steps.append((nm, key, "held by one file alone")); continue
        x = A["acc"](pa["targets"][i][key]).astype(float); y = B["acc"](pb["targets"][i][key]).astype(float); n = int((np.abs(x - y).max(1) > 0).sum()) if x.shape == y.shape else -1
        if n: steps.append((nm, key, n))
others = {}
for key in sorted(set(pa["attributes"]) | set(pb["attributes"])):
    if key not in pa["attributes"] or key not in pb["attributes"]: others[key] = "held by one file alone"; continue
    x = A["acc"](pa["attributes"][key]).astype(float); y = B["acc"](pb["attributes"][key]).astype(float); others[key] = int((np.abs(x - y).max(1) > 0).sum()) if x.shape == y.shape else "another shape"
ca = A["acc"](pa["attributes"]["COLOR_0"]).astype(float); cb = B["acc"](pb["attributes"]["COLOR_0"]).astype(float); dif = np.abs(ca - cb) > 0; rows = np.nonzero(dif.any(1))[0]; part = hb["part"]
tong = part[rows] == num["tongue"]; chan = dif[rows].any(0).tolist(); up = int((cb[rows, 1] > ca[rows, 1]).sum()); rat = cb[rows, 1] / np.maximum(ca[rows, 1], 1e-9)
print(f"(g1) rows {len(hb['P'])} (was {len(ha['P'])}), triangles {len(hb['T'])}, the index list the same: {same_T}; POSITION at rest differs on {rest} rows; shapes' steps that differ: {steps[:8]}; attributes, rows that differ: " + "; ".join(f"{k} {v}" for k, v in others.items()))
print(f"     COLOR_0: {len(rows)} rows differ; of them of the tongue (part {num['tongue']}): {int(tong.sum())}, of another part: {int((~tong).sum())}; the tongue's rows in all: {int((part == num['tongue']).sum())}; channels that differ (R, G, B, A): {chan}; rows whose green is higher: {up}" + (f"; the green's ratio made over was: least {rat.min():.5f}, middle {np.median(rat):.5f}, greatest {rat.max():.5f}; stored as {pa and A['json']['accessors'][pa['attributes']['COLOR_0']]['componentType']}" if len(rows) else ""))
g1 = same_T and rest == 0 and len(hb["P"]) == len(ha["P"]) and not steps and all(v == 0 for k, v in others.items() if k != "COLOR_0") and len(rows) > 0 and bool(tong.all()) and chan[0] is False and chan[2] is False and (len(chan) < 4 or chan[3] is False) and up == 0
print(f"(g1) {ok(g1)}")
x = np.frombuffer(open(was, "rb").read(), np.uint8); y = np.frombuffer(open(made, "rb").read(), np.uint8)
print(f"the bytes: VT96f {len(x)}, made {len(y)}" + (f"; bytes that differ: {int((x != y).sum())}" if len(x) == len(y) else ""))
