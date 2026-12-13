# B7748 1 (i): ONE TABLE of what is held, nothing chosen. READS, named: my own kept reads b7743_table.after.reads.json (16
# cells), b7743_clip.after.reads.json and b7743_clip.reads.json (the red with the clipped px left out), b7673_measure.reads.json
# (the copy's own kept numbers: the copy is NOT opened), /dev/shm/s1/b7748/neck.json (b7748.neck.py's) and the fit
# /dev/shm/s1/b7328/fit.npz (rest y at the px of the light's builder's box, film at rest). No still opened, nothing started.
# Pushed BEFORE it is run. Nearest the copy: least |level - 1|, least |red - 1| (the red with the clipped px left out
# where px clip), least |patch over cheek - the copy's|.
# usage: python3 -B b7748.table.py <out.md> <out.json> [FIT=<npz> NECK=<json> BOX=x0,y0,x1,y1]
import sys, json
import numpy as np
arg = dict(a.split("=", 1) for a in sys.argv[3:])
T = json.load(open("b7743_table.after.reads.json"))["cells"]; CL = {}
for f in ("b7743_clip.reads.json", "b7743_clip.after.reads.json"):
    for c in json.load(open(f))["cells"]: CL[c["still"]] = c
p3 = json.load(open("b7673_measure.reads.json")); PC3 = round(p3["P3's own"]["PATCH"]["level"] / p3["P3's own"]["CHEEK"]["level"], 3)
ROWS = [("the page", "the page"), ("reach alone", "the reach"), ("X2", "X2"), ("X1", "X1 (CLOSED)")]; VIEWS = [("film", "rest"), ("rough", "rest"), ("film", "laugh"), ("rough", "laugh")]
cell = {}; L = []; out = {"what": "B7748 1 (i): one table of what is held; nothing chosen", "the copy's patch over cheek": PC3, "cells": {}, "nearest": {}}
for st, nm in ROWS:
    for v in VIEWS:
        c = [x for x in T if x["state"] == st and (x["tier"], x["pose"]) == v]
        if len(c) != 1: cell[nm, v] = None; continue
        c = c[0]; k = CL.get(c["still"]); n = c["clipped px in the two sets (the still's own)"]
        if k is not None:
            nc, npch = k["CHEEK"]["clipped (a channel at 254 or over)"], k["PATCH"]["clipped (a channel at 254 or over)"]; red = k["CHEEK"]["clipped left out: red, level"][0]; lev2 = k["CHEEK"]["clipped left out: red, level"][1]
            assert nc + npch == n, (nm, v, nc, npch, n)
        else:
            assert n == 0, (nm, v, n); nc = npch = 0; red = c["CHEEK"]["red over the copy's"]; lev2 = c["CHEEK"]["level over the copy's"]
        cell[nm, v] = {"level": c["CHEEK"]["level over the copy's"], "red, all px": c["CHEEK"]["red over the copy's"], "red, clipped left out": red, "level, clipped left out": lev2, "clipped px, cheek": nc, "clipped px, patch": npch, "patch over cheek": c["patch over cheek"], "how": c["how"]}
        out["cells"][nm + ", " + v[0] + " " + v[1]] = cell[nm, v]
for v in VIEWS:
    L += ["", "%s, %s" % (v[0].upper(), "at rest" if v[1] == "rest" else "at the laugh"), "", "  row           level   red     clipped px      red,      P/C", "                        all px  cheek + patch   clipped", "                                                left out"]
    for st, nm in ROWS:
        c = cell[nm, v]
        L.append("  %-13s NOT HELD" % nm if c is None else "  %-13s %.3f   %.3f   %4d + %-8d %s     %.3f" % (nm, c["level"], c["red, all px"], c["clipped px, cheek"], c["clipped px, patch"], ("%.3f" % c["red, clipped left out"]) if c["clipped px, cheek"] + c["clipped px, patch"] else "same ", c["patch over cheek"]))
    L.append("  %-13s 1.000   1.000      (kept numbers)  1.000     %.3f" % ("the copy", PC3))
    h = [(nm, cell[nm, v]) for _, nm in ROWS if cell[nm, v] is not None]; o = {}
    for what, f in (("level", lambda c: abs(c["level"] - 1)), ("red, clipped left out", lambda c: abs(c["red, clipped left out"] - 1)), ("patch over cheek", lambda c: abs(c["patch over cheek"] - PC3))):
        s = sorted(h, key=lambda t: f(t[1])); o[what] = [(n, round(f(c), 3)) for n, c in s]
        L.append("  nearest on %-22s %s" % (what + ":", ";  ".join("%s off by %.3f" % (n, round(f(c), 3)) for n, c in s)))
    out["nearest"][v[0] + " " + v[1]] = o
if "NECK" in arg:
    N = json.load(open(arg["NECK"]))["my boxes, film at rest"]; L += ["", "WITH M (film at rest; from the three printed places): row, patch over cheek without M, with M"]; out["patch over cheek with M"] = {}
    for nm, o in N.items():
        a = [round(PC3 * o["PATCH"][k][0] / o["CHEEK"][k][0], 3) for k in ("level, red over the copy's by this sum, no M", "with M")]; out["patch over cheek with M"][nm] = a; L.append("  %-6s %.3f  %.3f" % (nm, *a))
if "FIT" in arg:
    z = np.load(arg["FIT"]); C0, C1, Y0, Y1 = [int(t) for t in z["box"]]; x0, y0, x1, y1 = [int(t) for t in arg["BOX"].split(",")]
    o = {"the fit's box in the still (x0, x1, y0, y1)": [C0, C1, Y0, Y1], "the named box": [x0, y0, x1, y1]}
    if x0 >= C0 and x1 <= C1 and y0 >= Y0 and y1 <= Y1:
        sl = (slice(y0 - Y0, y1 - Y0 + 1), slice(x0 - C0, x1 - C0 + 1)); s = z["samples"][sl] > 0; yy = z["y"][sl][s]; nz = z["nz"][sl][s]
        o.update({"px": int(s.size), "px the fit holds": int(s.sum())})
        if s.any(): o.update({"rest y least, median, most": [round(float(t), 4) for t in (yy.min(), np.median(yy), yy.max())], "px with rest y under -0.14": int((yy < -0.14).sum()), "px from -0.10 to -0.14": int(((yy <= -0.10) & (yy >= -0.14)).sum()), "normal z least, median, most": [round(float(t), 3) for t in (nz.min(), np.median(nz), nz.max())]})
    else: o["inside the fit"] = False
    out["the named box in my fit (film at rest)"] = o; L += ["", "THE NAMED BOX IN MY FIT: " + json.dumps(o)]
open(sys.argv[1], "w").write("\n".join(L) + "\n"); json.dump(out, open(sys.argv[2], "w"), indent=1); print("\n".join(L))
