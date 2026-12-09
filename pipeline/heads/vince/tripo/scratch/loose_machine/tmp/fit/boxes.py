"""scratch: px with blue in them (blend of the skin behind over 0.12) in the three boxes, by the fitted eye; and from the real paint when given."""
import sys; sys.path.insert(0,'/tmp/vh/fit'); import cam, numpy as np, json
from PIL import Image
PF=[-18.3,4.9,-0.57,2633.0,638.4,463.1]; BOX=(380,330,860,700); BX={'left':(430,410,560,530),'upper':(560,410,690,530),'right':(690,410,790,530)}
def proxy(glb, p=PF, Qf=None):
    P,Q,part,tris,sb=cam.posed(glb)
    if Qf is not None: Q=Qf(P,Q,part,tris,sb)
    attr=np.stack([sb.astype(float),(part==1).astype(float)],1); near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    who,out,T=cam.raster(Q,tris,attr,p,BOX,near); tint=out[...,0]>0.12; o={}
    for k,(x0,y0,x1,y1) in BX.items(): o[k]=int(tint[y0-BOX[1]:y1-BOX[1],x0-BOX[0]:x1-BOX[0]].sum())
    return o
def real(paint):
    M=np.asarray(Image.open(paint).convert('RGB')).astype(int); r,g,b=M[...,0],M[...,1],M[...,2]; tint=(b-r>16)&(b-g>8)
    return {k:int(tint[y0:y1,x0:x1].sum()) for k,(x0,y0,x1,y1) in BX.items()}
if __name__=='__main__':
    for pair,work in (('/tmp/vh/fl/sh/m3','out/work/vince_tripo/31cc6566/lit_m3'),('/tmp/vh/fl/sh/h','out/work/vince_tripo/4cf2d93c/lit_h')):
        for t in ('rough','film'): print(pair.split('/')[-1],t,'by the fit',proxy('%s/vince-head.%s.glb'%(pair,t)),'the paint',real('%s/paint/vince_%s_cam_laugh.png'%(work,t)),flush=True)
