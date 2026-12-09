import numpy as np, sys
from PIL import Image
from teethpx import rd, lum
def row(d,t,face='laughPeakHeadBack'):
    lit,pa=rd(d,t,face); L=lum(lit); up=pa==1
    ys,xs=np.nonzero(up); x0,x1=xs.min(),xs.max()
    top=np.full(x1-x0+1,-1); bot=np.full(x1-x0+1,-1)
    for x in range(x0,x1+1):
        c=np.nonzero(up[:,x])[0]
        if len(c): top[x-x0]=c.min(); bot[x-x0]=c.max()
    ok=top>=0
    def steps(e):
        s=[abs(int(e[i+1])-int(e[i])) for i in range(len(e)-1) if ok[i] and ok[i+1]]; s=np.array(s); return int(s.max()),int((s>2).sum())
    # gaps: along each row of the picture inside the upper teeth's box, runs that are not upper teeth between runs that are
    gap_px=0; 
    for y in range(ys.min(),ys.max()+1):
        c=np.nonzero(up[y])[0]
        if len(c)>1: gap_px+=int((c[-1]-c[0]+1)-len(c))
    dark=float((L[up]<60).mean())
    return dict(upperPx=int(up.sum()),columnsWithoutTooth=int((~ok).sum()),upperEdgeLargestStepPx=steps(top)[0],upperEdgeStepsOver2=steps(top)[1],lowerEdgeLargestStepPx=steps(bot)[0],lowerEdgeStepsOver2=steps(bot)[1],notToothBetweenTeethPx=gap_px,shareDarkerThan60=round(dark,3),p5=round(float(np.percentile(L[up],5)),1),p95=round(float(np.percentile(L[up],95)),1),box=[int(x0),int(ys.min()),int(x1),int(ys.max())])
if __name__=='__main__':
    for d,t in zip(sys.argv[1::2],sys.argv[2::2]): print(t,row(d,t))
