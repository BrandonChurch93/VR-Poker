# SCRATCH pr1_beside.py: pr1's rough stills against the base's rough stills, the five frames. No bar. Lum = 0.2126 R + 0.7152 G + 0.0722 B of the PNG's 8-bit values.
import numpy as np
from PIL import Image
A="/tmp/s107/st/"; T="/tmp/s113/str/"; w=np.array([0.2126,0.7152,0.0722])
def L(p): return np.asarray(Image.open(p).convert("RGB")).astype(float)@w
for fr in ("hold_seat26.3","hold_seat70","laugh_seat26.3","laugh_seat70","spoken_seat26.3"):
    b=L(A+"base_rough_%s.png"%fr); t=L(T+"pr1_rough_%s.png"%fr); d=t-b
    ch=np.abs(d)>8; ys,xs=np.nonzero(ch)
    print(fr, "px differing by more than Lum 8:", int(ch.sum()))
    if not ch.any(): continue
    y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7
    up=d[ch]>0; print("  x %d to %d, y %d to %d; lighter %d (trial Lum %.1f to %.1f, median %.1f; largest rise %.1f); darker %d (largest fall %.1f)"%(xs.min(),xs.max(),ys.min(),ys.max(),up.sum(),t[ch][up].min(),t[ch][up].max(),np.median(t[ch][up]),d.max(),(~up).sum(),d.min()))
    wb=b[y0:y1,x0:x1]; wt=t[y0:y1,x0:x1]
    print("  window x %d to %d, y %d to %d: least Lum base %.1f, trial %.1f; px under Lum 25: base %d, trial %d; under Lum 40: base %d, trial %d"%(x0,x1-1,y0,y1-1,wb.min(),wt.min(),(wb<25).sum(),(wt<25).sum(),(wb<40).sum(),(wt<40).sum()))
    new=[(x,y) for y,x in zip(*np.nonzero((t<25)&(b>=25))) if y0<=y<y1 and x0<=x<x1]
    print("  px under Lum 25 on the trial and not on the base: %d:"%len(new), "; ".join("(%d,%d) %.1f, base %.1f"%(x,y,t[y,x],b[y,x]) for x,y in new[:12]))
