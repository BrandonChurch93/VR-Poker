import sys, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'pipeline/heads/vince/tripo'); import mouth_read as mr
g=mr.load(sys.argv[1]); h=g['head']; P=h['P']*1e3; T=h['T']; part=h['part']; names=h['names']
g0=mr.load(sys.argv[2]); h0=g0['head']
for nm,s in (('browDownLeft','L'),('browDownRight','R')):
    c=np.array(g['eyeball_'+s]['node']['translation'])*1e3
    D=g['acc'](h['targets'][names.index(nm)]['POSITION']).astype(float)*1e3; D0=g0['acc'](h0['targets'][names.index(nm)]['POSITION']).astype(float)*1e3
    E=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0)
    j=np.linalg.norm(D[E[:,0]]-D[E[:,1]],axis=1); j0=np.linalg.norm(D0[E[:,0]]-D0[E[:,1]],axis=1); L=np.linalg.norm(P[E[:,0]]-P[E[:,1]],axis=1)
    o=np.argsort(-j)[:int(sys.argv[3])]
    for i in o: a,b=E[i]; print(nm,'part %d-%d parting %.1f was %.1f len %.1f at'%(part[a],part[b],j[i],j0[i],L[i]),(P[a]-c).round(0),(P[b]-c).round(0),'moves',D[a].round(1),D[b].round(1),'was',D0[a].round(1),D0[b].round(1))
