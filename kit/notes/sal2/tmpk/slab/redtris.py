import sys,json,numpy as np
d=sys.argv[1]; W,H=640,480
for t in ('film','rough'):
    info=json.load(open(f'{d}/{t}.json')); hi=info['meshes'].index('head'); ht=np.fromfile(f'{d}/{t}.headtri.f32',np.float32).reshape(-1,3)
    for p in ('rest','turn','cards','laugh'):
        k=f'{t}.{p}.near'; b=info[k]
        kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); zero=np.fromfile(f'{d}/{k}.zero.u8',np.uint8).reshape(H,W)
        mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
        box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
        hd=box&(kind==1)
        nv=hd&(zero==5)
        so=np.cumsum((kind==3)&box,axis=0)>0
        nu=hd&so
        def st(m):
            if m.sum()==0: return '0'
            y=ht[tri[m],1]; return f'{m.sum()} px, head-local y {y.min():.3f}..{y.max():.3f}, stub(y<-0.125) {(y<-0.125).sum()}'
        print(k,'neckVest',st(nv),'| neckUnder',st(nu))
