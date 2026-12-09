import json, sys, numpy as np
sys.dont_write_bytecode=True; sys.path.insert(0,'pipeline/heads/vince/tripo'); import mouth_read as mr
glb, wf = sys.argv[1:3]; lo,hi=0.026,0.056; W=json.load(open(wf)); g=mr.load(glb); h=g['head']; P=h['P']
ec={s:g['eyeball_'+s]['P'].mean(0)+np.array(g['eyeball_'+s]['node']['translation']) for s in 'LR'}; iod=np.linalg.norm(ec['L']-ec['R'])
for fn in sys.argv[3:]:
    Q=mr.posed(g,W[fn].get('shapes',W[fn])); o=[]
    for s,sg in (('L',1),('R',-1)):
        e=ec[s]; m=(P[:,2]>e[2]-0.01)&(P[:,1]>=e[1]+lo)&(P[:,1]<=e[1]+hi)&(P[:,0]*sg>0.010)&(P[:,0]*sg<0.068); ax=np.abs(P[m,0]); t=(ax-ax.min())/max(1e-6,ax.max()-ax.min()); d=(Q[m,1]-P[m,1])/iod
        th=[d[t<1/3].mean(), d[(t>=1/3)&(t<2/3)].mean(), d[t>=2/3].mean()]; o.append('%s mean %.4f (inner %.4f mid %.4f outer %.4f, %d pts)'%(s,np.mean(th),*th,m.sum()))
    print(fn,'|',' | '.join(o))
