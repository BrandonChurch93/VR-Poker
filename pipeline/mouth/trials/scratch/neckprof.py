import sys; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio, numpy as np, neck_front as nf
body,draws,mount,head=sys.argv[1:5]
g,b=glbio.load(body); names={n.get('name'):i for i,n in enumerate(g['nodes'])}
m=nf.world_of(g,names[mount])[:3,3]; hg,_=glbio.load(head); root={}
print('root taken',root.get('name'),root.get('translation'))
at=m+nf.world_of(hg,[i for i,n in enumerate(hg["nodes"]) if n.get("name")=="head"][0])[:3,3]
pts=[]
for name in draws.split(','):
    n=g['nodes'][names[name]]; print(name,{k:v for k,v in n.items() if k in ('skin','translation','rotation','scale')})
    for pr in g['meshes'][n['mesh']]['primitives']:
        P=glbio.as_float(g,pr['attributes']['POSITION'],glbio.acc(g,b,pr['attributes']['POSITION'])).astype(float); F=glbio.acc(g,b,pr['indices']).reshape(-1,3).astype(int)
        H=(P-at)*1000; tri=F[(H[F][:,:,1]>-260).any(1)]
        u,v=np.meshgrid(np.linspace(0,1,40),np.linspace(0,1,40)); mm=(u+v)<=1; u=u[mm]; v=v[mm]
        A,B,C=H[tri[:,0]][:,None,:],H[tri[:,1]][:,None,:],H[tri[:,2]][:,None,:]
        pts.append((A+u[None,:,None]*(B-A)+v[None,:,None]*(C-A)).reshape(-1,3))
pts=np.concatenate(pts); print('box',pts.min(0).round(0),pts.max(0).round(0))
for y in range(-110,-240,-10):
    s=pts[(np.abs(pts[:,1]-y)<3)]
    if len(s):
        c=s[np.abs(s[:,0])<4]
        print('y',y,'x',s[:,0].min().round(0),s[:,0].max().round(0),'z',s[:,2].min().round(0),s[:,2].max().round(0),'at the middle z',(c[:,2].min().round(0),c[:,2].max().round(0)) if len(c) else None)
