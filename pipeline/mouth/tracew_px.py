# pxw.py <trace json of tracew.mjs> <baked glb> "x,y": the px's 16 x 16 sub-samples; at each, every triangle of every traced draw that covers it,
# nearest first, with its draw, its part (head only), and whether it faces the eye (front) or away (back; not drawn by a one-sided material).
import sys, json, numpy as np
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
from collections import Counter
T=json.load(open(sys.argv[1])); x0,y0=[int(v) for v in sys.argv[3].split(',')]
g,b=glbio.load(sys.argv[2]); d=glbio.read_draw(g,b,'head'); part=np.round(d['attrs']['_PART'][:,0]).astype(int)
cam=T['cam']; S=T['size']; eye=np.array(cam['from'],float); aim=np.array(cam['aim'],float)
f=aim-eye; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(cam['fov'])/2)
def proj(W):
    v=W-eye; z=v@f; return np.stack([(v@r)/(z*t)*S/2+S/2, S/2-(v@u)/(z*t)*S/2, z],1)
NAMES={1:'upper teeth',2:'lower teeth',3:'tongue',4:'gums',5:'hollow',0:'skin'}
tris=[]
for D in T['draws']:
    W=np.array(D['world']).reshape(-1,3); P=proj(W); F=np.array(D['index']).reshape(-1,3) if D['index'] else np.arange(len(W)).reshape(-1,3)
    if D['name']=='head': print('head points',len(W),'glb points',len(part),'index equal',bool((F==d['idx'].astype(np.int64).reshape(-1,3)).all()),'material',D['material'],'side',D['side'],'transparent',D['transparent'])
    A,B,C=P[F[:,0]],P[F[:,1]],P[F[:,2]]
    lo=np.minimum(np.minimum(A,B),C); hi=np.maximum(np.maximum(A,B),C)
    k=np.nonzero((lo[:,0]<=x0+1)&(hi[:,0]>=x0)&(lo[:,1]<=y0+1)&(hi[:,1]>=y0))[0]
    for i in k: tris.append((D['name'],int(i),A[i],B[i],C[i],F[i],D['side']))
print('triangles whose box touches the px:',len(tris))
N=16; first=Counter(); firstdrawn=Counter(); rows={}
for sy in range(N):
    for sx in range(N):
        p=np.array([x0+(sx+.5)/N,y0+(sy+.5)/N]); hits=[]
        for (nm,i,A,B,C,F,side) in tris:
            area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
            if abs(area)<1e-12: continue
            w0=((B[0]-p[0])*(C[1]-p[1])-(B[1]-p[1])*(C[0]-p[0]))/area; w1=((C[0]-p[0])*(A[1]-p[1])-(C[1]-p[1])*(A[0]-p[0]))/area; w2=1-w0-w1
            if min(w0,w1,w2)<0: continue
            z=1/(w0/A[2]+w1/B[2]+w2/C[2])
            front = area<0  # picture's y runs down: a triangle wound counter-clockwise to the eye has a negative area here
            pt = tuple(sorted(set(NAMES[int(part[j])] for j in F))) if nm=='head' else ()
            hits.append((z,nm,i,'front' if front else 'back',pt,side))
        hits.sort()
        if not hits: first['nothing']+=1; continue
        h=hits[0]; first[(h[1],h[3],h[4])]+=1
        drawn=[h for h in hits if h[3]=='front' or h[5]==2]
        if drawn: hd=drawn[0]; firstdrawn[(hd[1],hd[3],hd[4])]+=1; rows.setdefault((hd[1],hd[2],hd[3],hd[4]),[]).append((round(hd[0],4),[(round(q[0],4),q[1],q[2],q[3],q[4]) for q in hits[:5]]))
        else: firstdrawn['nothing drawn']+=1
print('nearest triangle of all, by sub-sample (of 256):'); [print('  ',v,k) for k,v in first.most_common()]
print('nearest DRAWN triangle (front, or two-sided), by sub-sample:'); [print('  ',v,k) for k,v in firstdrawn.most_common()]
for k,v in rows.items():
    if k[0]=='head' and any(n!='skin' for n in k[3]):
        print('piece triangle first drawn:',k,'at',len(v),'sub-samples; one stack, nearest first:'); [print('     ',q) for q in v[0][1]]
        F=[t for t in tris if t[0]=='head' and t[1]==k[1]][0]
        print('     its points',F[5].tolist(),'parts',[int(part[j]) for j in F[5]],'picture places',np.round(np.array([F[2],F[3],F[4]]),2).tolist())
# the stack at the px's middle and its four corners, and the check of the picture places against the still
print('--- stacks')
for (dx,dy) in ((.5,.5),(.02,.02),(.98,.02),(.02,.98),(.98,.98)):
    p=np.array([x0+dx,y0+dy]); hits=[]
    for (nm,i,A,B,C,F,side) in tris:
        area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
        if abs(area)<1e-12: continue
        w0=((B[0]-p[0])*(C[1]-p[1])-(B[1]-p[1])*(C[0]-p[0]))/area; w1=((C[0]-p[0])*(A[1]-p[1])-(C[1]-p[1])*(A[0]-p[0]))/area; w2=1-w0-w1
        if min(w0,w1,w2)<0: continue
        z=1/(w0/A[2]+w1/B[2]+w2/C[2]); pt=sorted(set(int(part[j]) for j in F)) if nm=='head' else []
        hits.append((round(z*1000,2),nm,i,'front' if area<0 else 'back',pt))
    print((dx,dy),sorted(hits))
if len(sys.argv)>4:
    from PIL import Image
    a=np.asarray(Image.open(sys.argv[4]).convert('RGB')).astype(int); pl=np.asarray(Image.open(sys.argv[5]).convert('RGB')).astype(int)
    m=np.abs(a-pl).sum(2)>12; ys,xs=np.nonzero(m); big=(ys<635)
    D=[q for q in T['draws'] if q['name']=='head'][0]; P=proj(np.array(D['world']).reshape(-1,3)); pp=P[part>0]
    print('still: painted px box x',xs[big].min(),xs[big].max(),'y',ys[big].min(),ys[big].max(),'| piece points in the picture: x',round(pp[:,0].min(),1),round(pp[:,0].max(),1),'y',round(pp[:,1].min(),1),round(pp[:,1].max(),1))
    # points of the piece nearest the px
    dd=np.hypot(P[:,0]-(x0+.5),P[:,1]-(y0+.5)); o=np.argsort(dd)[:8]
    print('nearest points to the px in the picture:',[(int(i),int(part[i]),round(float(dd[i]),2),round(float(P[i,2])*1000,2)) for i in o])
    o=[i for i in np.argsort(dd) if part[i]>0][:8]
    print('nearest PIECE points:',[(int(i),int(part[i]),round(float(dd[i]),2),np.round(P[i],2).tolist()) for i in o])
print('--- every triangle whose box touches the px, by its nearest corner')
for (nm,i,A,B,C,F,side) in sorted(tris,key=lambda q:min(q[2][2],q[3][2],q[4][2])):
    area=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])
    print(' ',nm,i,'parts',sorted(set(int(part[j]) for j in F)) if nm=='head' else '-','front' if area<0 else 'back','depth mm',round(min(A[2],B[2],C[2])*1000,1),'..',round(max(A[2],B[2],C[2])*1000,1),'area px2',round(abs(area)/2,3))
