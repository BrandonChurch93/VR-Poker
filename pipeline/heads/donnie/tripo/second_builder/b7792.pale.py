# B7792 4 (v): a measure for pale, proposed. A SUM on my own two jsons (b7788_coarse.reads.json, b7776_boxes.reads.json);
# rules and forecasts in B7792_2_0_THE_READS_THE_RULES_AND_THE_FORECASTS_BEFORE_V_VI_VII.md. Pushed BEFORE it is run.
# It opens no picture, no copy, no head file; starts nothing; writes only its json.
# usage: python3 -B b7792.pale.py b7788_coarse.reads.json b7776_boxes.reads.json b7792_pale.reads.json
import json, sys
a, b, fout = sys.argv[1:4]; A = json.load(open(a)); B = json.load(open(b)); W = (0.2126, 0.7152, 0.0722)
LEAST = {"Rest": 1.073, "Laugh": 1.027}; out = {"what": "B7792 4 (v): pale, proposed: (a) his measure under the front copy's least at 4 px; (b) the box's drawn lightness over the clean box's more than 0.05 over as it stood", "cells": {}}
def walk(o, path=""):
    if isinstance(o, dict):
        for k, v in o.items(): yield from walk(v, path + " / " + k[:60])
    else: yield path, o
for name, c in A["cells"].items():
    st = "Rest" if name.endswith("Rest") else "Laugh"; o = {}; base = None
    for s in ("0.0", "1.0", "1.5", "2.0"):
        e = c["by strength"][s]; mb, mc = e["blotch box, clean box drawn means"]; hm = e["HIS MEASURE by the model: drawn, linear"]
        lum = sum(w * x for w, x in zip(W, mb)) / sum(w * x for w, x in zip(W, mc)); red = mb[0] / mc[0]; rg = (mb[0] / mb[1]) / (mc[0] / mc[1])
        if s == "0.0": base = lum
        o[s] = {"his measure by the model (drawn, linear)": hm, "red over green of the means, blotch over clean": round(rg, 4), "(a) under the copy's least %s" % LEAST[st]: bool(hm[0] < LEAST[st]), "by how much": round(hm[0] - LEAST[st], 4),
                "lightness, blotch over clean": round(lum, 4), "over as it stood": round(lum - base, 4), "(b) more than 0.05 over as it stood": bool(lum - base > 0.05), "red alone, blotch over clean": round(red, 4),
                "blotch box, clean box drawn means": [mb, mc]}
    out["cells"][name] = o; print(name, json.dumps(o))
out["what the two jsons hold of the copies' boxes (paths with 'means')"] = {}
for src, D in (("b7788", A.get("copies", {})), ("b7776", B)):
    for p, v in walk(D):
        if "means" in p and ("P3" in p or "F3" in p or "cop" in p.lower()):
            out["what the two jsons hold of the copies' boxes (paths with 'means')"][src + p] = v; print(src + p, json.dumps(v))
json.dump(out, open(fout, "w"), indent=1)
