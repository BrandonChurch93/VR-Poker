import sys,json,numpy as np
d=sys.argv[1]; W,H=640,480
for t in sys.argv[2].split(','):
    loc=np.load(f'hd/{t}.loc.npy') if t=='film' else None
    if loc is None:
        sys.path.insert(0,'.'); from glb import Glb
        loc=Glb(f'/home/user/workspace/vr/public/assets/men/sal-head.{t}.glb').mesh('head')['POSITION']; np.save(f'hd/{t}.loc.npy',loc)
    idx=np.fromfile(f'hd/{t}.head.idx.u32',np.uint32).reshape(-1,3); C=loc[idx].mean(1)
    s=np.abs(loc[:,1]+0.2)<0.006; zc=(loc[s,2].min()+loc[s,2].max())/2; print(t,'local ring y -0.2: x',loc[s,0].min().round(3),loc[s,0].max().round(3),'z',loc[s,2].min().round(3),loc[s,2].max().round(3),'zc',round(zc,3))
    ZC=zc
    info=json.load(open(f'{d}/{t}.json')); hi=info['meshes'].index('head')
    for p in ('rest','turn','cards','laugh'):
        k=f'{t}.{p}.near'; b=info[k]
        kind=np.fromfile(f'{d}/{k}.kind.u8',np.uint8).reshape(H,W); zero=np.fromfile(f'{d}/{k}.zero.u8',np.uint8).reshape(H,W)
        mesh=np.fromfile(f'{d}/{k}.mesh.i16',np.int16).reshape(H,W); tri=np.fromfile(f'{d}/{k}.tri.i32',np.int32).reshape(H,W)
        box=np.zeros((H,W),bool); box[b['y0']:b['y1']+1,b['x0']:b['x1']+1]=True
        hd=box&(kind==1)&(mesh==hi)
        so=np.cumsum((kind==3)&box,axis=0)>0
        bad=hd&((zero==5)|so)
        for nm,m in (('bad',bad),('good',hd&~bad)):
            if m.sum()==0: continue
            c=C[tri[m]]; ph=np.degrees(np.arctan2(c[:,0],c[:,2]-ZC))
            out=[]
            for a in range(0,180,15):
                q=(ph>=a)&(ph<a+15)
                if q.sum(): out.append(f'{a}:{c[q,1].min():.3f}..{c[q,1].max():.3f}({q.sum()})')
            print(f' {k} {nm} {m.sum()} px by local phi: local y range (px) '+' '.join(out))
