import json,struct,numpy as np
from collections import Counter,defaultdict
for tier in ('film','rough'):
    f=open(f'public/assets/men/vince-head.{tier}.glb','rb').read()
    n=struct.unpack('<I',f[12:16])[0]; j=json.loads(f[20:20+n]); b=f[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; per={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
        dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        return np.frombuffer(b,dt,a['count']*per,bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,per)
    m=[x for x in j['meshes'] if x['name']=='head'][0]; p=m['primitives'][0]
    P=acc(p['attributes']['POSITION']); I=acc(p['indices']).reshape(-1,3); part=acc(p['attributes']['_PART']).ravel()
    key={}; w=np.zeros(len(P),int)
    for i,v in enumerate(P): w[i]=key.setdefault(tuple(np.round(v,6)),i)
    T=w[I][part[I[:,0]]==0]
    c=Counter()
    for t in T:
        for a,bb in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): c[(min(a,bb),max(a,bb))]+=1
    adj=defaultdict(list)
    for (a,bb),v in c.items():
        if v==1: adj[a].append(bb); adj[bb].append(a)
    start=min(adj,key=lambda i:P[i,1]); seen={start}; st=[start]
    while st:
        i=st.pop()
        for k in adj[i]:
            if k not in seen: seen.add(k); st.append(k)
    L=P[sorted(seen)]
    print(tier,'neck loop points',len(L),'x %.4f..%.4f y %.4f..%.4f z %.4f..%.4f'%(L[:,0].min(),L[:,0].max(),L[:,1].min(),L[:,1].max(),L[:,2].min(),L[:,2].max()))
    for nm,q in (('front (most +z)',L[L[:,2].argmax()]),('back (most -z)',L[L[:,2].argmin()]),('his left (most +x)',L[L[:,0].argmax()])): print('   ',nm,np.round(q,4))
    cz=(L[:,2].max()+L[:,2].min())/2; r=np.hypot(L[:,0],L[:,2]-cz); print('    middle z %.4f (file space %.4f); distance from the middle axis: min %.4f mean %.4f max %.4f'%(cz,cz+0.10752,r.min(),r.mean(),r.max()))
    S=P[part==0]
    for y in (-0.22,-0.20,-0.18):
        s=S[(abs(S[:,1]-y)<0.004)&(S[:,2]<-0.02)]
        if len(s): print('    skin near y %.2f (behind z -0.02): x +-%.4f z %.4f..%.4f'%(y,abs(s[:,0]).max(),s[:,2].min(),s[:,2].max()))
