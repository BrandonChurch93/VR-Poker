import sys, json, numpy as np
from scipy import ndimage
from glb import Glb
d,bd,t=sys.argv[1:4]; W,H=640,480; C=-0.025
info=json.load(open(f'{d}/{t}.json')); names=info['meshes']; g=Glb(f'{bd}/sal-body.{t}.glb')
mn='sal_shirt' if t=='film' else 'sal_body'; m=g.mesh(mn)
mark=[x for x in g.j['meshes'] if x['name']==mn][0]['extras']['shirtFacing']; t0,tn=mark['triangles']
for k in sys.argv[4:]:
    b=info[k]
    kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); face=np.fromfile(f'{d}/{k}.face.i8',np.int8).reshape(H,W)
    mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
    box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
    sh=box&(kind==3)&(face!=-1); lab,n=ndimage.label(sh); sz=ndimage.sum(sh,lab,range(1,n+1)); big=1+int(np.argmax(sz))
    print(k,'pieces',[int(s) for s in sz])
    for i in range(1,n+1):
        if i==big: continue
        ys,xs=np.nonzero(lab==i); ts=tri[ys,xs]; c=m['POSITION'][m['idx'][ts]].mean(1)
        fac=((ts>=t0)&(ts<t0+tn)).sum()
        nb=set()
        for y,x in zip(ys,xs):
            for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
                nb.add(int(kind[y+dy,x+dx]))
        print(f'  piece {i}: {len(ys)} px rows {ys.min()}..{ys.max()} x {xs.min()}..{xs.max()}; facing px {fac}; tri {ts.min()}..{ts.max()}; theta {np.degrees(np.arctan2(c[:,0],c[:,2]-C)).min():.0f}..{np.degrees(np.arctan2(c[:,0],c[:,2]-C)).max():.0f} rho {np.hypot(c[:,0],c[:,2]-C).min()*1000:.0f}..{np.hypot(c[:,0],c[:,2]-C).max()*1000:.0f} y {c[:,1].min():.3f}..{c[:,1].max():.3f}; beside kinds {sorted(nb)}')
