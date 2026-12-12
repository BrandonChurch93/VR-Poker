# B6622 (4): the crown's lightness in the three draws, at the grid points whose ray met the head's mesh above y 400 px; and the three cuts side by side.
import json, statistics as st
from PIL import Image, ImageDraw, ImageFont
O="/dev/shm/b6622/o"; R=json.load(open(f"{O}/read5.rough.n14.json"))
pts=[(h["x"],h["y"]) for h in R["hits"] if h.get("mesh") and h["mesh"].startswith("head|") and h["y"]<400]
allhead=[(h["x"],h["y"]) for h in R["hits"] if h.get("mesh") and h["mesh"].startswith("head|")]
print(f"C grid points on the head's mesh {len(allhead)} (y {min(y for _,y in allhead)}..{max(y for _,y in allhead)}, x {min(x for x,_ in allhead)}..{max(x for x,_ in allhead)}); the crown's points (y under 400) {len(pts)}")
names=[("asis","as it stands"),("lampout","the lamp out"),("flat","flat part colours")]; S={}
for k,w in names:
    im=Image.open(f"{O}/S5.rough.n14.{k}.png").convert("RGB"); S[k]=im
    L=[sum(im.getpixel(p))/3 for p in pts]; rgb=[tuple(round(st.mean(im.getpixel(p)[c] for p in pts)) for c in range(3))]
    whole=[sum(im.getpixel((x,y)))/3 for x in range(0,1280,16) for y in range(0,960,16)]
    print(f"C {w}: crown's lightness mean {st.mean(L):.1f}, spread {st.pstdev(L):.1f}, least {min(L):.0f}, most {max(L):.0f}; points over 230: {sum(l>230 for l in L)} of {len(L)} ({100*sum(l>230 for l in L)/len(L):.1f} per cent); over 250: {sum(l>250 for l in L)}; mean colour {rgb[0]}; the whole picture's mean lightness {st.mean(whole):.1f}")
try: font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",15)
except Exception: font=ImageFont.load_default()
box=(400,240,860,680); cw,ch,band=460,440,44; W=cw*3+12; im=Image.new("RGB",(W,ch+band+30),(24,24,24)); d=ImageDraw.Draw(im)
d.text((6,6),"B6622 (4) trial picture, d13ae142, night 14, tick 29,480 (age +8), rough, the seat's eye: three draws of the one tick",fill=(235,235,235),font=font)
for i,(k,w) in enumerate(names):
    x=i*(cw+6); d.text((x+6,34),w,fill=(255,225,140),font=font); im.paste(S[k].crop(box),(x,30+band))
out="/dev/shm/b6622/p/print.b6622-4.crown.n14.png"; im.save(out,optimize=True); print(out, im.size)
