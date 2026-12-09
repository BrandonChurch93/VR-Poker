import sys, json, numpy as np
from PIL import Image
from collections import Counter
tier, tick = sys.argv[1], sys.argv[2]
rows = {r["id"]: r for r in json.load(open(f"/dev/shm/edge/ids.{tier}.{tick}.json"))}
ids = None; unsure = None
for b in range(8):
    P = np.asarray(Image.open(f"/dev/shm/edge/ids.{tier}.{tick}.bit{b}.png").convert("RGB")).astype(int).max(-1)
    if ids is None: ids = np.zeros(P.shape, int); unsure = np.zeros(P.shape, bool)
    ids |= (P > 127).astype(int) << b
    unsure |= (P > 40) & (P < 215)
print(f"px between dark and bright in some plane (edges, blends): {unsure.sum()} of {unsure.size}")
np.save(f"/dev/shm/edge/ids.{tier}.{tick}.npy", ids)
for name, (x0, x1, y0, y1) in {"h3": (1100, 1280, 650, 764), "h4": (12, 78, 678, 740)}.items():
    I = ids[y0:y1 + 1, x0:x1 + 1]; U = unsure[y0:y1 + 1, x0:x1 + 1]
    c = Counter(I[~U].tolist()); tot = I.size
    print(f"{name} box x {x0}-{x1} y {y0}-{y1}: {tot} px; unsure {U.sum()}")
    for q, n in c.most_common(7):
        ys, xs = np.where((I == q) & ~U)
        print(f"   {n:6d} px ({100 * n / tot:5.1f}%) id {q}: {rows[q]['path'] if q in rows else 'NO MESH (nothing drawn there)'} | mat {rows[q]['was'] if q in rows else ''} | x {xs.min() + x0}-{xs.max() + x0} y {ys.min() + y0}-{ys.max() + y0}")
