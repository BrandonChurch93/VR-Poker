# SCRATCH seat_pit_film.py (B5674 (2), a read, no draw): the film hold pits' boxes (the page's, at 26.3 degrees) read on the stills held in
# /tmp/s104/sheet/st (film 1b847a62 on bcbbbe7cec31), and the same places on the still at 70 degrees: boxes mapped about the picture's middle by tan(13.15)/tan(35).
import numpy as np, math
from PIL import Image
D="/tmp/s104/sheet/st/"
def L(a): return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
def im(n): return np.asarray(Image.open(D+n).convert("RGB")).astype(float)
k=math.tan(math.radians(13.15))/math.tan(math.radians(35)); print("scale %.4f"%k)
B={"right":(906,540,916,546),"left":(759,545,769,551)}
for kind in ("base","cf1"):
    lc=L(im(kind+"_film_hold_seat26.3.png")); ls=L(im(kind+"_film_hold_seat70.png"))
    for side,(x0,y0,x1,y1) in B.items():
        b=lc[y0:y1,x0:x1]; n=int((b<40).sum())
        X0=800+(x0-800)*k; X1=800+(x1-800)*k; Y0=450+(y0-450)*k; Y1=450+(y1-450)*k
        a,c,d,e=int(math.floor(X0)),int(math.ceil(X1)),int(math.floor(Y0)),int(math.ceil(Y1)); bb=ls[d:e,a:c]
        print("%s %s: close box px under Lum 40: %d (least %.1f); %d px close are %.2f px of area at 70 degrees; mapped box x %.1f to %.1f, y %.1f to %.1f; whole px x %d to %d, y %d to %d: under Lum 40: %d of %d, least %.1f"%(kind,side,n,b.min(),n,n*k*k,X0,X1,Y0,Y1,a,c-1,d,e-1,int((bb<40).sum()),bb.size,bb.min()))
        print(np.round(ls[d-1:e+1,a-1:c+1]).astype(int))
c=Image.open(D+"base_film_hold_seat26.3.png").convert("RGB"); W,H=c.size
sm=np.asarray(c.resize((round(W*k),round(H*k)),Image.BOX)).astype(float); s=im("base_film_hold_seat70.png"); ox=800-sm.shape[1]/2; oy=450-sm.shape[0]/2; best=None
for dy in range(-3,4):
    for dx in range(-3,4):
        a=s[int(oy)+dy:int(oy)+dy+sm.shape[0],int(ox)+dx:int(ox)+dx+sm.shape[1]]; e=np.abs(L(a)-L(sm)).mean()
        if best is None or e<best[0]: best=(e,dx,dy)
print("map check: the close still shrunk lies on the 70 still with a mean Lum difference %.2f at shift %d, %d"%best)
# the dark piece each pit is part of at 70 degrees: px under Lum 40 hanging together with the mapped box's dark px
from collections import deque
ls=L(im("base_film_hold_seat70.png")); dk=ls<40
for side,(x0,y0,x1,y1) in B.items():
    a,c,d,e=int(math.floor(800+(x0-800)*k)),int(math.ceil(800+(x1-800)*k)),int(math.floor(450+(y0-450)*k)),int(math.ceil(450+(y1-450)*k))
    seeds=[(y,x) for y in range(d,e) for x in range(a,c) if dk[y,x]]; seen=set(seeds); q=deque(seeds)
    while q:
        y,x=q.popleft()
        for yy,xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
            if 0<=yy<900 and 0<=xx<1600 and dk[yy,xx] and (yy,xx) not in seen: seen.add((yy,xx)); q.append((yy,xx))
    print("base %s at 70 degrees: the box's dark px hang together with %d px under Lum 40"%(side,len(seen)), ("on x %d to %d, y %d to %d"%(min(p[1] for p in seen),max(p[1] for p in seen),min(p[0] for p in seen),max(p[0] for p in seen))) if seen else "")
