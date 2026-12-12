# who.py <viewdir> <bodydir> [tiers]: for the row's inside and free px (and joined), which triangles: mesh, island, where
import sys, json, numpy as np
from scipy import ndimage
from glb import Glb, islands
d,bd=sys.argv[1],sys.argv[2]; tiers=sys.argv[3].split(',') if len(sys.argv)>3 else ['film','rough']; W,H=640,480
for t in tiers:
    info=json.load(open(f'{d}/{t}.json')); names=info['meshes']; g=Glb(f'{bd}/sal-body.{t}.glb'); M={}
    for n in names:
        m=g.mesh(n)
        if m is not None: m['lab']=islands(m['POSITION'],m['idx']); M[n]=m
    for p in ('rest','turn','cards','laugh'):
        for view in ('near','seat'):
            k=f'{t}.{p}.{view}'; b=info[k]
            kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); face=np.fromfile(f'{d}/{k}.face.i8',np.int8).reshape(H,W)
            mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
            box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
            ins=box&(face==-1)&(kind!=1)&(kind!=2)&(kind!=0)
            sh=box&(kind==3)&~ins; lab,n=ndimage.label(sh)
            free=np.zeros((H,W),bool)
            if n>1:
                sz=ndimage.sum(sh,lab,range(1,n+1)); big=1+int(np.argmax(sz)); free=sh&(lab!=big)
            for nm,mask in (('inside',ins),('free',free)):
                if not mask.any(): continue
                agg={}
                for y,x in zip(*np.nonzero(mask)):
                    mn=names[mesh[y,x]]; m=M.get(mn)
                    if m is None: agg.setdefault((mn,-1),[]).append((x,y,0,0,0)); continue
                    ti=tri[y,x]; c=m['POSITION'][m['idx'][ti]].mean(0); agg.setdefault((mn,int(m['lab'][ti])),[]).append((x,y,*c))
                for (mn,l),v in sorted(agg.items(),key=lambda kv:-len(kv[1])):
                    v=np.array(v); m=M.get(mn); ntri=int((m['lab']==l).sum()) if m is not None else 0
                    print(f'{k} {nm}: {len(v)} px mesh {mn} island {l} ({ntri} tris) px x {int(v[:,0].min())}..{int(v[:,0].max())} y {int(v[:,1].min())}..{int(v[:,1].max())}; tri centre x {v[:,2].min():.3f}..{v[:,2].max():.3f} y {v[:,3].min():.3f}..{v[:,3].max():.3f} z {v[:,4].min():.3f}..{v[:,4].max():.3f}')
