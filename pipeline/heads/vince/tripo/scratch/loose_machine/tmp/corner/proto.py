import sys, json, numpy as np
sys.dont_write_bytecode=True; H='/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0,H); import mouth_read as mr
B=H+'/built'; gf=mr.load(B+'/vince-head.film.glb'); gr=mr.load(B+'/vince-head.rough.glb'); hf=gf['head']; hr=gr['head']
W=dict(json.load(open('/tmp/vh/reader2/w2.json'))['laugh'])
for s in ('Left','Right'): W['mouthSmile'+s]=0.98
def D(g,h,n): return g['acc'](h['targets'][h['names'].index(n)]['POSITION']).astype(np.float64)
Df={n:D(gf,hf,n) for n in W if n in hf['names']}; Dr0={n:D(gr,hr,n) for n in W if n in hr['names']}
def read(P,Dm,part=None):
    out=[]
    for side,sel in (('Left',P[:,0]>0.015),('Right',P[:,0]<-0.015)):
        d=Dm['mouthSmile'+side][:,1].copy(); d[~sel]=-1; idx=np.argsort(-d)[:8]; out.append(sum(Dm[n][idx,1]*w for n,w in W.items() if n in Dm).mean()*1e3)
    return out
rf=read(hf['P'],Df); print('film L %.2f R %.2f mean %.4f'%(rf[0],rf[1],np.mean(rf)/100.65)); r0=read(hr['P'],Dr0); print('rough as built L %.2f R %.2f mean %.4f'%(r0[0],r0[1],np.mean(r0)/100.65))
for shapes in (('mouthSmile',),('mouthSmile','jawOpen'),'all'):
  for R in (0.003,0.004,0.005,0.006,0.008):
    Dr={n:v.copy() for n,v in Dr0.items()}; most=0; npts=0
    for side,sel in (('Left',hf['P'][:,0]>0.015),('Right',hf['P'][:,0]<-0.015)):
        d=Df['mouthSmile'+side][:,1].copy(); d[~sel]=-1; top=np.argsort(-d)[:8]; c=hf['P'][top].mean(0)
        r=np.linalg.norm(hr['P']-c,axis=1); u=np.clip(1-r/R,0,1); w=u*u*(3-2*u); w[hr['part']!=0]=0; npts+=int((w>0).sum())
        for n in Dr:
            ok = shapes=='all' or any(n==s+side or n==s for s in shapes)
            if not ok or (n.endswith('Left') and side=='Right') or (n.endswith('Right') and side=='Left'): continue
            V=Df[n][top].mean(0); ch=w[:,None]*(V-Dr[n]); most=max(most,np.linalg.norm(ch,axis=1).max()); Dr[n]=Dr[n]+ch
    rr=read(hr['P'],Dr); print(shapes,'R %.0f mm: rough L %.2f R %.2f mean %.4f | film - rough %.4f | points %d, most change of a shape mm %.2f'%(R*1e3,rr[0],rr[1],np.mean(rr)/100.65,(np.mean(rf)-np.mean(rr))/100.65,npts,most*1e3))
