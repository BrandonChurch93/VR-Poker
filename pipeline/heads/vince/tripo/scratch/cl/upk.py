import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import cam, numpy as np, json, mouth_read as mr
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700)
for tier in sys.argv[2:]:
    glb='%s/vince-head.%s.glb'%(sys.argv[1],tier); P,Q,part,tris,sb=cam.posed(glb); n=len(P); g=mr.load(glb); h=g['head']; N=g['acc'](g['json']['meshes'][h['node']['mesh']]['primitives'][0]['attributes']['NORMAL']).astype(float)
    near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    attr=np.stack([part.astype(float),sb.astype(float),N[:,1],Q[:,1],Q[:,2]],1); who,out,T=cam.raster(Q,tris,attr,PF,BOX,near)
    pk=np.where(who>=0,np.round(out[...,0]),-1).astype(int); row=pk==1; cols=np.nonzero(row.any(0))[0]; res={}; third=np.array_split(cols,3)
    for name,cc in zip(('picture-left third','middle third','picture-right third'),third):
        cnt={}
        for x in cc:
            t=np.nonzero(row[:,x])[0].min()
            for k in range(1,5):
                y=t-k; p=pk[y,x]; key='nothing' if p<0 else ('skin behind the line' if out[y,x,1]>0.5 else 'skin before the line, facing y %s -0.3'%('under' if out[y,x,2]<-0.3 else 'over')) if p==0 else 'part %d'%p; cnt[key]=cnt.get(key,0)+1
        print(tier,name,len(cc),'columns x 4 px:',dict(sorted(cnt.items(),key=lambda kv:-kv[1])),flush=True)
