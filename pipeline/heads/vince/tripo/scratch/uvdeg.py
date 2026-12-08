import numpy as np, sys
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
V=d['verts']*1000; P=d['part']; polys=d['polys']; uv=d['uv']
sk=P=='skin'
tr=[]
for p in polys:
    p=[int(x) for x in p if x>=0]
    if sk[p[0]]:
        for i in range(1,len(p)-1): tr.append((p[0],p[i],p[i+1]))
tr=np.array(tr)
A=V[tr[:,0]];B=V[tr[:,1]];C=V[tr[:,2]]
n=np.cross(B-A,C-A); a3=np.linalg.norm(n,axis=1)/2
ua=uv[tr[:,0]];ub=uv[tr[:,1]];uc=uv[tr[:,2]]
a2=((ub-ua)[:,0]*(uc-ua)[:,1]-(ub-ua)[:,1]*(uc-ua)[:,0])/2
r=a2/np.maximum(a3,1e-9)
med=np.median(np.abs(r))
ce=(A+B+C)/3
nose=(np.abs(ce[:,0])<45)&(ce[:,1]<-38)&(ce[:,2]<-20)&(ce[:,2]>-72)
sgn=np.sign(np.median(r))
print('median uv area per mm2',med,'sign',sgn)
print('nose triangles',int(nose.sum()),'flipped',int((nose&(r*sgn<0)).sum()),'under 2% of median',int((nose&(np.abs(r)<0.02*med)).sum()),'under 5%',int((nose&(np.abs(r)<0.05*med)).sum()))
allm=np.ones(len(tr),bool)
print('all skin',len(tr),'flipped',int(((r*sgn<0)).sum()),'under 2%',int(((np.abs(r)<0.02*med)).sum()))
if len(sys.argv)>1:
    m=nose&(ce[:,0]>28)&((r*sgn<0)|(np.abs(r)<0.02*med))
    for c,rr in zip(ce[m],r[m]/med*sgn): print(c.round(1),round(float(rr),3))
