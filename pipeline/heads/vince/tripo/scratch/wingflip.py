import numpy as np
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']*1000; P=d['part']; polys=d['polys']
sk=P=='skin'
tr=[]
for p in polys:
    p=list(p)
    if sk[p[0]]:
        for i in range(1,len(p)-1): tr.append((p[0],p[i],p[i+1]))
tr=np.array(tr)
ry=-56.34; rz=22.0
for sgn in (1,-1):
    c=np.array([sgn*24,ry+1.7,rz-75]); h=np.array([12.5,18.3,17.5])
    ce=V[tr].mean(1); F=(((ce-c)/h)**2).sum(1)
    m=(F<1.25)
    n=np.cross(V[tr[:,1]]-V[tr[:,0]],V[tr[:,2]]-V[tr[:,0]])
    g=(ce-c)/h**2
    dots=(n*g).sum(1)/(np.linalg.norm(n,axis=1)*np.linalg.norm(g,axis=1)+1e-12)
    print('side',sgn,'triangles on the wing',int(m.sum()),'facing inward',int((m&(dots<0)).sum()),'under 0.3',int((m&(dots<0.3)).sum()))
tc=np.array([0,ry-24.5,rz-85.3]); ce=V[tr].mean(1)
m=(np.abs(ce[:,0])<40)&(ce[:,1]<-40)&(ce[:,2]<-25)&(ce[:,2]>-70)
n=np.cross(V[tr[:,1]]-V[tr[:,0]],V[tr[:,2]]-V[tr[:,0]]); n/= (np.linalg.norm(n,axis=1)[:,None]+1e-12)
print('nose triangles facing backward (ny>0.3)',int((m&(n[:,1]>0.3)).sum()),'of',int(m.sum()))
