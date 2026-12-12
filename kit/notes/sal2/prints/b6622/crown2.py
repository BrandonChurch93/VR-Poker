# B6622 (4), added after the pictures were seen (not forecast): the same lightness by two bands of the head's grid points.
import json, statistics as st
from PIL import Image
O="/dev/shm/b6622/o"; R=json.load(open(f"{O}/read5.rough.n14.json"))
for lab,lo,hi in [("the head's points y 400 to 470 (the brow band)",400,470),("the head's points y 310 to 390 (the crown)",310,390)]:
    pts=[(h["x"],h["y"]) for h in R["hits"] if h.get("mesh") and h["mesh"].startswith("head|") and lo<=h["y"]<=hi]
    for k in ["asis","lampout","flat"]:
        im=Image.open(f"{O}/S5.rough.n14.{k}.png").convert("RGB"); L=[sum(im.getpixel(p))/3 for p in pts]
        print(f"C2 {lab}, {len(pts)} points, {k}: mean {st.mean(L):.1f}, spread {st.pstdev(L):.1f}, least {min(L):.0f}, most {max(L):.0f}, over 200: {sum(l>200 for l in L)}, over 230: {sum(l>230 for l in L)}")
