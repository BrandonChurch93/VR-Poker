# B6748 (1), the head's band alone: full-frame rows y 300 to 480, x 400 to 860 (the hold stands at y 561 to 609 in these cells, under the band).
from PIL import Image
OD = {"standing d13ae142": "/dev/shm/b6568/o", "trial 1 072b96df": "/dev/shm/b6647/o1", "trial 2 a2d474ec": "/dev/shm/b6647/o2"}
for night in (14, 27):
    for t, d in OD.items():
        o = []
        for a in (-8, -4, 0, 4, 8):
            im = Image.open(f"{d}/S.rough.n{night}.age{a}.png").convert("RGB").crop((400, 300, 860, 480)); px = list(im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata())
            sk = [p for p in px if p[0] > p[1] > p[2] and p[0] - p[2] > 30]
            o.append(f"{a:+d}: skin {len(sk)}, over 200: {sum(1 for p in sk if sum(p)/3 > 200)}, R at 255: {sum(1 for p in sk if p[0] == 255)}, G most {max(p[1] for p in sk)}, B most {max(p[2] for p in sk)}")
        print(f"H night {night}, {t}: " + " | ".join(o))
