import json, struct, numpy as np, sys
sys.dont_write_bytecode=True; sys.path.insert(0,'/home/user/workspace/VR-Poker/pipeline/look/bench/donnie_hair/tripo')
from scipy.spatial import cKDTree
from tripo_hair_fit import Surface
H='/tmp/tripo/hair/b1126/'
exec(open('/tmp/tripo/hair/b1111/prep.py').read().split("H='/tmp/tripo/hair/b1111/'")[1].split('out={}')[0])
out={}; MM=498.95; o=np.array([-0.0018,0.4738,0.1993])
for tier in ('film','rough'):
    j,B=glb(H+'s_sal-head.%s.glb'%tier); m=mesh(j,B,'head'); pt=m['part'][m['tri']]; skin=(pt==0).all(1); print('sal',tier,'triangles',len(pt),'all skin',int(skin.sum()),'mixed',int(((pt==0).any(1)&~skin).sum()))
    z=np.load('/tmp/tripo/out/hair/sal_hair.%s.npz'%tier); my=z['co'].astype(np.float64); r=int(z['trianglesBeforeTheRim']); body=np.unique(z['tri'].reshape(-1,3)[:r])
    used=np.unique(m['tri'][skin]); re=np.full(len(m['co']),-1); re[used]=np.arange(len(used)); S=Surface(m['co'][used]*1000,re[m['tri'][skin]],True)
    def dist(s,R,t):
        g=(s*(R@my[body].T).T+t)*1000; q=S.nearest(g); return q
    s,R,t=MM/1000,np.eye(3),-o*MM/1000; q=dist(s,R,t); d=np.abs(q[2]); print(' stated frame: my body points to his skin mm 5/50/95/most',np.percentile(d,[5,50,95]).round(2),d.max().round(2))
    # closest-point fit for the record (scale, turn, shift)
    X=my[body]
    for it in range(40):
        g=(s*(R@X.T).T+t)*1000; q=S.nearest(g); dd=np.abs(q[2]); ok=dd<np.percentile(dd,80); s,R,t=procrustes(X[ok],q[0][ok]/1000)
    q=dist(s,R,t); d2=np.abs(q[2]); ang=np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))); print(' closest-point fit: s',s,'t',t,'origin in file',(-np.linalg.solve(s*R,t)).round(4),'turn deg',ang,'mm 5/50/95/most',np.percentile(d2,[5,50,95]).round(2),d2.max().round(2))
    out['sal.'+tier]=dict(s=MM/1000,R=np.eye(3).tolist(),t=(-o*MM/1000).tolist(),how="his head builder's statement of about 1:57 PM MT: 498.95 mm a unit, origin X -0.0018, Y 0.4738, Z 0.1993 in the file's frame",myBodyPointsToHisSkinInThatFrame_mm_5_50_95_most=[float(v) for v in np.percentile(d,[5,50,95]).round(2).tolist()+[d.max().round(2)]],closestPointFitForTheRecord=dict(s=float(s),t=t.tolist(),turnDeg=float(ang),mm_5_50_95_most=[float(v) for v in np.percentile(d2,[5,50,95]).round(2).tolist()+[d2.max().round(2)]]))
    s0,t0=MM/1000,-o*MM/1000; np.savez(H+'sal.scalp.%s.npz'%tier,co=(m['co']-t0)/s0,tri=m['tri'][skin])
json.dump(out,open(H+'frames.json','w'),indent=1)
