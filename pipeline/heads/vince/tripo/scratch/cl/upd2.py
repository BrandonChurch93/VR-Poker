import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/tmp/vh/aa'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import cam, soft, numpy as np, json, mouth_read as mr
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700)
tier=sys.argv[1]; glb='/tmp/vh/fl/sh/u/vince-head.%s.glb'%tier; P,Q,part,tris,sb=cam.posed(glb); n=len(P); z=np.load('/tmp/vh/cl/uf_%d.npz'%n); g=mr.load(glb); h=g['head']; N=g['acc'](g['json']['meshes'][h['node']['mesh']]['primitives'][0]['attributes']['NORMAL']).astype(float)
near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
attr=np.stack([(part==1).astype(float),(part==0).astype(float),sb.astype(float),N[:,1]],1); who,out,T=cam.raster(Q,tris,attr,PF,BOX,near)
row=out[...,0]>0.5; skin=(out[...,1]>0.5)&(out[...,2]<0.12)&(who>=0); cols=np.nonzero(row.any(0))[0]; cnt={}; ex=[]
for x in cols[len(cols)//3:2*len(cols)//3]:
    t=np.nonzero(row[:,x])[0].min()
    for k in range(1,5):
        y=t-k
        if y>=0 and skin[y,x]:
            tr=T[who[y,x]]; key=tuple(sorted(('line' if z['line'][i] else 'behind' if z['sbg'][i] else 'jaw' if z['jaw'][i] else 'down' if z['dg'][i] else 'crest' if z['first'][i] else 'fwd' if z['fwd'][i] else 'other') for i in tr)); cnt[key]=cnt.get(key,0)+1
            if out[y,x,3]<-0.3 and len(ex)<400: ex.append((int(x),k,round(float(out[y,x,3]),2),[ (round(float(z['h'][i])*1e3,2), round(float(z['dy'][i])*1e3,2), round(float(N[i,1]),2), round(float(z['fade'][i]),2), round(float(P[i,0])*1e3,1), round(float(z['Qz'][i])*1e3,1)) for i in tr]))
for k,v in sorted(cnt.items(),key=lambda kv:-kv[1])[:12]: print(v,k)
for e in ex[::16]: print(e)
