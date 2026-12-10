#!/usr/bin/env python3
"""cells3.py (b5700/WORDS_3.md's check before the sheet): for each of the two views, the px that differ between the trial's still (VT95r) and the base's (the
carried rough): over the whole still and within the sheet's cell; the greatest step of 255; the box of the px that differ within the cell. No sheet, no lot."""
import hashlib, numpy as np
from PIL import Image
LIT = '/dev/shm/mi/lit'; FN = 'vince_rough_cam_aaWidest.png'
for nm, a, b, box in (("close (13.3 degrees)", 'lmB_r13', 'k3_c13', (310, 240, 1030, 690)), ("from the seat (70 degrees)", 'lmB_r70', 'k3_c70', (525, 303, 765, 453))):
    pa, pb = f'{LIT}/{a}/{FN}', f'{LIT}/{b}/{FN}'; A = np.asarray(Image.open(pa).convert('RGB')).astype(int); B = np.asarray(Image.open(pb).convert('RGB')).astype(int); d = np.abs(A - B).max(2); c = d[box[1]:box[3], box[0]:box[2]]
    s = f"the widest speech, {nm}: the trial {a} sha256 {hashlib.sha256(open(pa, 'rb').read()).hexdigest()[:16]}, the base {b} sha256 {hashlib.sha256(open(pb, 'rb').read()).hexdigest()[:16]}; px that differ: the whole still {int((d > 0).sum())}, the cell (x {box[0]}..{box[2] - 1}, y {box[1]}..{box[3] - 1}) {int((c > 0).sum())}; by over 2 of 255 in the cell {int((c > 2).sum())}; the greatest step in the cell {int(c.max())}"
    if (c > 0).any(): ys, xs = np.where(c > 0); s += f"; they lie in x {xs.min() + box[0]}..{xs.max() + box[0]}, y {ys.min() + box[1]}..{ys.max() + box[1]}"
    print(s)
# Part 2: why (by the files alone): which arrays of the head's shape differ between the two files, and whether the widest speech's posed places differ.
import sys
sys.path.insert(0, "/dev/shm/mi/vh2")
import mouth_read as M
VT = "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"; CA = "/dev/shm/mi/vt95/ctl/vince-head.rough.glb"; ga, gb = M.load(VT), M.load(CA)
def head(g):
    j = g["json"]; nd = [n for n in j["nodes"] if n.get("name") == "head"][0]; me = j["meshes"][nd["mesh"]]; return me["primitives"][0], me.get("extras", {}).get("targetNames", [])
(pa_, na), (pb_, nb) = head(ga), head(gb); print(f"the head's shape in the two files: the same list of arrays {sorted(pa_['attributes']) == sorted(pb_['attributes'])}; shapes (morph targets) {len(pa_.get('targets', []))} and {len(pb_.get('targets', []))}, the same names {na == nb}")
for k in sorted(pa_["attributes"]):
    x, y = ga["acc"](pa_["attributes"][k]), gb["acc"](pb_["attributes"][k]); same = x.shape == y.shape and bool((x == y).all()); print(f"   {k}: " + ("the same" if same else f"NOT the same: {int((x != y).any(1).sum()) if x.shape == y.shape else 'another size'} rows differ"))
dif = []
for i, (ta, tb) in enumerate(zip(pa_.get("targets", []), pb_.get("targets", []))):
    for k in sorted(ta):
        x, y = ga["acc"](ta[k]), gb["acc"](tb[k])
        if x.shape != y.shape or not (x == y).all(): dif.append(f"{na[i] if i < len(na) else i} {k}: {int((x != y).any(1).sum()) if x.shape == y.shape else 'another size'} rows, the greatest step {float(np.abs(x.astype(float) - y.astype(float)).max()) * 1000:.3f} mm" if k == "POSITION" else f"{na[i] if i < len(na) else i} {k}: {int((x != y).any(1).sum())} rows")
print(f"   shapes that differ: {len(dif)}" + "".join("\n      " + s for s in dif[:40]))
w = {"viseme_aa": 1.0, "jawOpen": 0.749}; Pa, Pb = M.posed(ga, w), M.posed(gb, w); print(f"   the widest speech (viseme_aa 1, jawOpen 0.749) posed by the files: rows whose place differs {int((Pa != Pb).any(1).sum())} of {len(Pa)}; the greatest step {float(np.abs(Pa - Pb).max()) * 1000:.4f} mm")
