# SCRATCH seat_read.py (B5768, a read, no bar): the trial ps1's five stills (/tmp/s113/st) against the base's of the same frames (/tmp/s104/sheet/st, film 1b847a62 on bcbbbe7c):
# px that differ by more than Lum 8 in each frame; and at the hold at 70 degrees the pit boxes mapped about the picture's middle by tan(13.15)/tan(35), as seat_pit_film.py maps them.
import numpy as np, math
from PIL import Image
A="/tmp/s104/sheet/st/"; T="/tmp/s113/st/"
def L(p): return np.asarray(Image.open(p).convert("RGB")).astype(float) @ np.array([0.2126,0.7152,0.0722])
for fr in ("laugh_seat26.3","laugh_seat70","hold_seat26.3","hold_seat70","spoken_seat26.3"):
    b=L(A+"base_film_%s.png"%fr); t=L(T+"ps1_film_%s.png"%fr); d=t-b
    for thr in (8,4):
        ch=np.abs(d)>thr; ys,xs=np.nonzero(ch)
        if len(ys)==0: print("%s: px differing by more than Lum %d: 0"%(fr,thr)); continue
        mid=(xs.min()+xs.max())/2; r=xs>mid; l=~r
        def side(m): return "%d px (x %d to %d, y %d to %d; lighter %d, darker %d; greatest change %.1f, least %.1f, signed)"%(m.sum(),xs[m].min(),xs[m].max(),ys[m].min(),ys[m].max(),(d[ys[m],xs[m]]>0).sum(),(d[ys[m],xs[m]]<0).sum(),d[ys[m],xs[m]].max(),d[ys[m],xs[m]].min()) if m.any() else "0 px"
        print("%s: px differing by more than Lum %d: %d of %d; the picture's right group %s; the left group %s"%(fr,thr,ch.sum(),ch.size,side(r),side(l)))
    if fr=="hold_seat70":
        k=math.tan(math.radians(13.15))/math.tan(math.radians(35))
        for side,(x0,y0,x1,y1) in {"right":(906,540,916,546),"left":(759,545,769,551)}.items():
            a,c,e,f=int(math.floor(800+(x0-800)*k)),int(math.ceil(800+(x1-800)*k)),int(math.floor(450+(y0-450)*k)),int(math.ceil(450+(y1-450)*k))
            bb=b[e:f,a:c]; tt=t[e:f,a:c]
            print("   hold at 70 degrees, %s: whole px x %d to %d, y %d to %d: under Lum 40 base %d of %d (least %.1f), ps1 %d of %d (least %.1f)"%(side,a,c-1,e,f-1,(bb<40).sum(),bb.size,bb.min(),(tt<40).sum(),tt.size,tt.min()))
            print("   base:"); print(np.round(b[e-2:f+2,a-2:c+2]).astype(int)); print("   ps1:"); print(np.round(t[e-2:f+2,a-2:c+2]).astype(int))
