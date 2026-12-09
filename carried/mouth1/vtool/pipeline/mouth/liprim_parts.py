# liprim_parts.py <glb>: which points tests/scene.sal.lip-rim.test.ts counts in its three measures, by the file's _PART (0 skin, 1 upper teeth, 2 lower teeth, 3 tongue, 4 gums, 5 hollow)
import sys, json, struct, numpy as np, collections
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[28+n:]
CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5120:('i1',1),5122:('i2',2)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=g['accessors'][i]; dt,sz=CT[a['componentType']]; nc=NC[a['type']]
    if 'bufferView' in a:
        bv=g['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0)
        if st and st!=sz*nc:
            out=np.array([np.frombuffer(bin_,dt,nc,off+k*st) for k in range(a['count'])])
        else: out=np.frombuffer(bin_,dt,a['count']*nc,off).reshape(a['count'],nc).copy()
    else: out=np.zeros((a['count'],nc),dt)
    if 'sparse' in a:
        s=a['sparse']; ib=g['bufferViews'][s['indices']['bufferView']]; vb=g['bufferViews'][s['values']['bufferView']]
        ii=np.frombuffer(bin_,CT[s['indices']['componentType']][0],s['count'],ib.get('byteOffset',0)+s['indices'].get('byteOffset',0))
        vv=np.frombuffer(bin_,dt,s['count']*nc,vb.get('byteOffset',0)+s['values'].get('byteOffset',0)).reshape(-1,nc)
        out[ii]=vv
    return out
for m in g['meshes']:
    tn=m.get('extras',{}).get('targetNames',[])
    if 'jawOpen' not in tn: continue
    for p in m['primitives']:
        if 'clay_head' not in g['materials'][p['material']].get('name',''): continue
        pos=acc(p['attributes']['POSITION']).astype(float); idx=acc(p['indices']).reshape(-1).astype(int)
        print('attributes',sorted(p['attributes']))
        part=acc(p['attributes']['_PART']).reshape(-1).astype(int) if '_PART' in p['attributes'] else None
        dj=acc(p['targets'][tn.index('jawOpen')]['POSITION']).astype(float)
        x,y,z=pos.T; N=len(pos); T=idx.reshape(-1,3)
        # (a)
        zone=(abs(x)<0.036)&(y>-0.098)&(y<-0.0815)&(z>0.025)
        seen=set(); rows=[]
        for t,(a,b_,c) in enumerate(T):
            for u,v in ((a,b_),(b_,c),(c,a)):
                if zone[u] and zone[v]:
                    k=(min(u,v),max(u,v))
                    if k in seen: continue
                    seen.add(k); d=np.linalg.norm(dj[u]-dj[v])*1000
                    if d>3: rows.append((round(d,2),u,v,int(part[u]),int(part[v]),t))
        print('(a) edges',len(seen),'over 3 mm',len(rows)); [print('   mm, point, point, part, part, triangle row',r, 'at mm',np.round(pos[r[1]]*1000,1),np.round(pos[r[2]]*1000,1)) for r in rows]
        print('    zone points by part',dict(collections.Counter(part[zone].tolist())))
        # components
        par=np.arange(N)
        def f(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        for a,b_,c in T:
            ra,rb,rc=f(a),f(b_),f(c); par[rb]=ra; par[f(c)]=ra
        used=np.zeros(N,bool); used[idx]=True
        comp=np.array([f(i) for i in range(N)]); sizes=collections.Counter(comp[used].tolist())
        face=max((c for c in set(comp[used&(z>0.065)].tolist())),key=lambda c:sizes[c])
        fUl=np.where((comp==face)&used&(abs(x)<0.040)&(y>=-0.0815)&(y<-0.065)&(z>0.030))[0]
        cnt=collections.Counter(); mx=collections.defaultdict(float)
        for v in np.where(used&(comp!=face)&(abs(x)<0.038)&(y>=-0.0815)&(y<-0.065)&(z>0.030))[0]:
            d=np.linalg.norm(pos[fUl]-pos[v],axis=1).min()*1000
            if d>6.5: continue
            cnt[int(part[v])]+=1; mx[int(part[v])]=max(mx[int(part[v])],d)
        print('(b) "strip" points by part',dict(cnt),'farthest rest gap mm by part',{k:round(v,2) for k,v in mx.items()})
        fl=np.where((comp==face)&used&(abs(x)<0.045)&(y>-0.105)&(y<-0.062)&(z>0.015))[0]
        for c in sizes:
            if c==face or sizes[c]>250: continue
            vs=np.where((comp==c)&used&(abs(x)<0.042)&(y>-0.100)&(y<-0.065)&(z>0.020))[0]
            if not len(vs): continue
            mn=1e9; mj=0
            for v in vs:
                dd=np.linalg.norm(pos[fl]-pos[v],axis=1); u=fl[dd.argmin()]; r=dd.min()*1000; mn=min(mn,r)
                if r<=6.5: mj=max(mj,np.linalg.norm(pos[v]+dj[v]-pos[u]-dj[u])*1000)
            if mn<=6.5: print('(c) island of',sizes[c],'points; parts',dict(collections.Counter(part[comp==c].tolist())),'in box',len(vs),'nearest rest mm',round(mn,2),'jaw 1 apart mm',round(mj,2))
        print('components',len(sizes),'face',sizes[face],'parts of face comp',dict(collections.Counter(part[(comp==face)&used].tolist())))
