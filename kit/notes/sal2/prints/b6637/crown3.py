# B6637 (6): the head's grid points' lightness in the five draws of the one tick (three of B6622, two of B6637), by the two bands; the five cuts side by side.
import json, statistics as st
from PIL import Image, ImageDraw, ImageFont
R=json.load(open("/dev/shm/b6622/o/read5.rough.n14.json"))
D=[("as it stands","/dev/shm/b6622/o/S5.rough.n14.asis.png"),("the head's normal map off","/dev/shm/b6637/o/S6.rough.n14.nonormal.png"),("the spot alone out","/dev/shm/b6637/o/S6.rough.n14.spotout.png"),("spot and bounce out (B6622)","/dev/shm/b6622/o/S5.rough.n14.lampout.png"),("flat part colours (B6622)","/dev/shm/b6622/o/S5.rough.n14.flat.png")]
S={w:Image.open(f).convert("RGB") for w,f in D}
for lab,lo,hi in [("crown band y 310 to 390",310,390),("brow band y 400 to 470",400,470)]:
    pts=[(h["x"],h["y"]) for h in R["hits"] if h.get("mesh") and h["mesh"].startswith("head|") and lo<=h["y"]<=hi]
    for w,_ in D:
        L=[sum(S[w].getpixel(p))/3 for p in pts]
        # the net's lines: how unlike a point is to its neighbours on the grid (mean absolute difference to the point 10 px to its right, both on the head)
        ps=set(pts); nb=[abs(sum(S[w].getpixel(p))/3-sum(S[w].getpixel((p[0]+10,p[1])))/3) for p in pts if (p[0]+10,p[1]) in ps]
        print(f"C3 {lab}, {len(pts)} points, {w}: mean {st.mean(L):.1f}, spread {st.pstdev(L):.1f}, most {max(L):.0f}, over 200: {sum(l>200 for l in L)}, over 230: {sum(l>230 for l in L)}; mean step to the next point {st.mean(nb):.1f}")
try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",15)
except Exception: font=ImageFont.load_default()
box=(480,280,800,600); cw,ch,band=320,320,26; W=cw*5+24; im=Image.new("RGB",(W,ch+band+30),(24,24,24)); d=ImageDraw.Draw(im)
d.text((6,6),"B6637 (6) trial picture, d13ae142, night 14, tick 29,480 (age +8), rough, the seat's eye: five draws of the one tick (cut x 480..800, y 280..600)",fill=(235,235,235),font=font)
for i,(w,_) in enumerate(D):
    x=i*(cw+6); d.text((x+6,32),w,fill=(255,225,140),font=font); im.paste(S[w].crop(box),(x,30+band))
out="/dev/shm/b6637/p/print.b6637-6.net.n14.png"; im.save(out,optimize=True); print(out, im.size)
