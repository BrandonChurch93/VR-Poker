import json, sys, numpy as np
# wing.py: from the trace of rest (world points of the head's draw), which hollow triangles lie behind the nostril wing's rows in the four views, and after wallsIn-like moves
T=json.load(open('/tmp/mouth-proof/sal33/trace/sal_rough_seatC_rest.json')); xy=np.array(T['xy']).reshape(-1,6); F=np.array(T['index']).reshape(-1,3); W=xy[:,3:].copy()
z=np.load('/tmp/sal33/R/rings.npz'); n0=int(z['n_old']); ring=z['ring']; pt=z['pturn']; pp=z['part']
eyes={'seat':[0,1.25,0.898],'seatB':[0.02,1.25,0.898],'seatD':[-0.02,1.25,0.898],'seatC':[0,1.27,0.898]}; aim=np.array([0,1.20,-0.859])
fov=2*np.arctan(np.tan(np.radians(35))/3); S=1080
def proj(Wp,eye):
    eye=np.array(eye,float); f=aim-eye; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=Wp-eye; x=d@r; y=d@u; zz=d@f; k=1/np.tan(fov/2)
    return np.stack([(x/zz*k+1)/2*S,(1-y/zz*k)/2*S],1), zz
p,_=proj(W,eyes['seatC']); print('check projection against the trace, largest px apart:',float(np.abs(p-xy[:,:2]).max()))
wing=[1337,2002,2798]; hol=np.nonzero((np.arange(len(F))>=10834))[0]
piece_part=np.zeros(len(W),int); piece_part[n0:n0+517]=pp
holtri=np.array([r for r in hol if (piece_part[F[r]]==5).all()])
def cross2(a,b): return a[...,0]*b[...,1]-a[...,1]*b[...,0]
def tri_overlap(P,ta,tb,margin):
    # sample points of ta (grown by margin) against tb
    A=P[F[ta]]; c=A.mean(0); pts=[c]+[c+(q-c)*(1+margin/max(np.linalg.norm(q-c),1e-9)) for q in A]+[(A[i]+A[(i+1)%3])/2 for i in range(3)]
    B=P[F[tb]]; d=cross2(B[1]-B[0],B[2]-B[0])
    if abs(d)<1e-12: return False
    for q in pts:
        w1=cross2(B[1]-q,B[2]-q)/d; w2=cross2(B[2]-q,B[0]-q)/d; w3=1-w1-w2
        if min(w1,w2,w3)>=0: return True
    return False
def behind(Wn,margin=3.0):
    out={}
    for k,e in eyes.items():
        P,_=proj(Wn,e); hit=sorted({int(h) for w in wing for h in holtri if tri_overlap(P,w,h,margin)}); out[k]=hit
    return out
print('as fitted:',behind(W))
mid=W[n0:n0+517][pp==5].mean(0)
def moved(rings,t0,t1,mm):
    Wn=W.copy(); sel=np.nonzero((pp==5)&np.isin(ring,rings)&(pt>=t0-1e-6)&(pt<=t1+1e-6))[0]
    for r in sel:
        d=mid-Wn[n0+r]; d/=np.linalg.norm(d); Wn[n0+r]+=d*mm*0.001
    return Wn,[int(n0+r) for r in sel]
for rings,t0,t1 in (([2],0.357,0.357),([1,2],0.286,0.429),([1,2,3],0.286,0.429),([1,2,3],0.214,0.5)):
    for mm in (4,6,8,10,12,15):
        Wn,sel=moved(rings,t0,t1,mm); b=behind(Wn); tot=sum(len(v) for v in b.values())
        print(rings,t0,t1,mm,'points',len(sel),'hollow rows behind the wing (3 px margin), four views:',{k:len(v) for k,v in b.items()})
        if tot==0: break
