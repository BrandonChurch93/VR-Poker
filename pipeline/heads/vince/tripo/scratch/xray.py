import numpy as np, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']*1000; P=d['part']; polys=d['polys']
tr=[];tp=[]
for p in polys:
    p=list(p)
    for i in range(1,len(p)-1): tr.append((p[0],p[i],p[i+1])); tp.append(P[p[0]])
tr=np.array(tr); tp=np.array(tp)
A=V[tr[:,0]];B=V[tr[:,1]];C=V[tr[:,2]]
def hits(y,z):
    # 2D barycentric in (y,z)
    p=np.array([y,z]); a=A[:,1:];b=B[:,1:];c=C[:,1:]
    v0=b-a;v1=c-a;v2=p-a
    den=v0[:,0]*v1[:,1]-v1[:,0]*v0[:,1]
    with np.errstate(all='ignore'):
        u=(v2[:,0]*v1[:,1]-v1[:,0]*v2[:,1])/den; v=(v0[:,0]*v2[:,1]-v2[:,0]*v0[:,1])/den
    m=(u>=0)&(v>=0)&(u+v<=1)&(np.abs(den)>1e-9)
    x=A[m,0]+u[m]*(B[m,0]-A[m,0])+v[m]*(C[m,0]-A[m,0])
    n=np.cross(B[m]-A[m],C[m]-A[m]); n/=np.linalg.norm(n,axis=1)[:,None]
    o=np.argsort(x)
    return [(round(float(x[i]),2),str(tp[m][i]),n[i].round(2).tolist(), np.abs(V[tr[m][i]]-V[tr[m][i]].mean(0)).max().round(1)) for i in o if abs(x[i])>8]
for y,z in ((-54.3,-49),(-55.6,-48.7),(-51,-58),(-50,-58.5),(-52,-57.5),(-60,-55)):
    print(y,z); [print('   ',h) for h in hits(y,z)]
