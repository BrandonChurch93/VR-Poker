import numpy as np, sys
from teethpx import rd
def slots(d,t,face='laughPeakHeadBack',narrow=12):
    lit,pa=rd(d,t,face); up=pa==1
    ys,xs=np.nonzero(up); n=w=0; byp={}
    for y in range(ys.min(),ys.max()+1):
        c=np.nonzero(up[y])[0]
        if len(c)<2: continue
        br=np.nonzero(np.diff(c)>1)[0]
        for b in br:
            L=int(c[b+1]-c[b]-1)
            if L<=narrow:
                n+=L
            else: w+=L
    return dict(notToothInRunsOf12pxOrLess=n, inLongerRuns=w, all=n+w)
if __name__=='__main__':
    for d,t in zip(sys.argv[1::2],sys.argv[2::2]): print(d,slots(d,t))
