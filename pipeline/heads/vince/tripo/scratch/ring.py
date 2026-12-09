import json,struct,sys,numpy as np
from collections import Counter
for tier in ('film','rough'):
    f=open(f'public/assets/men/vince-head.{tier}.glb','rb').read()
    n=struct.unpack('<I',f[12:16])[0]; j=json.loads(f[20:20+n]); b=f[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; per={'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
        dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        return np.frombuffer(b,dt,a['count']*per,bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,per)
    m=[x for x in j['meshes'] if x['name']=='head'][0]
    for p in m['primitives']:
        P=acc(p['attributes']['POSITION']); I=acc(p['indices']).reshape(-1,3); part=acc(p['attributes']['_PART']).ravel()
        # weld by place, then the edges used once
        key={}; w=np.zeros(len(P),int)
        for i,v in enumerate(P):
            k=tuple(np.round(v,6)); w[i]=key.setdefault(k,i)
        T=w[I]; skin=(part[I[:,0]]==0)
        c=Counter()
        for t in T[skin]:
            for a,bb in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): c[(min(a,bb),max(a,bb))]+=1
        e=[k for k,v in c.items() if v==1]
        if not e: print(tier, j['materials'][p['material']]['name'],'no open edge'); continue
        pts=np.unique(np.array(e).ravel()); Q=P[pts]
        low=Q[Q[:,1]<Q[:,1].min()+0.03]
        root=np.array([0,0,0.10752])
        print(tier, j['materials'][p['material']]['name'], 'open-edge points', len(pts), 'of them within 30 mm of the lowest', len(low))
        print('  head space (x left, y up from the eye line, z forward): x %.4f..%.4f  y %.4f..%.4f  z %.4f..%.4f'%(low[:,0].min(),low[:,0].max(),low[:,1].min(),low[:,1].max(),low[:,2].min(),low[:,2].max()))
        cen=low.mean(0); print('  centre', np.round(cen,4), 'in root space', np.round(cen+root,4), 'half wide %.4f half deep %.4f'%((low[:,0].max()-low[:,0].min())/2,(low[:,2].max()-low[:,2].min())/2))
        other=Q[Q[:,1]>=Q[:,1].min()+0.03]; print('  other open-edge points (not the neck):', len(other), (np.round(other.min(0),3), np.round(other.max(0),3)) if len(other) else '')
