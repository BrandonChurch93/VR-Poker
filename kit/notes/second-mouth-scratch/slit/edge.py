# SCRATCH edge.py <png> x0 y0 x1 y1 [lumfloor]: the upper row's top line and lower edge by column in a mouth crop; side teeth's height against the middle's; the lower edge's rise
import sys,numpy as np
from PIL import Image
def read(p,box,floor=100.0,inner=None,verbose=False):
    a=np.asarray(Image.open(p).convert('RGB').crop(box)).astype(float); lum=a@np.array([0.2126,0.7152,0.0722])
    tooth=(lum>floor)&(a[:,:,1]>0.72*a[:,:,0])&(a[:,:,2]>0.45*a[:,:,0])
    H,W=tooth.shape
    if inner:
        m=np.zeros_like(tooth); m[inner[1]:inner[3],inner[0]:inner[2]]=True; tooth&=m
    # the upper row: the biggest joined run of columns whose first tooth run starts above the crop's middle
    ys,xs=np.nonzero(tooth); 
    cols={}
    for x in range(W):
        col=np.nonzero(tooth[:,x])[0]
        if not len(col): continue
        # longest run starting in the upper part
        runs=[]; s=col[0]; pr=col[0]
        for y in list(col[1:])+[10**6]:
            if y!=pr+1: runs.append((s,pr)); s=y
            pr=y
        runs=[r for r in runs if r[1]-r[0]+1>=3]
        if not runs: continue
        r=runs[0]; cols[x]=r
    xs=sorted(cols)
    # the longest stretch of columns with gaps of up to 6 bridged
    st=[]
    for x in xs:
        if st and x-st[-1][1]<=7: st[-1][1]=x
        else: st.append([x,x])
    a0,a1=max(st,key=lambda r:r[1]-r[0]); xs=[x for x in xs if a0<=x<=a1]; n=a1-a0+1
    top=np.array([cols[x][0] for x in xs]); bot=np.array([cols[x][1] for x in xs]); xa=np.array(xs)
    def band(f0,f1):
        m=(xa>=a0+f0*n)&(xa<a0+f1*n); return float(np.median(bot[m]-top[m]+1)), float(np.median(bot[m])), float(np.median(top[m])), float(lum[:, :][0,0])
    L=band(0.0,0.15); M=band(0.4,0.6); R=band(0.85,1.0)
    out=dict(x0=a0,x1=a1,width=n,cols=len(xs),leftTall=L[0],midTall=M[0],rightTall=R[0],leftShare=L[0]/M[0],rightShare=R[0]/M[0],leftEdge=L[1],midEdge=M[1],rightEdge=R[1],riseLeft=(M[1]-L[1])/n,riseRight=(M[1]-R[1])/n,topL=L[2],topM=M[2],topR=R[2])
    if verbose:
        for x in xs[::4]: print(x,cols[x],end=' | ')
        print()
    return out
if __name__=='__main__':
    p=sys.argv[1]; box=tuple(int(v) for v in sys.argv[2:6]); fl=float(sys.argv[6]) if len(sys.argv)>6 else 100.0; ym=tuple(int(v) for v in sys.argv[7:11]) if len(sys.argv)>10 else None
    r=read(p,box,fl,ym,True)
    print('row x %d-%d (%d wide, %d columns) | height left %.1f mid %.1f right %.1f px: side/middle %.2f, %.2f | lower edge y left %.1f mid %.1f right %.1f: rise %.3f, %.3f of the width | top line %.1f %.1f %.1f'%(r['x0'],r['x1'],r['width'],r['cols'],r['leftTall'],r['midTall'],r['rightTall'],r['leftShare'],r['rightShare'],r['leftEdge'],r['midEdge'],r['rightEdge'],r['riseLeft'],r['riseRight'],r['topL'],r['topM'],r['topR']))