print('--- straight down in the head frame')
import struct
raw=open('/tmp/sal33/Z9/sal-head.rough.glb','rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
head=[n for n in g['nodes'] if n.get('name')=='head'][0]; pr=g['meshes'][head['mesh']]['primitives'][0]
ac=g['accessors'][pr['attributes']['POSITION']]; bv=g['bufferViews'][ac['bufferView']]
P=np.frombuffer(raw,'<f4',ac['count']*3,b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,3).astype(float)
X=np.concatenate([P,np.ones((len(P),1))],1); M,res,_,_=np.linalg.lstsq(X,W,rcond=None); print('fit of file rest to world, largest mm apart:',float(np.abs(X@M-W).max()*1000))
down=np.array([0,-1.0,0])@M[:3]; down/=np.linalg.norm(down)
acp=g['accessors'][pr['attributes']['_PART']]; bvp=bv=g['bufferViews'][acp['bufferView']]
part=np.frombuffer(raw,{5126:'<f4',5121:'u1'}[acp['componentType']],acp['count'],b0+bvp.get('byteOffset',0)+acp.get('byteOffset',0)).round().astype(int)
for q,nm in ((1,'upper teeth'),(4,'gums'),(5,'hollow'),(3,'tongue')):
    m=(part==q)&(P[:,0]<-0.008); print(nm,'his right side (x < -8 mm): y from',round(P[m,1].min()*1000,1),'to',round(P[m,1].max()*1000,1),'z from',round(P[m,2].min()*1000,1),'to',round(P[m,2].max()*1000,1))
m4=(part==4)&(P[:,1]>-0.085); print('upper gum points (y > -85):',int(m4.sum()),'top y',round(P[m4,1].max()*1000,1))
for r_ in (1,2,3):
    sel=np.nonzero((pp==5)&(ring==r_))[0]; print('ring',r_,[(round(float(pt[s]),3),np.round(P[n0+s]*1000,1).tolist()) for s in sel if 0.2<pt[s]<0.52])
def movedown(rings,t0,t1,toY):
    Wn=W.copy(); sel=np.nonzero((pp==5)&np.isin(ring,rings)&(pt>=t0-1e-3)&(pt<=t1+1e-3))[0]; mx=0
    for r in sel:
        d=max(0.0,P[n0+r,1]-toY*0.001); Wn[n0+r]+=down*d; mx=max(mx,d)
    return Wn,[int(n0+r) for r in sel],mx*1000
for rings,t0,t1 in (([1,2,3],0.25,0.5),([1,2,3],0.2,0.5)):
    for toY in (-52,-55,-58,-60,-62,-65):
        Wn,sel,mx=movedown(rings,t0,t1,toY); b=behind(Wn); print(rings,t0,t1,'top brought down to y',toY,'points',len(sel),'farthest mm',round(mx,1),'hollow rows behind the wing:',{k:len(v) for k,v in b.items()})
print('--- fewer points')
for rings,t0,t1 in (([2,3],0.25,0.45),([2],0.25,0.45),([1,2],0.25,0.45),([1,2,3],0.25,0.45),([2,3],0.25,0.5)):
    for toY in (-54,-56,-58,-60,-62):
        Wn,sel,mx=movedown(rings,t0,t1,toY); b=behind(Wn); print(rings,t0,t1,'down to y',toY,'points',sel,'farthest mm',round(mx,1),'rows behind the wing:',{k:len(v) for k,v in b.items()})
        if sum(len(v) for v in b.values())==0: break
print('--- the fitted trial file')
def filepts(path):
    raw=open(path,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); b0=20+jl+8
    head=[n for n in g['nodes'] if n.get('name')=='head'][0]; pr=g['meshes'][head['mesh']]['primitives'][0]
    ac=g['accessors'][pr['attributes']['POSITION']]; bv=g['bufferViews'][ac['bufferView']]
    return np.frombuffer(raw,'<f4',ac['count']*3,b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,3).astype(float)
if len(sys.argv)>1:
    Pn=filepts(sys.argv[1]); Wn=np.concatenate([Pn,np.ones((len(Pn),1))],1)@M; ch=np.nonzero(np.abs(Pn-P).max(1)>1e-7)[0]; print('points that differ from the pair as built:',ch.tolist()); print('hollow rows behind the wing (3 px margin):',behind(Wn)); print('with 6 px margin:',behind(Wn,6.0))
    # the roof against the upper gum and teeth: points of parts 1 and 4 that stand above the hollow's roof triangles (ray straight up meets no hollow triangle)
