"""surf.py <dir>: is the rough's SURFACE at the corner lower in the laugh than the film's? At each film point of the corner's patch (within R of the middle of film's 8 highest smile points) the rough's surface move = its nearest rough triangle's three points' moves by weight."""
import sys, json, numpy as np, importlib.util
from scipy.spatial import cKDTree
sys.dont_write_bytecode=True; H='/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0,H); import mouth_read as mr
src=open(H+'/fit_head.py').read(); i=src.index('def nearest_on_triangles'); j=src.index('\ndef ',i+10); ns={'np':np}; exec(src[i:j],ns); near=ns['nearest_on_triangles']
B=sys.argv[1]; gf=mr.load(B+'/vince-head.film.glb'); gr=mr.load(B+'/vince-head.rough.glb'); hf=gf['head']; hr=gr['head']
W=dict(json.load(open('/tmp/vh/reader2/w2.json'))['laugh'])
for s in ('Left','Right'): W['mouthSmile'+s]=0.98
def D(g,h,n): return g['acc'](h['targets'][h['names'].index(n)]['POSITION']).astype(np.float64)
Mf=mr.posed(gf,W)-hf['P']; Mr=mr.posed(gr,W)-hr['P']
Tr=hr['T'][(hr['part'][hr['T']]==0).all(1)]; a,b,c=(hr['P'][Tr[:,k]] for k in range(3))
for side,sel in (('Left',hf['P'][:,0]>0.015),('Right',hf['P'][:,0]<-0.015)):
    d=D(gf,hf,'mouthSmile'+side)[:,1].copy(); d[~sel]=-1; top=np.argsort(-d)[:8]; mid=hf['P'][top].mean(0)
    for R in (0.0025,0.005,0.008):
        pts=np.where((np.linalg.norm(hf['P']-mid,axis=1)<R)&(hf['part']==0))[0]; err=[]
        for p in pts:
            w,d2=near(np.repeat(hf['P'][p][None],len(Tr),0),a,b,c); k=np.argmin(d2); mv=(Mr[Tr[k]]*w[k][:,None]).sum(0); err.append(mv[1]-Mf[p,1])
        err=np.array(err)*1e3; print(side,'within %.1f mm of the corner: %d film points; rough surface rise minus film rise mm: mean %+.2f, least %+.2f, most %+.2f; film rise mean %.2f'%(R*1e3,len(pts),err.mean(),err.min(),err.max(),Mf[pts,1].mean()*1e3))
