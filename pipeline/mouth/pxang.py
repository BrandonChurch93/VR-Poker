import sys, json, numpy as np
# pxang.py <trace json> "x,y;..." : for each px, every triangle whose picture comes within 0.75 px of the px's middle: row, part by row number (>= first piece row given), facing, angle of its plane to the line of sight, picture area in px, ndc depth there
tj,what,first=sys.argv[1],sys.argv[2],int(sys.argv[3])
T=json.load(open(tj)); xy=np.array(T['xy']).reshape(-1,6); F=np.array(T['index']).reshape(-1,3); cam=np.array(T['camPos'])
S=xy[:,:2]; Z=xy[:,2]; W=xy[:,3:]
A,B,C=S[F[:,0]],S[F[:,1]],S[F[:,2]]; area=((B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0]))/2
n=np.cross(W[F[:,1]]-W[F[:,0]],W[F[:,2]]-W[F[:,0]]); nn=np.linalg.norm(n,axis=1); n=n/np.where(nn==0,1,nn)[:,None]
v=cam-W[F].mean(1); v/=np.linalg.norm(v,axis=1)[:,None]; ang=np.degrees(np.arccos(np.clip(np.abs((n*v).sum(1)),0,1)))
def dseg(p,a,b):
    ab=b-a; t=np.clip(((p-a)*ab).sum(1)/np.maximum((ab*ab).sum(1),1e-12),0,1); return np.linalg.norm(a+t[:,None]*ab-p,axis=1)
for q in what.split(';'):
    x,y=[int(t) for t in q.split(',')]; p=np.array([x+.5,y+.5])
    w0=((B[:,0]-p[0])*(C[:,1]-p[1])-(B[:,1]-p[1])*(C[:,0]-p[0])); w1=((C[:,0]-p[0])*(A[:,1]-p[1])-(C[:,1]-p[1])*(A[:,0]-p[0])); w2=2*area-w0-w1
    s=np.sign(area); ins=(area!=0)&(w0*s>=0)&(w1*s>=0)&(w2*s>=0)
    d=np.minimum(np.minimum(dseg(p,A,B),dseg(p,B,C)),dseg(p,C,A)); near=ins|(d<0.75)
    rows=np.nonzero(near)[0]
    zc=np.array([ (w0[r]*Z[F[r,0]]+w1[r]*Z[F[r,1]]+w2[r]*Z[F[r,2]])/(2*area[r]) if area[r]!=0 else Z[F[r]].mean() for r in rows])
    o=np.argsort(zc); print('px',(x,y))
    for i in o[:8]:
        r=rows[i]; print('   row',int(r),'piece' if r>=first else 'skin','front' if area[r]<0 else 'back','inside' if ins[r] else 'edge at %.2f px'%d[r],'angle %.1f'%ang[r],'px area %.2f'%abs(area[r]),'depth %.6f'%zc[i],'depth span %.6f'%(Z[F[r]].max()-Z[F[r]].min()))
