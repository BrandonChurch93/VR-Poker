"""cr.py <dir with the pair> [mouthSmile weight]: the faces' owner's corner read (the 8 points of largest mouthSmile dy on each side, mean rise in the laugh), per tier, with each shape's share"""
import sys, json, numpy as np
sys.dont_write_bytecode=True; H='/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0,H); import mouth_read as mr
W=dict(json.load(open('/tmp/vh/reader2/w2.json'))['laugh']); ms=float(sys.argv[2]) if len(sys.argv)>2 else 0.98
for s in ('Left','Right'): W['mouthSmile'+s]=ms
IOD=100.65; out={}
for t in ('film','rough'):
    g=mr.load(sys.argv[1]+'/vince-head.%s.glb'%t); h=g['head']; P=h['P']; names=h['names']
    D={n:g['acc'](h['targets'][names.index(n)]['POSITION']).astype(np.float64) for n in W if n in names}
    res=[]
    for side,sel in (('Left',P[:,0]>0.015),('Right',P[:,0]<-0.015)):
        d=D['mouthSmile'+side][:,1].copy(); d[~sel]=-1; idx=np.argsort(-d)[:8]
        rise=sum(D[n][idx,1]*w for n,w in W.items() if n in D)*1e3
        share={n:round(float((D[n][idx,1]*w).mean()*1e3),2) for n,w in W.items() if n in D and abs((D[n][idx,1]*w).mean())>2e-5}
        res.append(rise.mean()); print(t,side,'top 8 mouthSmile dy mm',np.round(d[idx]*1e3,2).tolist(),'| rise mm %.2f'%rise.mean(),'| at x',np.round(P[idx,0]*1e3,1).tolist(),'y',np.round(P[idx,1]*1e3,1).tolist(),'z',np.round(P[idx,2]*1e3,1).tolist()); print('    shares mm',share)
    out[t]=np.mean(res)/IOD; print(t,'corners rise %.4f of the eyes distance (%.2f mm)'%(out[t],np.mean(res)))
print('film - rough %.4f'%(out['film']-out['rough']))
