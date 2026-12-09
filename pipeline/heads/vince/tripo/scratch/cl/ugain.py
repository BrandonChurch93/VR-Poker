import sys; sys.path.insert(0,'/tmp/vh/fit'); sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import cam, lit, numpy as np, json, mouth_read as mr
PF=json.load(open('/tmp/vh/fit/cam.json'))['p']; BOX=(380,330,860,700); tier='film'
def ras(glb):
    P,Q,part,tris,sb=cam.posed(glb); near=(np.abs(Q[:,0])<0.075)&(Q[:,1]>-0.17)&(Q[:,1]<-0.05)&(Q[:,2]>-0.06)
    attr=np.stack([part.astype(float),sb.astype(float)],1); who,out,T=cam.raster(Q,tris,attr,PF,BOX,near); return P,who,out,T
P,wa,oa,Ta=ras('/tmp/vh/fl/sh/m3/vince-head.film.glb'); P,wb,ob,Tb=ras('/tmp/vh/cl/w/vince-head.film.glb'); z=np.load('/tmp/vh/cl/uf_%d.npz'%len(P))
ska=(wa>=0)&(np.round(oa[...,0])==0)&(oa[...,1]<0.5); skb=(wb>=0)&(np.round(ob[...,0])==0)&(ob[...,1]<0.5); g=skb&~ska
print('gained',g.sum(),'what stood there before:',dict(zip(*np.unique(np.where(wa[g]>=0,np.round(oa[g][:,0]),-1).astype(int),return_counts=True))))
cols=np.nonzero(g.any(0))[0]; worst=sorted(cols,key=lambda x:-g[:,x].sum())[:6]
for x in sorted(worst):
    ys=np.nonzero(g[:,x])[0]; y=ys.max(); tr=Tb[wb[y,x]]
    print('col',x,'gain',len(ys),'y',ys.min(),ys.max(),'was part',int(round(oa[y,x,0])) if wa[y,x]>=0 else -1,[(('down' if z['dg'][i] else 'crest' if z['first'][i] else 'fwd' if z['fwd'][i] else 'other'),'h over edge %.2f'%(z['h'][i]*1e3),'over line %.2f'%(z['hl'][i]*1e3),'dy %.2f'%(z['dy'][i]*1e3),'hc %.2f'%(z['hc'][i]*1e3),'x %.1f'%(P[i,0]*1e3),'z %.1f'%(z['Qz'][i]*1e3)) for i in tr])
