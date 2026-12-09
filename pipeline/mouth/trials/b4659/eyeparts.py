#!/usr/bin/env python3
"""eyeparts.py <dir> <before> <after> : the lead's B4659. Reads eyebox.mjs's crops (lit, parts, dark; 480 by 270) of two head files and prints, for the
two boxes of tests/scene.sal.eyewhite-film.browser.test.ts (x 94..178, y 136..166 and x 305..382, y 135..165), by part: the px of each part before and after,
the px that changed part, the px that joined or left the row's count n (Lum > 110, sat < 0.40, Lum < 235 with the lamp on), and with the lamp out the
greatest Lum of each part, the px over the bar 35 and what they are, and the px whose lamp-out Lum moved. A print only."""
import sys, numpy as np
from PIL import Image
d, A, B = sys.argv[1:4]
def rd(n, k): return np.asarray(Image.open(f"{d}/{n}.{k}.png").convert("RGB")).astype(float)
# the page lays its own tone on the flat colours: the skin's flat blue comes out (0,0,220), the eyeballs' flat cyan (162,220,219), black stays black (read
# from the parts pictures' most common colours); no px of the mouth's parts 1 to 5 stands in this crop (its lower edge is above the mouth).
NAMES = {(0,0,220):"skin", (162,220,219):"eyeball", (0,0,0):"other mesh (cigar, room)"}
def part(p):
    out = np.full(p.shape[:2], "mixed (edge px)", dtype=object)
    for c, n in NAMES.items(): out[(np.abs(p - np.array(c)).sum(axis=2) < 12)] = n
    return out
def lum(p): return 0.2126*p[...,0] + 0.7152*p[...,1] + 0.0722*p[...,2]
def inrow(p):
    L = lum(p); mx = p.max(axis=2); mn = p.min(axis=2); sat = np.where(mx > 0, (mx - mn)/np.maximum(mx, 1), 0)
    return (L > 110) & (sat < 0.40) & (L < 235)
box = np.zeros((270, 480), bool); box[136:167, 94:179] = True; box[135:166, 305:383] = True
la, lb, pa, pb, da, db = rd(A,"lit"), rd(B,"lit"), part(rd(A,"parts")), part(rd(B,"parts")), lum(rd(A,"dark")), lum(rd(B,"dark"))
ra, rb = inrow(la) & box, inrow(lb) & box
kinds = sorted(set(pa[box]) | set(pb[box]))
print(f"px in the two boxes: {int(box.sum())}; before = {A}, after = {B}")
print("\n1. px of each part in the boxes (parts picture, flat colours)\n   part | before | after")
for k in kinds: print(f"   {k} | {int(((pa==k)&box).sum())} | {int(((pb==k)&box).sum())}")
ch = box & (pa != pb); print(f"   px whose part changed: {int(ch.sum())}")
from collections import Counter
for (x, y), n in Counter(zip(pa[ch], pb[ch])).most_common(): print(f"     {x} -> {y}: {n}")
print(f"\n2. the row's count n (lamp on): before {int(ra.sum())}, after {int(rb.sum())}")
for nm, m in (("joined", rb & ~ra), ("left", ra & ~rb)):
    print(f"   {nm}: {int(m.sum())} px")
    for (x, y), n in Counter(zip(pa[m], pb[m])).most_common(): print(f"     part before {x}, after {y}: {n}")
    ys, xs = np.nonzero(m)
    for y, x in list(zip(ys, xs))[:12]: print(f"       px ({x},{y}): Lum on {lum(la)[y,x]:.1f} -> {lum(lb)[y,x]:.1f}; rgb {la[y,x].astype(int).tolist()} -> {lb[y,x].astype(int).tolist()}")
dl = np.abs(lum(la) - lum(lb)); print(f"   px in the boxes whose lamp-on Lum differs by more than 2: {int((box&(dl>2)).sum())}, more than 8: {int((box&(dl>8)).sum())}; greatest {dl[box].max():.1f}")
for k in kinds:
    m = box & (pa == k) & (pb == k)
    if m.any(): print(f"     {k} (same part both): n {int(m.sum())}, lamp-on Lum mean {lum(la)[m].mean():.1f} -> {lum(lb)[m].mean():.1f}, px moved > 2: {int((dl[m]>2).sum())}, greatest step {dl[m].max():.1f}")
print(f"\n3. lamp out: greatest Lum in the boxes before {da[box].max():.1f}, after {db[box].max():.1f} (bar 35)\n   part (after) | n | greatest before | greatest after | px over 35 before | after")
for k in kinds:
    m = box & (pb == k)
    if m.any(): print(f"   {k} | {int(m.sum())} | {da[m].max():.1f} | {db[m].max():.1f} | {int((da[m]>35).sum())} | {int((db[m]>35).sum())}")
ov = box & ((db > 35) | (da > 35)); ys, xs = np.nonzero(ov)
print(f"   px over 35 in either: {int(ov.sum())}")
for y, x in zip(ys, xs): print(f"     px ({x},{y}): part {pa[y,x]} -> {pb[y,x]}; lamp-out Lum {da[y,x]:.1f} -> {db[y,x]:.1f}, rgb {rd(A,'dark')[y,x].astype(int).tolist()} -> {rd(B,'dark')[y,x].astype(int).tolist()}; lamp-on Lum {lum(la)[y,x]:.1f} -> {lum(lb)[y,x]:.1f}")
dd = np.abs(da - db); print(f"   px in the boxes whose lamp-out Lum differs by more than 1: {int((box&(dd>1)).sum())}, more than 2: {int((box&(dd>2)).sum())}; greatest {dd[box].max():.1f}")
for k in kinds:
    m = box & (pa == k) & (pb == k)
    if m.any(): print(f"     {k} (same part both): lamp-out Lum mean {da[m].mean():.2f} -> {db[m].mean():.2f}, px moved > 1: {int((dd[m]>1).sum())}, greatest step {dd[m].max():.1f}")
top = np.argsort(-(db*box).ravel())[:8]
print("   the 8 brightest lamp-out px after:")
for i in top:
    y, x = divmod(int(i), 480); print(f"     px ({x},{y}): part {pa[y,x]} -> {pb[y,x]}; lamp-out {da[y,x]:.1f} -> {db[y,x]:.1f}; lamp-on {lum(la)[y,x]:.1f} -> {lum(lb)[y,x]:.1f}")
whole = np.abs(rd(A,'lit') - rd(B,'lit')).max(axis=2); print(f"\n4. the whole crop (480 by 270), lamp on: px differing by more than 8 in a channel: {int((whole>8).sum())}, of them in the boxes {int(((whole>8)&box).sum())}; by part after:")
for k, n in Counter(pb[whole > 8]).most_common(): print(f"     {k}: {n}")
