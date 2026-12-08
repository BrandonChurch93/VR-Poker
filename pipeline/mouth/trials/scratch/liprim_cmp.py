import sys, json, struct, numpy as np
exec(open('/tmp/mi/liprim_parts.py').read().split("for m in g['meshes']")[0].replace("b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[28+n:]",""))
def load(pth):
    global g,bin_
    b=open(pth,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[28+n:]
    for m in g['meshes']:
        tn=m.get('extras',{}).get('targetNames',[])
        if 'jawOpen' not in tn: continue
        for p in m['primitives']:
            if 'clay_head' not in g['materials'][p['material']].get('name',''): continue
            return acc(p['attributes']['POSITION']).astype(float), acc(p['indices']).reshape(-1,3).astype(int), acc(p['targets'][tn.index('jawOpen')]['POSITION']).astype(float), acc(p['attributes']['_PART']).reshape(-1).astype(int)
mp,mt,mj,mpart=load('/tmp/sal32/Z9/sal-head.rough.glb'); hp,ht,hj,hpart=load('/tmp/sal32/sal-head.rough.glb')
for a,b_ in ((2955,2924),(2955,2938),(3072,3063),(3075,3064)):
    out=[]
    for v in (a,b_):
        d=np.linalg.norm(hp-mp[v],axis=1); u=d.argmin(); out.append(u)
        print(' mine',v,'part',mpart[v],'jaw mm',np.round(mj[v]*1000,2),'| his nearest',u,'at',round(d.min()*1000,3),'mm, part',hpart[u],'jaw mm',np.round(hj[u]*1000,2), 'all his within 0.01mm:',[(int(k),int(hpart[k]),np.round(hj[k]*1000,1).tolist()) for k in np.where(d<1e-5)[0]])
    u,v=out
    he=[r for r,t in enumerate(ht) if u in t and v in t]; me=[r for r,t in enumerate(mt) if a in t and b_ in t]
    print('edge mine rows',me,[mt[r].tolist() for r in me],'| same edge in his rows',he,[ht[r].tolist() for r in he])
print('----')
def loadall(pth):
    global g,bin_
    b=open(pth,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+n]); bin_=b[28+n:]
    for m in g['meshes']:
        tn=m.get('extras',{}).get('targetNames',[])
        if 'jawOpen' not in tn: continue
        for p in m['primitives']:
            if 'clay_head' not in g['materials'][p['material']].get('name',''): continue
            return tn, acc(p['attributes']['TEXCOORD_0']).astype(float), [acc(t['POSITION']).astype(float) for t in p['targets']]
tn,muv,mT=loadall('/tmp/sal32/Z9/sal-head.rough.glb'); _,huv,hT=loadall('/tmp/sal32/sal-head.rough.glb')
for v in (2955,2936,2939,3072,3075):
    d=np.linalg.norm(huv-muv[v],axis=1); u=d.argmin()
    print('mine',v,'at mm',np.round(mp[v]*1000,2),'uv twin in his',u,'uv apart',round(d.min(),6),'his at mm',np.round(hp[u]*1000,2),'his jaw',np.round(hj[u]*1000,2),'mine jaw',np.round(mj[v]*1000,2))
    big=[(tn[i],np.round((mT[i][v]-hT[i][u])*1000,2).tolist()) for i in range(len(tn)) if np.linalg.norm(mT[i][v]-hT[i][u])>0.0005]
    print('   shapes whose step differs by over 0.5 mm:',big[:12], len(big))
    print('   his triangles with it',[ (r,ht[r].tolist()) for r in np.where((ht==u).any(1))[0]][:8]); print('   my triangles with it',[(r,mt[r].tolist()) for r in np.where((mt==v).any(1))[0]][:8])
