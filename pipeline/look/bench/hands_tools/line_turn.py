# The lines' way by 8 px cells of a still's box, by the picture's own structure (a structure tensor on the high-passed luma).
# Only cells that differ between the two mask stills are counted (the sleeve the tile touches). Prints the cells by their way
# and the neighbours that turn over 45 and 70 degrees. Use: line_turn.py x0,y0,x1,y1 <1 to print the cells|0> maskA.png,maskB.png still.png ...
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
box=[int(v) for v in sys.argv[1].split(',')]; show=sys.argv[2]=='1'
MA,MB=sys.argv[3].split(',')
_a=np.asarray(Image.open(MA).convert('RGB')).astype(float); _b=np.asarray(Image.open(MB).convert('RGB')).astype(float)
MASK=nd.uniform_filter((np.abs(_a-_b).max(axis=2)>2).astype(float),8)>0.5
for f in sys.argv[4:]:
    im=np.asarray(Image.open(f).convert('RGB')).astype(float)
    L=(0.2126*im[...,0]+0.7152*im[...,1]+0.0722*im[...,2])
    x0,y0,x1,y1=box; pad=8
    c=L[y0-pad:y1+pad,x0-pad:x1+pad]; hp=c-nd.gaussian_filter(c,3)
    gx=nd.sobel(hp,axis=1); gy=nd.sobel(hp,axis=0)
    Jxx=nd.uniform_filter(gx*gx,8); Jyy=nd.uniform_filter(gy*gy,8); Jxy=nd.uniform_filter(gx*gy,8)
    ang=0.5*np.arctan2(2*Jxy,Jxx-Jyy)  # the gradient's way; lines run across it
    line=np.degrees(ang)+90; line=(line+90)%180-90
    coh=np.sqrt((Jxx-Jyy)**2+4*Jxy**2)/(Jxx+Jyy+1e-9); en=Jxx+Jyy
    rows=[];
    for y in range(pad+4,c.shape[0]-pad,8):
        r=[]
        for x in range(pad+4,c.shape[1]-pad,8):
            ok=coh[y,x]>0.35 and en[y,x]>4 and MASK[y0-pad+y,x0-pad+x]
            r.append(line[y,x] if ok else None)
        rows.append(r)
    A=np.array([[np.nan if v is None else v for v in r] for r in rows])
    def d(a,b):
        t=np.abs(a-b); return np.minimum(t,180-t)
    dh=d(A[:,1:],A[:,:-1]); dv=d(A[1:,:],A[:-1,:])
    alld=np.concatenate([dh[~np.isnan(dh)],dv[~np.isnan(dv)]])
    n=int((~np.isnan(A)).sum())
    name=f.split('/')[-2]
    print(f"{name:>14}: cells read {n} of {A.size}; neighbours turning over 45 deg: {int((alld>45).sum())} of {alld.size}, over 70: {int((alld>70).sum())}; greatest {alld.max() if alld.size else float('nan'):.0f} deg")
    aa=np.abs(A[~np.isnan(A)]); print(f"{'':>14}  cells by the lines' way: within 12 deg of level {int((aa<=12).sum())}, 12 to 40 deg {int(((aa>12)&(aa<=40)).sum())}, 40 to 60 {int(((aa>40)&(aa<=60)).sum())}, over 60 {int((aa>60).sum())}")
    if show:
        for i,r in enumerate(rows):
            print(f"{i*8:3d}: "+' '.join('  --' if v is None else f"{v:4.0f}" for v in r)[:150])
