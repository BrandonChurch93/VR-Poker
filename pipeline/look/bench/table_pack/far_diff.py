#!/usr/bin/env python3
"""B886: pixels that differ between pictures of the same name in two folders, or between a view and the same view
with one shape's shadow off inside one folder.
  python3 far_diff.py <before folder> <after folder> [--only room.v1,lean.die] [--beside <folder>]   (pictures of the same name)
  python3 far_diff.py --off <folder>                                                     (<view>.png against <view>.off.<shape>.png)
Prints one JSON line a pair: the picture, its size, the count of pixels that differ in any channel, the largest step
(0 to 255) in any channel, the counts over 1, 8 and 32, and the box of the pixels that differ (x0, y0, x1, y1).
--beside writes, for each pair that differs, the box (with 24 pixels round it, held to 900 across) before | after |
difference times 8 as a JPEG. Reads only the pictures."""
import json, os, sys
import numpy as np
from PIL import Image

a = sys.argv[1:]
flag = lambda name, d=None: a[a.index(name) + 1] if name in a else d

def pair(name, pa, pb, beside=None):
    A = np.asarray(Image.open(pa).convert("RGB")).astype(np.int16)
    B = np.asarray(Image.open(pb).convert("RGB")).astype(np.int16)
    if A.shape != B.shape:
        print(json.dumps({"picture": name, "error": f"sizes differ {A.shape} {B.shape}"})); return
    step = np.abs(A - B).max(axis=2)
    ys, xs = np.nonzero(step)
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    out = {"picture": name, "width": int(A.shape[1]), "height": int(A.shape[0]), "differ": int((step > 0).sum()), "largestStep": int(step.max()),
           "over1": int((step > 1).sum()), "over8": int((step > 8).sum()), "over32": int((step > 32).sum()), "box": box}
    print(json.dumps(out))
    if beside and box:
        os.makedirs(beside, exist_ok=True)
        x0, y0, x1, y1 = max(0, box[0] - 24), max(0, box[1] - 24), min(A.shape[1], box[2] + 24), min(A.shape[0], box[3] + 24)
        parts = [Image.fromarray(A[y0:y1, x0:x1].astype(np.uint8)), Image.fromarray(B[y0:y1, x0:x1].astype(np.uint8)),
                 Image.fromarray(np.clip(step[y0:y1, x0:x1] * 8, 0, 255).astype(np.uint8)).convert("RGB")]
        w = parts[0].width
        if w > 900: parts = [p.resize((900, max(1, round(p.height * 900 / w))), Image.LANCZOS) for p in parts]
        sheet = Image.new("RGB", (sum(p.width for p in parts) + 16, parts[0].height), "white")
        x = 0
        for p in parts: sheet.paste(p, (x, 0)); x += p.width + 8
        sheet.save(os.path.join(beside, name.replace("/", "_") + ".jpg"), quality=88)

if flag("--off"):
    d = flag("--off")
    for f in sorted(os.listdir(d)):
        if ".off." in f and f.endswith(".png"):
            view = f.split(".off.")[0]
            pair(f[:-4], os.path.join(d, view + ".png"), os.path.join(d, f), flag("--beside"))
else:
    before, after = a[0], a[1]
    only = flag("--only")
    for f in sorted(os.listdir(after)):
        if not f.endswith(".png") or ".off." in f or not os.path.exists(os.path.join(before, f)): continue
        if only and f[:-4] not in only.split(","): continue
        pair(f[:-4], os.path.join(before, f), os.path.join(after, f), flag("--beside"))
