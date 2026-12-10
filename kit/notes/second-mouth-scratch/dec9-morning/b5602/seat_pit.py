# SCRATCH seat_pit.py (B5609 (3), no draw): the rough hold pit's 18 px (the page's box x 756 to 765, y 546 to 551 at 26.3 degrees) read on the stills held in /tmp/s107/st,
# and the same place on the still at 70 degrees (the seat's size): the box mapped about the picture's middle by tan(13.15 deg)/tan(35 deg).
import numpy as np, math, sys
from PIL import Image
D="/tmp/s107/st/"
def L(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def im(n): return np.asarray(Image.open(D+n).convert("RGB")).astype(float)
k=math.tan(math.radians(13.15))/math.tan(math.radians(35)); print("scale %.4f; 18 px close are %.2f px of area at 70 degrees"%(k,18*k*k))
for kind in ("base","cr2"):
    c=im(kind+"_rough_hold_seat26.3.png"); s=im(kind+"_rough_hold_seat70.png"); lc=L(c); ls=L(s)
    b=lc[546:552,756:766]; print(kind,"close box: px under Lum 40:",int((b<40).sum()),"least Lum %.1f"%b.min())
    # the box's corners at 70 degrees
    x0=800+(756-800)*k; x1=800+(766-800)*k; y0=450+(546-450)*k; y1=450+(552-450)*k
    print(kind,"box at 70 degrees: x %.1f to %.1f, y %.1f to %.1f"%(x0,x1,y0,y1))
    X0,X1,Y0,Y1=int(math.floor(x0)),int(math.ceil(x1)),int(math.floor(y0)),int(math.ceil(y1))
    w=ls[Y0-2:Y1+2,X0-2:X1+2]; print(kind,"Lum at 70 degrees, x %d to %d, y %d to %d:"%(X0-2,X1+1,Y0-2,Y1+1)); print(np.round(w).astype(int))
    bb=ls[Y0:Y1,X0:X1]; print(kind,"px under Lum 40 in the mapped box (x %d to %d, y %d to %d): %d; least Lum %.1f"%(X0,X1-1,Y0,Y1-1,int((bb<40).sum()),bb.min()))
# does the map hold: the close still shrunk by k against the 70 still, the mouth's region
c=Image.open(D+"base_rough_hold_seat26.3.png").convert("RGB"); W,H=c.size
sm=np.asarray(c.resize((round(W*k),round(H*k)),Image.BOX)).astype(float); s=im("base_rough_hold_seat70.png")
ox=800-sm.shape[1]/2; oy=450-sm.shape[0]/2; best=None
for dy in range(-3,4):
    for dx in range(-3,4):
        a=s[int(oy)+dy:int(oy)+dy+sm.shape[0],int(ox)+dx:int(ox)+dx+sm.shape[1]]; e=np.abs(L(a)-L(sm)).mean()
        if best is None or e<best[0]: best=(e,dx,dy)
print("map check: the close still shrunk lies on the 70 still with a mean Lum difference %.2f at shift %d, %d (0, 0 = the map holds; origin %.1f, %.1f)"%(best[0],best[1],best[2],ox,oy))
b=np.abs(im("base_rough_hold_seat70.png")-im("cr2_rough_hold_seat70.png")).max(axis=2); ys,xs=np.nonzero(b>8)
print("base against cr2 at 70 degrees: %d px differ by more than 8 in a channel"%len(xs), ("on x %d to %d, y %d to %d"%(xs.min(),xs.max(),ys.min(),ys.max())) if len(xs) else "")
b=np.abs(im("base_rough_hold_seat70.png")-im("twa_rough_hold_seat70x.png")).max(axis=2); print("base against its second draw: %d px differ"%int((b>0).sum()))
