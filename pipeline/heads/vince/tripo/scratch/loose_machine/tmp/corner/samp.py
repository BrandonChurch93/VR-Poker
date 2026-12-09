import sys, json, numpy as np
from scipy.spatial import cKDTree
sys.dont_write_bytecode=True; H='/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo'; sys.path.insert(0,H); import mouth_read as mr
B=H+'/built'; gf=mr.load(B+'/vince-head.film.glb'); gr=mr.load(B+'/vince-head.rough.glb'); hf=gf['head']; hr=gr['head']
W=dict(json.load(open('/tmp/vh/reader2/w2.json'))['laugh'])
for s in ('Left','Right'): W['mouthSmile'+s]=0.98
sk=hf['part']==0; tr=cKDTree(hf['P'][sk]); fi=np.where(sk)[0]
d,j=tr.query(hr['P']); j=fi[j]
def D(g,h,n): return g['acc'](h['targets'][h['names'].index(n)]['POSITION']).astype(np.float64)
for side,sel in (('Left',hr['P'][:,0]>0.015),('Right',hr['P'][:,0]<-0.015)):
    n='mouthSmile'+side; dr=D(gr,hr,n); df=D(gf,hf,n)
    a=dr[:,1].copy(); a[~sel]=-1; idx=np.argsort(-a)[:8]
    print(side,'rough top 8: own dy',np.round(dr[idx,1]*1e3,2).tolist()); print('   film dy at the nearest film point',np.round(df[j[idx],1]*1e3,2).tolist(),'at mm',np.round(d[idx]*1e3,2).tolist())
    # if the rough took the film's field at its points: its top 8
    b=df[j,1].copy(); b[~sel]=-1; b[hr['part']!=0]=-1; i2=np.argsort(-b)[:8]; print('   with the film field sampled at rough points: top 8',np.round(b[i2]*1e3,2).tolist(),'mean %.2f (own mean %.2f, film top 8 mean %.2f)'%(b[i2].mean()*1e3,dr[idx,1].mean()*1e3,np.sort(np.where((hf['P'][:,0]>0.015) if side=='Left' else (hf['P'][:,0]<-0.015),df[:,1],-1))[-8:].mean()*1e3))
    for nm in ('jawOpen',):
        print('   jawOpen dy own',np.round(D(gr,hr,nm)[idx,1]*1e3,2).tolist(),'film at nearest',np.round(D(gf,hf,nm)[j[idx],1]*1e3,2).tolist())
    # how many film points over the levels
    fsel=(hf['P'][:,0]>0.015) if side=='Left' else (hf['P'][:,0]<-0.015); v=df[fsel,1]*1e3; vr=dr[sel,1]*1e3
    for lv in (25,24,23,22,21,20): print('   points with dy over %d mm: film %d rough %d'%(lv,(v>lv).sum(),(vr>lv).sum()))
