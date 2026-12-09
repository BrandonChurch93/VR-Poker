import numpy as np, json
d=np.load('out/work/vince_head/head.npz',allow_pickle=True)
GEO=json.load(open('out/work/vince_head/geometry.json')); sh=np.array(GEO['record']['originShiftM'])
SC=json.load(open('pipeline/heads/vince/sculpt.json')); NZ=SC['nose']; TP=NZ['tip']; WG=NZ['wing']; KJ=NZ['joinSharp']
V=d['verts']+sh; P=d['part']; polys=d['polys']; sk=P=='skin'
rec=GEO['record']['nose']; root_y,root_z=rec['rootM']
def place(c,sgn=1): return np.array([sgn*c[0]*1e-3, root_y-c[1]*1e-3, root_z-c[2]*1e-3])
tc=place(TP['c']); th=np.array(TP['half'])*1e-3; wh=np.array(WG['half'])*1e-3
BALLS=[(tc,th,TP['roundXY'],TP['roundYZ'],TP['halfBehindMm']*1e-3)]+[(place(WG['c'],s),wh,2.0,2.0,WG['halfBehindMm']*1e-3) for s in (1,-1)]
def gauges(P):
    G=[]
    for c,half,m,n,behind in BALLS:
        D=P-c; hz=np.where(D[:,2]>0,half[2],half[3]); hy=np.where(D[:,1]>0,behind,half[1])
        G.append(((np.abs(D[:,0])/half[0])**m+(np.abs(D[:,1])/hy)**n+(np.abs(D[:,2])/hz)**n)**(1.0/n))
    return np.array(G)
def body(P):
    G=gauges(P); g0=G.min(0); return g0-np.log(np.exp(-KJ*(G-g0)).sum(0))/KJ
tr=[]
for p in polys:
    p=[int(x) for x in p]
    if sk[p[0]]:
        tr.append(p[:3]); 
        if p[3]!=p[0] and p[3]>=0 and p[3]!=p[2]: tr.append([p[0],p[2],p[3]])
tr=np.array(tr)
cb=V[tr].mean(1); b=body(cb); m=np.abs(b-1)<0.04
tb=tr[m]; cb=cb[m]; eps=1e-4
grad=np.c_[body(cb+[eps,0,0])-body(cb-[eps,0,0]),body(cb+[0,eps,0])-body(cb-[0,eps,0]),body(cb+[0,0,eps])-body(cb-[0,0,eps])]
nb=np.cross(V[tb[:,1]]-V[tb[:,0]],V[tb[:,2]]-V[tb[:,0]])
f=(nb*grad).sum(1)/(np.linalg.norm(nb,axis=1)*np.linalg.norm(grad,axis=1)+1e-20); f*=np.sign(np.median(f))
print('on body',len(tb),'facing in',int((f<0).sum()))
c=(cb[f<0]-[0,root_y,root_z])*1000
# histogram by region: x, mm in front of root (-y), mm under root (-z)
import collections
H=collections.Counter()
for x,y,z in c: H[(int(np.sign(x))*int(abs(x)//6)*6, int((-y)//6)*6, int((-z)//6)*6)]+=1
for k,v in sorted(H.items(), key=lambda t:-t[1])[:25]: print('x',k[0],'front',k[1],'under',k[2],':',v)
