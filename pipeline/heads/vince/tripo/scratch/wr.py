# wr.py <front picture 1200x896 in frame A> : along vertical columns over each eye, the darkest row between given z's and the skin beside it (sRGB means, 5 px wide)
import sys, numpy as np
from PIL import Image
def lin(c): c=c/255.0; return np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
im=np.asarray(Image.open(sys.argv[1]).convert('RGB'),float)[:, :1200]
s=0.612
def px(x,z): return 600+(x-0.2)/s, 448-(z+38.666)/s
def col(x,z0,z1):
    cx,_=px(x,0); y0=int(px(0,z1)[1]); y1=int(px(0,z0)[1]); cx=int(round(cx))
    strip=im[y0:y1,cx-2:cx+3].mean(1); Y=(lin(strip)*[0.2126,0.7152,0.0722]).sum(1)
    k=Y.argmin(); return y0+k, strip[k].round(1), Y[k], strip, Y, y0
for nm,x,z0,z1 in (('L lid crease',50,14,36),('L bag crease',55,-40,-18),('R lid crease',-52,12,34),('R bag crease',-52,-42,-20),('L lid crease outer',72,8,30),('R lid crease outer',-74,6,28)):
    r,rgb,Ymin,strip,Y,y0=col(x,z0,z1)
    z=-(r-448)*s-38.666
    # skin beside: brightest 5-row mean within 8 mm either side
    k=r-y0; a=max(0,k-13); b=min(len(Y),k+14)
    up=Y[a:k].max() if k>a else float('nan'); dn=Y[k+1:b].max() if b>k+1 else float('nan')
    print(f'{nm:20s} x {x:4d} darkest at z {z:+.1f} rgb {rgb} Y {Ymin:.3f}  over skin above {Ymin/up:.2f} below {Ymin/dn:.2f}')
