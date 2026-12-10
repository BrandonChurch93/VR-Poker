import sys, hashlib
from PIL import Image, ImageChops
tier = sys.argv[1]
names = ["seat_rest","sal_3x_rest","vince_3x_rest","donnie_3x_rest","sal_3x_laugh","vince_3x_laugh","donnie_3x_laugh"]
for n in names:
    a = f"/tmp/stills_b5802/bfa3d3fa/{n}_{tier}.png"; b = f"/tmp/stills_b5802/1713e7ab/{n}_{tier}.png"
    ia = Image.open(a).convert("RGBA"); ib = Image.open(b).convert("RGBA")
    if ia.size != ib.size:
        print(n, tier, "sizes differ", ia.size, ib.size); continue
    d = ImageChops.difference(ia, ib)
    # a px differs when any of its four channels differs
    data = list(d.get_flattened_data())
    px = sum(1 for p in data if p != (0,0,0,0))
    mx = max(max(p) for p in data) if px else 0
    bb = d.convert("RGB").getbbox()
    sa = hashlib.sha256(open(a,'rb').read()).hexdigest()[:12]; sb = hashlib.sha256(open(b,'rb').read()).hexdigest()[:12]
    print(f"{n}_{tier}.png  {ia.size[0]}x{ia.size[1]}  px that differ {px} of {ia.size[0]*ia.size[1]}  greatest channel step {mx}  box {bb}  sha256 bfa {sa} 1713 {sb}")
