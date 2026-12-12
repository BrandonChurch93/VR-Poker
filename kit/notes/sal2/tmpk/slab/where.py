import sys,json,numpy as np
d=sys.argv[1]; W,H=640,480; ZC=0.045
pm={'rest':'rest','turn':'turn','cards':'cards20','laugh':'laugh5j0.55'}
for t in sys.argv[2].split(','):
    info=json.load(open(f'{d}/{t}.json')); idx=np.fromfile(f'hd/{t}.head.idx.u32',np.uint32).reshape(-1,3)
    hi=info['meshes'].index('head')
    for p in ('rest','turn','cards','laugh'):
        P=np.fromfile(f'hd/{t}.head.{pm[p]}.f32',np.float32).reshape(-1,3); C=P[idx].mean(1)
        k=f'{t}.{p}.near'; b=info[k]
        kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); zero=np.fromfile(f'{d}/{k}.zero.u8',np.uint8).reshape(H,W)
        mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
        box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
        hd=box&(kind==1)&(mesh==hi)
        so=np.cumsum((kind==3)&box,axis=0)>0
        for nm,m in (('neckVest',hd&(zero==5)),('neckUnder',hd&so),('headBelow1.09',hd&(C[np.where(mesh==hi,tri,0)][:,:,1]<1.09))):
            if m.sum()==0: continue
            c=C[tri[m]]; r=np.hypot(c[:,0],c[:,2]-ZC); ph=np.degrees(np.arctan2(c[:,0],c[:,2]-ZC))
            print(f'{k} {nm} {m.sum()} px: phi {ph.min():.0f}..{ph.max():.0f} (med {np.median(ph):.0f}), y {c[:,1].min():.3f}..{c[:,1].max():.3f}, r {r.min():.3f}..{r.max():.3f}')
