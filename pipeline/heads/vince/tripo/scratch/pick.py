import json, sys, numpy as np
from scipy.spatial import cKDTree
sys.dont_write_bytecode=True; sys.path.insert(0,'pipeline/heads/vince/tripo'); import mouth_read as mr
g=mr.load(sys.argv[1]); h=g['head']; part=h['part']; J=g['json']
W=json.load(open(sys.argv[2])); tp=[n for n in J['nodes'] if n.get('name')=='toothpick'][0]; ride=tp['extras']['rideM']
t0=np.array(tp.get('translation',[0,0,0]),float); Pk=g['toothpick']['P'].astype(float)
print('pick: node translation mm',(t0*1e3).round(1),'rotation' ,tp.get('rotation'),'points',len(Pk))
for fn in sys.argv[3:]:
    w=W[fn]; Q=mr.posed(g,w); d=np.zeros(3)+sum(np.array(ride[k])*v for k,v in w.items() if k in ride)
    # the pick's points in the head's frame (as mouth_read holds the node's own points: add the node's place if they are local)
    K=Pk+d+(t0 if np.abs(Pk).max()<0.06 and np.linalg.norm(Pk.mean(0))<0.02 else 0)
    ax=K-K.mean(0); u,s,vt=np.linalg.svd(ax,full_matrices=False); a=vt[0]; tpar=ax@a; e0=K.mean(0)+a*tpar.min(); e1=K.mean(0)+a*tpar.max(); inner,outer=(e0,e1) if e0[2]<e1[2] else (e1,e0)
    rad=np.sqrt((ax**2).sum(1)-tpar**2).max()
    print(fn,'pick rides mm',(d*1e3).round(2),'| inner end mm',(inner*1e3).round(1),'outer end',(outer*1e3).round(1),'length %.1f mm thickest radius %.2f mm'%(np.linalg.norm(e1-e0)*1e3,rad*1e3))
    for nm,sel in (('skin',part==0),('upper teeth',part==1),('lower teeth',part==2),('tongue',part==3),('gums',part==4),('hollow',part==5)):
        tr=cKDTree(Q[sel]); 
        # along the axis from the inner end, every 1 mm: nearest point of the part to the axis
        L=np.linalg.norm(outer-inner); ts=np.arange(0,L,0.001); pts=inner[None]+np.outer(ts,(outer-inner)/L); dd,ii=tr.query(pts); k=int(np.argmin(dd))
        print('   nearest %-11s to the pick\'s axis: %.2f mm, %.1f mm along from the inner end'%(nm,dd[k]*1e3,ts[k]*1e3))
