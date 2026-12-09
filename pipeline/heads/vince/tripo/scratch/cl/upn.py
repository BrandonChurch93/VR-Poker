"""scratch: in the band over the upper row at the laugh's still (stand-in eye): the file's rest normal against the posed surface's own normal."""
import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import cam, soft, numpy as np, json, mouth_read as mr
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700)
for tier in sys.argv[2:]:
    glb='%s/vince-head.%s.glb'%(sys.argv[1],tier); P,Q,part,tris,sb=cam.posed(glb); g=mr.load(glb); h=g['head']; N=g['acc'](h['json' if False else 'node'] and g['json']['meshes'][h['node']['mesh']]['primitives'][0]['attributes']['NORMAL']).astype(float)
    # posed geometric point normals (area weighted)
    def pn(X):
        fn=np.cross(X[tris[:,1]]-X[tris[:,0]],X[tris[:,2]]-X[tris[:,0]]); out=np.zeros_like(X)
        for k in range(3): np.add.at(out,tris[:,k],fn)
        return out/np.maximum(np.linalg.norm(out,axis=1,keepdims=True),1e-20)
    G0=pn(P); G1=pn(Q); near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    attr=np.concatenate([N,G0,G1,(part==1)[:,None].astype(float),(part==0)[:,None].astype(float),sb[:,None].astype(float),P,Q],1)
    who,out,T=cam.raster(Q,tris,attr,PF,BOX,near); r,u,v=cam.basis(*PF[:3])
    row=out[...,9]>0.5; skin=(out[...,10]>0.5)&(out[...,11]<0.12)&(who>=0); cols=np.nonzero(row.any(0))[0]; W=cols.max()-cols.min()+1; H=int(round(0.06*W)); rows=[]
    for x in cols:
        t=np.nonzero(row[:,x])[0].min()
        for k in range(1,2*H+1):
            y=t-k
            if y>=0 and skin[y,x]: rows.append((k,)+tuple(out[y,x,:9])+tuple(out[y,x,12:18]))
    R=np.array(rows); print(tier,'row width',W,'band',H,'skin px in 2 bands',len(R))
    for a,b in ((1,4),(4,8),(8,12),(12,H),(H,2*H)):
        m=(R[:,0]>=a)&(R[:,0]<=b)
        if not m.any(): continue
        n=R[m,1:4]; g0=R[m,4:7]; g1=R[m,7:10]; n/=np.linalg.norm(n,axis=1,keepdims=True); g1/=np.linalg.norm(g1,axis=1,keepdims=True); g0/=np.linalg.norm(g0,axis=1,keepdims=True)
        print('  px %2d to %2d over the teeth: %5d px | file\'s rest normal: mean y %+.2f, toward the eye %+.2f | rest surface\'s own: y %+.2f | posed surface\'s own: y %+.2f, toward the eye %+.2f | angle file normal to posed normal: mean %.1f deg | rest place y %.4f z %.4f, posed y %.4f z %.4f'%(a,b,m.sum(),n[:,1].mean(),(n@v).mean(),g0[:,1].mean(),g1[:,1].mean(),(g1@v).mean(),np.degrees(np.arccos(np.clip((n*g1).sum(1),-1,1))).mean(),R[m,11].mean(),R[m,12].mean(),R[m,14].mean(),R[m,15].mean()))
