#!/usr/bin/env python3
"""pick_width_row.py <folder with the pair> <out json> <commit> <changes>

The toothpick's thickness against the copy's (pick_width_row.json says what is read and holds the bar). Files only: reads
the two head files, draws nothing, writes no head file. Ends 1 where a tier's width at the middle stands farther from the copy's than the bar gives."""
import json, os, struct, subprocess, sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); C = json.load(open(os.path.join(here, "pick_width_row.json"))); B = C["bar"]; folder, out, commit, changes = sys.argv[1:5]; rows = {}; not_met = []; blobs = {}


def stick(path):
    f = open(path, "rb").read(); jl = struct.unpack("<I", f[12:16])[0]; j = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8
    n = [x for x in j["nodes"] if x.get("name") == "toothpick"][0]; a = j["accessors"][j["meshes"][n["mesh"]]["primitives"][0]["attributes"]["POSITION"]]; v = j["bufferViews"][a["bufferView"]]
    return np.frombuffer(f, "<f4", a["count"] * 3, b0 + v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 3).astype(float)


for t in ("film", "rough"):
    p = os.path.join(folder, "vince-head.%s.glb" % t); blobs[t] = subprocess.check_output(["git", "hash-object", p], text=True).strip(); P = stick(p)
    c = P - P.mean(0); ax = np.linalg.svd(c, full_matrices=False)[2][0]; s = c @ ax; r = np.linalg.norm(c - np.outer(s, ax), axis=1)
    if r[s < 0].mean() < r[s > 0].mean(): s = -s                                   # s runs from the blunt inner end to the point
    s = s - s.min(); key = np.round(s, 5); ring = sorted((float(k), float(r[key == k].mean())) for k in np.unique(key)); L = ring[-1][0]
    xs = np.array([k for k, _ in ring]); ws = np.array([2 * q for _, q in ring]); at = lambda x: float(np.interp(x, xs, ws)); fine = np.linspace(0, L, 4701); wf = np.interp(fine, xs, ws)
    mid = at(L / 2); inner = float(wf[fine <= L / 4].mean()); mean = float(wf.mean()); full = float((wf >= 0.98 * ws.max()).mean())
    rows[t] = {"points": int(len(P)), "rings": [{"alongMm": round(k * 1e3, 2), "widthMm": round(w * 1e3, 2)} for k, w in zip(xs, ws)], "lengthMm": round(L * 1e3, 2), "widthAtTheMiddleOfItsLengthMm": round(mid * 1e3, 2),
               "barMm": B["widthAtTheMiddleOfItsLengthMm"], "withinMm": B["withinMm"], "met": bool(abs(mid * 1e3 - B["widthAtTheMiddleOfItsLengthMm"]) <= B["withinMm"] + 1e-6), "greatestWidthMm": round(float(ws.max()) * 1e3, 2),
               "noBar": {"innerQuartersMeanWidthMm": round(inner * 1e3, 2), "wholeLengthsMeanWidthMm": round(mean * 1e3, 2), "innerQuarterOverTheMean": round(inner / mean, 3), "theCopysInnerQuarterOverItsMean": round(C["theCopy"]["m2sCopyClose"]["innerQuarterPx"] / C["theCopy"]["m2sCopyClose"]["meanPx"], 3),
                         "shareOfTheLengthAtTheFullWidth": round(full, 3), "meanWidthOverTheLength": round(mean / L, 4)}}
    if not rows[t]["met"]: not_met.append("%s: the stick is %.2f mm wide at the middle of its length against the copy's %.2f within %.1f" % (t, mid * 1e3, B["widthAtTheMiddleOfItsLengthMm"], B["withinMm"]))
json.dump({"what": C["what"], "commit": commit, "changes": "zero +changes" if str(changes) == "0" else "%s +changes" % changes, "headMirrored": False, "pair": blobs, "theCopy": C["theCopy"], "bar": C["bar"], "rows": rows, "notMet": not_met}, open(out, "w"), indent=1)
print("pick_width_row:", "MET" if not not_met else "NOT MET: " + "; ".join(not_met)); sys.exit(1 if not_met else 0)
