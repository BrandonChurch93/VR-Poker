import sys,json,numpy as np
sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth'); from folds import load
for p in sys.argv[1:]:
    g,acc=load(p); head=[n for n in g['nodes'] if n.get('name')=='head'][0]; m=g['meshes'][head['mesh']]; pr=m['primitives'][0]
    P=acc(pr['attributes']['POSITION']).astype(float)*1000; part=np.round(acc(pr['attributes']['_PART'])[:,0]).astype(int)
    key=lambda a:set(map(tuple,np.round(a*100).astype(int))); ks=key(P[part==5]); edge=[i for i in np.where(part==0)[0] if tuple(np.round(P[i]*100).astype(int)) in ks]; F=acc(pr['indices']).reshape(-1,3).astype(int); mx=F[(part[F]==5).any(1)&(part[F]==0).any(1)]; edge=np.array(sorted(set(edge)|set(mx[part[mx]==0].tolist())),dtype=int)
    E=P[edge]; print(p.split('/')[-2:],'loop points',len(E),'x %.1f..%.1f'%(E[:,0].min(),E[:,0].max()))
    for x0,x1 in ((-8,8),(-25,-12),(12,25)):
        e=E[(E[:,0]>x0)&(E[:,0]<x1)]
        if len(e): print('   x %d..%d: y %s z %s'%(x0,x1,np.round(np.sort(e[:,1]),1).tolist(),np.round(e[:,2],1).tolist()))
    l=E[np.argmin(E[:,0])]; r=E[np.argmax(E[:,0])]; print('   corners',np.round(l,1).tolist(),np.round(r,1).tolist())
    for n,nm in ((1,'upper'),(2,'lower')):
        q=P[part==n]; c=q[abs(q[:,0]-E[:,0].mean())<4]; print('   %s row middle: y %.1f..%.1f front z %.1f; x %.1f..%.1f'%(nm,c[:,1].min(),c[:,1].max(),c[:,2].max(),q[:,0].min(),q[:,0].max()))
