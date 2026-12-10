# SCRATCH edgesum.py (B5618 (4)): a sum by files alone, no build and no draw. The upper row's lower edge by column, reckoned from the points of the
# teeth_upper mesh in the head files already built (base 695d329a, rr1 b07dcb36, rr2 d0a5d112), at the laugh's peak (mouthSmileLeft and Right at 1, the
# mesh's two shapes), through a flat camera (x and y of the picture each a sum of the point's three numbers and a constant: 8 numbers).
# The camera's 8 numbers are fitted to the DRAWN edges of base and rr1 alone (the page's prints "lower edge by column"); rr2's drawn edge is kept out
# of the fit and is the sum's check. A point moved in the piece by 1 mm in y moves 1.75 mm in the head file (read off rr1 and rr2 against base).
import sys, re, json, numpy as np
sys.path.insert(0,"/tmp/s109"); from glbread import load
from scipy.optimize import least_squares
def drawn(path):
    for l in open(path):
        if "lower edge by column on" in l: return np.array([int(q) for q in l.split("in each column:")[1].split()])
X0=133
D={"base":drawn("/tmp/s106/base.prints"),"rr1":drawn("/tmp/s108/rr1.prints"),"rr2":drawn("/tmp/s108/rr2.prints")}
G={"base":load("/tmp/s108/base.rough.glb"),"rr1":load("/tmp/s108/rr1.rough.glb"),"rr2":load("/tmp/s108/rr2.rough.glb")}
F=G["base"]["f"].astype(int); T=G["base"]["targets"][0]+G["base"]["targets"][1]
def pts(v): return (v+T)*1000.0  # mm of the head file, at the laugh's peak
def project(p,P): return np.c_[P@p[0:3]+p[3], P@p[4:7]+p[7]]
def edge(q,cols):
    """the largest y the mesh covers on each column's middle line (x + 0.5)"""
    out=np.full(len(cols),-1e9); xc=cols+0.5
    for a,b in ((0,1),(1,2),(2,0)):
        x1=q[F[:,a],0][:,None]; y1=q[F[:,a],1][:,None]; x2=q[F[:,b],0][:,None]; y2=q[F[:,b],1][:,None]
        lo=np.minimum(x1,x2); hi=np.maximum(x1,x2); m=(xc[None,:]>=lo)&(xc[None,:]<=hi)&(hi>lo)
        with np.errstate(divide="ignore",invalid="ignore"): y=y1+(y2-y1)*(xc[None,:]-x1)/(x2-x1)
        y=np.where(m,y,-1e9); out=np.maximum(out,y.max(axis=0))
    return out
def rows(e): return np.floor(e).astype(int)
def feats(r,x0=X0):
    """the page's own rule (the test at bcbbbe7ce, lines 535 to 541, and the steps and points row): level run, low points, points of 4 columns or fewer inside the row"""
    n=len(r); run=0; runAt=None; lows=[]; i=0
    while i<n:
        j=i
        while j+1<n and r[j+1]==r[i]: j+=1
        if j-i+1>run: run=j-i+1; runAt=(x0+i,x0+j,int(r[i]))
        if i>0 and j+1<n and r[i-1]<r[i] and r[j+1]<r[i]: lows.append((x0+i,x0+j,int(r[i])))
        i=j+1
    outer=round(n*0.08); pts4=[l for l in lows if l[1]-l[0]+1<=4 and l[0]>=x0+outer and l[1]<=x0+n-1-outer]
    steps=[(x0+k,int(r[k]-r[k-1])) for k in range(max(1,outer),n-outer) if abs(r[k]-r[k-1])>=3]
    return {"levelRun":run,"runAt":runAt,"lowPoints":len(lows),"lows":lows,"points4":pts4,"steps":steps}
if __name__=="__main__":
    cols=np.arange(X0,X0+125); fit=(cols>=150)&(cols<=245)
    def res(p,kinds=("base","rr1")):
        out=[]
        for k in kinds:
            e=edge(project(p,pts(G[k]["v"])),cols)[fit]; d=D[k][fit]
            out.append(np.where(e<d,d-e,np.where(e>d+1,e-(d+1),0.0))+0.02*(e-(d+0.5)))
        return np.concatenate(out)
    rng=np.random.default_rng(7); sols=[]
    for t in range(40):
        p0=np.array([1.84,0,0,198.9, 0,-1.84,0,-40.0])+rng.normal(0,1,8)*np.array([0.03,0.03,0.05,1.0,0.03,0.03,0.08,2.0])
        # y0 from the base's median first
        e=edge(project(p0,pts(G["base"]["v"])),cols)[fit]; p0[7]+=np.median(D["base"][fit]+0.5-e)
        s=least_squares(res,p0,method="trf",diff_step=1e-3,max_nfev=400); p=s.x
        miss={k:int((rows(edge(project(p,pts(G[k]["v"])),cols))[fit]!=D[k][fit]).sum()) for k in ("base","rr1","rr2")}
        sols.append((miss["base"]+miss["rr1"],miss,p))
    sols.sort(key=lambda s:s[0])
    for tot,miss,p in sols[:8]: print("fit columns that differ (of 96 each) base %d rr1 %d | kept out: rr2 %d | camera %s"%(miss["base"],miss["rr1"],miss["rr2"],np.round(p,4).tolist()))
    np.save("/tmp/s109/cams.npy",np.array([s[2] for s in sols])); json.dump([s[1] for s in sols],open("/tmp/s109/cams.miss.json","w"))
