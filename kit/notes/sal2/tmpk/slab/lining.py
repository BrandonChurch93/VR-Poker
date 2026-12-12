import sys, json, numpy as np
from glb import Glb
d,bd,t=sys.argv[1:4]; W,H=640,480
info=json.load(open(f'{d}/{t}.json')); names=info['meshes']; g=Glb(f'{bd}/sal-body.{t}.glb')
mn='sal_jacket' if t=='film' else 'sal_body'; m=g.mesh(mn); mi=names.index(mn)
P=m['POSITION']; I=m['idx']; N=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); N/=np.linalg.norm(N,axis=1)[:,None]+1e-12; Cn=P[I].mean(1)
for k in sys.argv[4:]:
    b=info[k]
    kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
    box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
    sel=box&(kind==6)&(mesh==mi); ys,xs=np.nonzero(sel); ts=tri[ys,xs]; back=Cn[ts,2]<-0.05
    ys,xs,ts=ys[back],xs[back],ts[back]
    print(k,'lining px',len(ys))
    if len(ys):
        c=Cn[ts]; n=N[ts]
        # the normal's part toward the neck's axis (x toward 0, z toward -0.025): positive = the face looks at the neck
        to=np.stack([-c[:,0],np.zeros(len(c)),-0.025-c[:,2]],1); to/=np.linalg.norm(to,axis=1)[:,None]
        dot=(n*to).sum(1)
        print(f'  rows {ys.min()}..{ys.max()} x {xs.min()}..{xs.max()}; x {c[:,0].min():.3f}..{c[:,0].max():.3f} y {c[:,1].min():.3f}..{c[:,1].max():.3f} z {c[:,2].min():.3f}..{c[:,2].max():.3f}; normal up {n[:,1].min():.2f}..{n[:,1].max():.2f}; toward the neck {dot.min():.2f}..{dot.max():.2f}; px facing the neck (dot>0.3) {(dot>0.3).sum()}, facing up (ny>0.5) {(n[:,1]>0.5).sum()}')
