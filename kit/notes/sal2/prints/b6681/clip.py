# B6748 (1): the held stills (no new draw): in the strip's cut (400,240)-(860,680) of each cell, the skin-toned pixels (R > G > B, R - B > 30)
# lighter than 200: how many, their highest R, G, B, and how many stand at 255 in R, in G, in B; and the pixels of the cut at 250 or over in all three.
import sys
from PIL import Image
OD = {"standing d13ae142": "/dev/shm/b6568/o", "trial 1 072b96df": "/dev/shm/b6647/o1", "trial 2 a2d474ec": "/dev/shm/b6647/o2"}
box = (400, 240, 860, 680)
for night in (14, 27):
    for t, d in OD.items():
        for a in (-8, -4, 0, 4, 8):
            im = Image.open(f"{d}/S.rough.n{night}.age{a}.png").convert("RGB").crop(box); px = list(im.getdata())
            sk = [p for p in px if p[0] > p[1] > p[2] and p[0] - p[2] > 30 and sum(p) / 3 > 200]
            allsk = [p for p in px if p[0] > p[1] > p[2] and p[0] - p[2] > 30]
            w = sum(1 for p in px if min(p) >= 250)
            mx = [max((p[i] for p in sk), default=0) for i in range(3)]
            c = [sum(1 for p in sk if p[i] == 255) for i in range(3)]
            r250 = sum(1 for p in sk if p[0] >= 250)
            ml = max((sum(p) / 3 for p in sk), default=0)
            print(f"C night {night}, {t}, age {a:+d}: skin-toned px {len(allsk)}, of them lighter than 200: {len(sk)}; highest R {mx[0]} G {mx[1]} B {mx[2]}, highest mean {ml:.0f}; at 255: R {c[0]}, G {c[1]}, B {c[2]}; R at 250 or over: {r250}; px of the cut at 250 or over in all three: {w}")
