#!/usr/bin/env python3
# tongue.py: B5362 (4)(b), the rows seen first (a read; no draw, no build): the tongue's px at the widest speech on the rough tier (ad91a0d7's fresh
# still of 1:58 PM and cells.py's sub-px): how grey they are and which rows of the head's draw carry the grey ones.
import numpy as np, json, struct
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location("s4", "/dev/shm/mi/roof/sum4.py"); s = importlib.util.module_from_spec(spec); spec.loader.exec_module(s)
for p, pn in (("wide", "the widest speech"), ("laugh", "the laugh's peak")):
    d = s.POSE[p]; x0, y0, x1, y1 = d["box"]; sh = d["sh"]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; top = sh[:, :, 7:10].argmax(2) + 7; tg = op & (top == 8); A = d["A"]
    mx = A.max(2); mn = A.min(2); sat = (mx - mn) / np.maximum(mx, 1); L = A @ s.W; grey = tg & (sat < 0.25)
    print(f"{pn}, rough, ad91a0d7: the tongue's px {int(tg.sum())}; lit middle colour {tuple(int(v) for v in np.median(A[tg], 0))}, middle luma {np.median(L[tg]):.1f}; px with (greatest - least channel) / greatest under 0.25 ('grey'): {int(grey.sum())}" + (f", x {x0 + np.where(grey)[1].min()}..{x0 + np.where(grey)[1].max()}, y {y0 + np.where(grey)[0].min()}..{y0 + np.where(grey)[0].max()}, their middle colour {tuple(int(v) for v in np.median(A[grey], 0))}; the other tongue px' middle colour {tuple(int(v) for v in np.median(A[tg & ~grey], 0))}" if grey.any() else ""))
    if not grey.any(): continue
    k8 = d["C"][:, 2] == 8; g = grey[d["yy"], d["xx"]] & k8; w = {}
    for i in range(3):
        for r, q in zip(d["rows"][g, i], d["wq"][g, i]): w[r] = w.get(r, 0) + q
    tot = sum(w.values()); print("  the rows that carry the grey px (2 percent or more of the weight), with their stored colour and rest place (x, y, z mm): " + "; ".join(f"row {r} {q / tot * 100:.1f} ({int(s.CA[r][0])}, {int(s.CA[r][1])}, {int(s.CA[r][2])}) at ({s.P[r][0] * 1000:.0f}, {s.P[r][1] * 1000:.0f}, {s.P[r][2] * 1000:.0f})" for r, q in sorted(w.items(), key=lambda t: -t[1]) if q / tot >= 0.02))
    g2 = (tg & ~grey)[d["yy"], d["xx"]] & k8; w = {}
    for i in range(3):
        for r, q in zip(d["rows"][g2, i], d["wq"][g2, i]): w[r] = w.get(r, 0) + q
    tot = sum(w.values()); print("  the rows that carry the other tongue px (4 percent or more): " + "; ".join(f"row {r} {q / tot * 100:.1f} ({int(s.CA[r][0])}, {int(s.CA[r][1])}, {int(s.CA[r][2])})" for r, q in sorted(w.items(), key=lambda t: -t[1]) if q / tot >= 0.04))
    tx = d["tex"][g]; print(f"  the texel under the grey px' sub-px (linear, middle): ({np.median(tx[:, 0]):.3f}, {np.median(tx[:, 1]):.3f}, {np.median(tx[:, 2]):.3f}); under the others': ({np.median(d['tex'][g2][:, 0]):.3f}, {np.median(d['tex'][g2][:, 1]):.3f}, {np.median(d['tex'][g2][:, 2]):.3f})")
