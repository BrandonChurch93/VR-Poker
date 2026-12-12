# strip.py <viewdir> <bodydir> <tier> <pose> <view>: the px of shirt cut off from the largest piece in the box, row by row: where their triangles lie (theta, rho, y)
import sys, json, numpy as np
from scipy import ndimage
from glb import Glb
d,bd,t,p,view=sys.argv[1:6]; W,H=640,480; C=-0.025
info=json.load(open(f'{d}/{t}.json')); names=info['meshes']; g=Glb(f'{bd}/sal-body.{t}.glb')
k=f'{t}.{p}.{view}'; b=info[k]
kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); face=np.fromfile(f'{d}/{k}.face.i8',np.int8).reshape(H,W)
mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
sh=box&(kind==3)&(face!=-1); lab,n=ndimage.label(sh); sz=ndimage.sum(sh,lab,range(1,n+1)); big=1+int(np.argmax(sz)); free=sh&(lab!=big)
print(k,'box',b,'pieces',[int(s) for s in sz],'cut off',int(free.sum()))
M={}
for y in sorted(set(np.nonzero(free)[0])):
    xs=np.nonzero(free[y])[0]; out=[]
    for x in xs:
        mn=names[mesh[y,x]]
        if mn not in M: M[mn]=g.mesh(mn)
        m=M[mn]; c=m['POSITION'][m['idx'][tri[y,x]]].mean(0)
        out.append((np.degrees(np.arctan2(c[0],c[2]-C)),np.hypot(c[0],c[2]-C)*1000,(c[1]-1)*1000))
    out=np.array(out)
    # what stands left and right of the run
    kl=kind[y,xs.min()-1]; kr=kind[y,xs.max()+1]
    print(f' row {y}: x {xs.min()}..{xs.max()} ({len(xs)}) theta {out[:,0].min():.0f}..{out[:,0].max():.0f} rho {out[:,1].min():.0f}..{out[:,1].max():.0f} y {out[:,2].min():.0f}..{out[:,2].max():.0f}  left kind {kl} right kind {kr}')
