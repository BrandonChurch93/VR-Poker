"""A reduced piece against his surface: triangles facing against it (all, and those of the weld's strip), the strip's middles and every point to his surface.

  python3 -B ear_chk_weld.py <tier> <hisLeft|hisRight> <ear_low npz> [<folder of the cut's npz>]
"""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ear_surf
tier,side,f=sys.argv[1:4]
L=np.load(f); C=np.load(os.path.join(sys.argv[4] if len(sys.argv)>4 else os.path.dirname(os.path.abspath(f)),'ear_cut.%s.%s.npz'%(tier,side))); S=ear_surf.Surf(C['co'].astype(float),C['tri'].astype(np.int64))
co=L['co']; tri=L['tri']; mid=co[tri].mean(1); d,cp,tr=S.closest(mid); hn=np.cross(C['co'][C['tri'][tr,1]]-C['co'][C['tri'][tr,0]],C['co'][C['tri'][tr,2]]-C['co'][C['tri'][tr,0]]).astype(float); hn/=np.linalg.norm(hn,axis=1,keepdims=True)
n=np.cross(co[tri[:,1]]-co[tri[:,0]],co[tri[:,2]]-co[tri[:,0]]); ar=np.linalg.norm(n,axis=1)/2; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12); dot=(n*hn).sum(1)
w=L['weld']; st=(w[tri]>=0).any(1); dp,_,_=S.closest(co)
print(tier,side,'tris',len(tri),'against',int((dot<0).sum()),'of which strip',int(((dot<0)&st).sum()),'| strip tris',int(st.sum()),'strip mid to his mm mean/max',d[st].mean().round(3), d[st].max().round(3),'| points mean/p95/max',dp.mean().round(3),np.percentile(dp,95).round(3),dp.max().round(3),'welded pts to his',dp[w>=0].mean().round(3),dp[w>=0].max().round(3))
bad=np.nonzero((dot<0)&st)[0]; print('  strip against: mid',mid[bad].round(0).tolist()[:12],'area',ar[bad].round(2).tolist()[:12])
print('  strip dot min/mean',dot[st].min().round(2),dot[st].mean().round(2),'strip area',ar[st].sum().round(1),'strip tris under 0.2 mm2', int((ar[st]<0.2).sum()))
