#!/usr/bin/env python3
"""The packer's pair, measured (the lead's ruling B658, Dec 5, 2026).
  python3 pipeline/look/bench/table_pack/diff_pair.py <before.png> <after.png> [--beside out.jpg] [--crop x,y,w,h --times 3]
Prints one JSON line: the pictures' size, the count of pixels that differ in any channel, the largest step
(0 to 255) in any channel, the counts over 1, 2, 4, 8, 16 and 32, and the mean step. --beside writes before | after |
difference (the largest channel's step times 8, white on black) side by side as a JPEG; --crop cuts the same box
out of both first and --times draws it enlarged with nearest pixels. Reads only the two pictures."""
import json, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
flag = lambda name, d=None: a[a.index(name) + 1] if name in a else d
before, after = Image.open(a[0]).convert("RGB"), Image.open(a[1]).convert("RGB")
if flag("--crop"):
    x, y, w, h = map(int, flag("--crop").split(","))
    before, after = before.crop((x, y, x + w, y + h)), after.crop((x, y, x + w, y + h))
A, B = np.asarray(before).astype(np.int16), np.asarray(after).astype(np.int16)
if A.shape != B.shape:
    sys.exit(f"sizes differ: {A.shape} and {B.shape}")
step = np.abs(A - B).max(axis=2)
out = {"before": a[0], "after": a[1], "crop": flag("--crop"), "width": int(A.shape[1]), "height": int(A.shape[0]), "pixels": int(step.size),
       "differ": int((step > 0).sum()), "largestStep": int(step.max()), "meanStep": round(float(step.mean()), 4),
       **{f"over{n}": int((step > n).sum()) for n in (1, 2, 4, 8, 16, 32)}}
print(json.dumps(out))
if flag("--beside"):
    t = int(flag("--times", "1"))
    d = Image.fromarray(np.clip(step * 8, 0, 255).astype(np.uint8)).convert("RGB")
    parts = [p.resize((p.width * t, p.height * t), Image.NEAREST) for p in (before, after, d)]
    sheet = Image.new("RGB", (sum(p.width for p in parts) + 8 * 2, parts[0].height), "white")
    x = 0
    for p in parts:
        sheet.paste(p, (x, 0)); x += p.width + 8
    sheet.save(flag("--beside"), quality=92)
