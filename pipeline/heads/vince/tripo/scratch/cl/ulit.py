import sys; sys.path.insert(0,'/tmp/vh/fit'); import cam, lit, numpy as np
t='film'; b=lit.Head('%s/vince-head.%s.glb'%(sys.argv[1],t),t); z=np.load('/tmp/vh/cl/uf_%d.npz'%len(b.part))
attr=np.stack([b.sb.astype(float),b.fac,(b.part==0).astype(float)],1); who,out,T=cam.raster(b.Q,b.tris,attr,lit.PF,lit.BOX,b.near)
tint=out[...,0]>0.12; l=tint&(out[...,1]>0.5); x0,y0,x1,y1=lit.BX['upper']; sl=(slice(y0-lit.BOX[1],y1-lit.BOX[1]),slice(x0-lit.BOX[0],x1-lit.BOX[0])); m=np.zeros(l.shape,bool); m[sl]=l[sl]
ys,xs=np.nonzero(m); print('lit px with blue in the upper box',len(ys),'x',xs.min()+lit.BOX[0],xs.max()+lit.BOX[0],'y',ys.min()+lit.BOX[1],ys.max()+lit.BOX[1])
seen={}
for y,x in zip(ys,xs): seen[who[y,x]]=seen.get(who[y,x],0)+1
for ti,c in sorted(seen.items(),key=lambda kv:-kv[1])[:8]:
    print(c,[(('line' if z['line'][i] else 'behind' if z['sbg'][i] else 'jaw' if z['jaw'][i] else 'down' if z['dg'][i] else 'crest' if z['first'][i] else 'fwd' if z['fwd'][i] else 'other'),'over edge %.2f'%(z['h'][i]*1e3),'over line %.2f'%(z['hl'][i]*1e3),'dy %.2f'%(z['dy'][i]*1e3),'fade %.2f'%z['fade'][i],'x %.1f'%(b.P[i,0]*1e3),'z %.1f'%(z['Qz'][i]*1e3),'fac %.1f'%b.fac[i]) for i in T[ti]])
