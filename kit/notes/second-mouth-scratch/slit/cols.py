# SCRATCH: columns of the close cell (box 642,443,962,661) with no tooth-coloured px in the upper row's band, per still
import sys,numpy as np
from PIL import Image
def cols(p):
    a=np.asarray(Image.open(p).convert('RGB').crop((642,443,962,661))).astype(float)/255
    lum=a@np.array([0.2126,0.7152,0.0722]); sat=(a.max(2)-a.min(2))/(a.max(2)+1e-6)
    tooth=(lum>0.55)&(sat<0.30)
    ys,xs=np.nonzero(tooth); 
    if not len(xs): return None
    x0,x1=xs.min(),xs.max(); n=tooth.sum(0)
    # the upper row: tooth px in the upper half of the tooth px's rows
    ymid=(ys.min()+ys.max())//2; up=tooth[:ymid+1].sum(0)
    runs=[]; x=x0
    while x<=x1:
        if up[x]==0:
            s=x
            while x<=x1 and up[x]==0: x+=1
            runs.append((s,x-s))
        else: x+=1
    return dict(span=(int(x0),int(x1)),toothPx=int(tooth.sum()),upperPx=int(up.sum()),emptyRuns=[(int(s),int(w)) for s,w in runs if w<=12], rowLum=float(lum[tooth].mean()))
for p in sys.argv[1:]: print(p.split('/')[-1], cols(p))
