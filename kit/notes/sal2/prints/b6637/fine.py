# B6637 (6): a finer measure of the net's lines: at each grid point on the head, the mean absolute difference of lightness between each pixel of the
# 9 x 9 block round it and the pixel 2 px to its right and 2 px below (the block's fine relief), averaged over the band's points.
import json, statistics as st
from PIL import Image
R=json.load(open("/dev/shm/b6622/o/read5.rough.n14.json"))
D=[("as it stands","/dev/shm/b6622/o/S5.rough.n14.asis.png"),("the head's normal map off","/dev/shm/b6637/o/S6.rough.n14.nonormal.png"),("the spot alone out","/dev/shm/b6637/o/S6.rough.n14.spotout.png"),("spot and bounce out (B6622)","/dev/shm/b6622/o/S5.rough.n14.lampout.png"),("flat part colours (B6622)","/dev/shm/b6622/o/S5.rough.n14.flat.png")]
for lab,lo,hi in [("crown band y 310 to 390",310,390),("brow band y 400 to 470",400,470)]:
    pts=[(h["x"],h["y"]) for h in R["hits"] if h.get("mesh") and h["mesh"].startswith("head|") and lo<=h["y"]<=hi]
    for w,f in D:
        im=Image.open(f).convert("L"); px=im.load(); v=[]
        for (x,y) in pts:
            s=0; n=0
            for dx in range(-4,5):
                for dy in range(-4,5):
                    s+=abs(px[x+dx,y+dy]-px[x+dx+2,y+dy])+abs(px[x+dx,y+dy]-px[x+dx,y+dy+2]); n+=2
            v.append(s/n)
        print(f"F {lab}, {len(pts)} points, {w}: fine relief mean {st.mean(v):.2f}, most {max(v):.1f}")
