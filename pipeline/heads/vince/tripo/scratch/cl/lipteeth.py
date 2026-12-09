# scratch: with the laugh's face laid and jawOpen at w, from the seat's eye: (1) does the upper lip's lower edge pass under the upper teeth's lower edge; (2) is a point of the upper lip's skin behind a tooth's front
import sys, json, numpy as np
exec(open('/tmp/vh/cl/bypart.py').read().split("a,b=sys.argv[1:3]")[0])
import struct
def extras(src):
    raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; mesh=g['meshes'][head['mesh']]; return {**head.get('extras',{}),**mesh.get('extras',{})}
laugh=dict(json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/presets.json'))['faces']['laugh'])
ya,pa=np.radians([-17.8,4.2]); v=np.array([np.sin(ya)*np.cos(pa),np.sin(pa),np.cos(ya)*np.cos(pa)]); r=np.cross([0,1,0],v); r/=np.linalg.norm(r); u=np.cross(v,r)
def run(pair,tier,ws):
    f='%s/vince-head.%s.glb'%(pair,tier); at,T,tri,_,_=load(f); ex=extras(f); P=at['POSITION']; part=at['_PART'].ravel().round().astype(int); tri=tri.reshape(-1,3).astype(int); n=len(P)
    sb=np.zeros(n,bool); sb[np.array(ex['skinBehindTheLips'],int)]=True; sb&=part==0
    key={}; grp=np.arange(n)
    for i in np.nonzero(part==0)[0]: grp[i]=key.setdefault(tuple(np.round(P[i]*1e6).astype(np.int64)),i)
    sbg=np.zeros(n,bool); np.logical_or.at(sbg,grp,sb); ts=tri[(part[tri]==0).all(1)]; G=grp[ts]; mixed=G[sbg[G].any(1)&~sbg[G].all(1)]
    line=np.zeros(n,bool); line[mixed.ravel()]=True; line&=sbg
    Lp=np.nonzero(line)[0]; xs0=np.sort(np.unique(np.round(P[Lp,0],4)))
    # the mouth's line at rest: its height by x (the closed lips' two lines stand together)
    o=np.argsort(P[Lp,0]); lx=P[Lp[o],0]; ly=P[Lp[o],1]; bins=np.linspace(lx.min(),lx.max(),41); mid=0.5*(bins[1:]+bins[:-1]); my=np.array([ly[(lx>=a)&(lx<=b)].mean() if ((lx>=a)&(lx<=b)).any() else np.nan for a,b in zip(bins[:-1],bins[1:])]); okb=~np.isnan(my)
    liney=np.interp(P[:,0],mid[okb],my[okb])
    upper=(part==0)&~sbg[grp]&(P[:,1]>liney)&(P[:,1]<liney+0.03)&(P[:,0]>lx.min())&(P[:,0]<lx.max())&(P[:,2]>0.02)
    tt=tri[(part[tri]==1).all(1)]
    out=[]
    for w in ws:
        Q=P.copy()
        for k,x in laugh.items():
            if k in T: Q=Q+(w if k=='jawOpen' else x)*T[k]
        sx=Q@r; sv=Q@u; sd=Q@v
        b=0.0005; x0=sx[tt].min(); x1=sx[tt].max(); nb=int(np.ceil((x1-x0)/b)); tl=np.full(nb,np.inf); ll=np.full(nb,np.inf)
        def low(E,arr):
            for i,j in E:
                xa,xb=sorted((sx[i],sx[j])); k0=max(int((xa-x0)/b),0); k1=min(int((xb-x0)/b),nb-1)
                if k1<0 or k0>nb-1: continue
                arr[k0:k1+1]=np.minimum(arr[k0:k1+1],min(sv[i],sv[j]))
        Et=np.unique(np.sort(np.concatenate([tt[:,[0,1]],tt[:,[1,2]],tt[:,[2,0]]]),1),axis=0); low(Et,tl)
        us=ts[upper[ts].all(1)]; Eu=np.unique(np.sort(np.concatenate([us[:,[0,1]],us[:,[1,2]],us[:,[2,0]]]),1),axis=0); low(Eu,ll)
        both=np.isfinite(tl)&np.isfinite(ll); under=both&(ll<tl); 
        # depth: the teeth's front (nearest the eye) on a grid of 0.1 mm
        gs=0.0001; y0=sv[tt].min(); y1=sv[tt].max(); nx=int(np.ceil((x1-x0)/gs))+1; ny=int(np.ceil((y1-y0)/gs))+1; D=np.full((ny,nx),-np.inf)
        for a,bb,c in tt:
            px=np.array([sx[a],sx[bb],sx[c]]); py=np.array([sv[a],sv[bb],sv[c]]); pd=np.array([sd[a],sd[bb],sd[c]])
            i0=max(int((px.min()-x0)/gs),0); i1=min(int((px.max()-x0)/gs)+1,nx-1); j0=max(int((py.min()-y0)/gs),0); j1=min(int((py.max()-y0)/gs)+1,ny-1)
            if i1<i0 or j1<j0: continue
            X,Y=np.meshgrid(x0+np.arange(i0,i1+1)*gs,y0+np.arange(j0,j1+1)*gs); den=(py[1]-py[2])*(px[0]-px[2])+(px[2]-px[1])*(py[0]-py[2])
            if abs(den)<1e-14: continue
            l0=((py[1]-py[2])*(X-px[2])+(px[2]-px[1])*(Y-py[2]))/den; l1=((py[2]-py[0])*(X-px[2])+(px[0]-px[2])*(Y-py[2]))/den; l2=1-l0-l1; ins=(l0>=0)&(l1>=0)&(l2>=0)
            if ins.any():
                d=l0*pd[0]+l1*pd[1]+l2*pd[2]; sub=D[j0:j1+1,i0:i1+1]; sub[ins]=np.maximum(sub[ins],d[ins])
        U=np.nonzero(upper)[0]; ii=np.round((sx[U]-x0)/gs).astype(int); jj=np.round((sv[U]-y0)/gs).astype(int); inb=(ii>=0)&(ii<nx)&(jj>=0)&(jj<ny); beh=np.zeros(len(U)); 
        beh[inb]=D[jj[inb],ii[inb]]-sd[U[inb]]; thru=inb&(beh>0.0001)&np.isfinite(beh)
        out.append((w,int(both.sum()),int(under.sum()),float((tl-ll)[under].max()*1e3) if under.any() else 0.0,int(thru.sum()),float(beh[thru].max()*1e3) if thru.any() else 0.0, float((ll-tl)[both].min()*1e3)))
    return int(upper.sum()),out
for nm,pair in (('c','/tmp/vh/fl/sh/m3'),('n','/tmp/vh/fl/sh/n'),('p','/tmp/vh/fl/sh/p')):
    for tier in ('film','rough'):
        nu,o=run(pair,tier,[0.0,0.3,0.5,0.6,0.7,0.8,0.9,1.0]); print(nm,tier,'upper lip points',nu)
        for w,nb,und,umm,th,tmm,least in o: print('   jawOpen %.1f: bins with both %d; lip edge under the teeth\'s lower edge in %d bins (most %.2f mm); least lip-edge-over-teeth-edge %.2f mm; points behind a tooth\'s front %d (most %.2f mm)'%(w,nb,und,umm,least,th,tmm))
