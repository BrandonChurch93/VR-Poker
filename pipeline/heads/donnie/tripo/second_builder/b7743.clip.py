# B7743 3 (ii): the page's red read again with the clipped px LEFT OUT; a reading of kept px; it starts nothing and does not
# read the copy (its numbers are the kept ones of b7673_measure.reads.json). Pushed BEFORE it is run.
# Per still and per set (PATCH, CHEEK; the sets b7709.table.py rode to that still): px; px with a channel at 254 or over, and
# how many of them in red, green, blue; red over green over the copy's and the level over the copy's (b7735.table.py's own
# reading: means after the still's own tone taken to linear; level before tone) on ALL px and on the px LEFT after the
# clipped ones are taken out; and, a second way, with the px at 250 or over taken out (the edge of the clip).
# usage: python3 -B b7743.clip.py <fit.npz> <out.json> A=<A still> READS=<json> MASKS=<npz>[,<npz>] CELLS=<json: [name, still, mask key]>
import os, sys, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "b7610.driver.py")).read().split("\n")
exec("\n".join(src[13:41]))
p3 = json.load(open(arg["READS"]))["P3's own"]; MK = {}
for f in arg["MASKS"].split(","):
    z_ = np.load(f); MK.update({k: z_[k] for k in z_.files})
def rdg(px, k):
    if len(px) == 0: return None
    l = lin(px); mm = l.mean(0); pre = backl(l).mean(0)
    return [round(float(mm[0] / mm[1]) / p3[k]["red over green"], 3), round(float(pre @ W) / p3[k]["level"], 3)]
CE = json.load(open(arg["CELLS"])); BASE = next(((s, k) for n, s, k in CE if n == arg.get("BASE")), None)
out = {"what": "B7743 3 (ii): red and level over the copy's, all px and with the clipped px left out", "cells": []}
for name, still, key in json.load(open(arg["CELLS"])):
    S = rd(still); o = {"name": name, "still": still, "sets": key}
    for k in ("PATCH", "CHEEK"):
        px = S[MK[key + "." + k]]; c = (px >= 254).any(1); c2 = (px >= 250).any(1)
        o[k] = {"px": int(len(px)), "clipped (a channel at 254 or over)": int(c.sum()), "of them in red, green, blue": [int((px[:, i] >= 254).sum()) for i in range(3)],
                "all px: red, level": rdg(px, k), "clipped left out: red, level": rdg(px[~c], k), "px at 250 or over": int(c2.sum()), "250 or over left out: red, level": rdg(px[~c2], k)}
        print("%-22s %-5s px %5d  clipped %4d (r,g,b %s)  all: red %s level %s | left out: red %s level %s | 250+ out (%d px): %s" % (name, k, len(px), c.sum(), o[k]["of them in red, green, blue"], *o[k]["all px: red, level"], *(o[k]["clipped left out: red, level"] or ["-", "-"]), c2.sum(), o[k]["250 or over left out: red, level"]))
    # LIKE WITH LIKE (BASE=<name of the first cell>): where this still's sets are the base's own px (film at rest), the same
    # reading on the px of the box that do NOT clip in the BASE still: one set of px for every state.
    if "BASE" in arg and BASE is not None and all((MK[key + "." + k] == MK[BASE[1] + "." + k]).all() for k in ("PATCH", "CHEEK")):
        Sb = rd(BASE[0]); o["on the px the base does not clip"] = {}
        for k in ("PATCH", "CHEEK"):
            keep = ~(Sb[MK[key + "." + k]] >= 254).any(1); o["on the px the base does not clip"][k] = {"px": int(keep.sum()), "red, level": rdg(S[MK[key + "." + k]][keep], k)}
        print("%-22s on the %d cheek px the base does not clip: red %s level %s" % (name, o["on the px the base does not clip"]["CHEEK"]["px"], *o["on the px the base does not clip"]["CHEEK"]["red, level"]))
    out["cells"].append(o)
json.dump(out, open(fout, "w"), indent=1)
