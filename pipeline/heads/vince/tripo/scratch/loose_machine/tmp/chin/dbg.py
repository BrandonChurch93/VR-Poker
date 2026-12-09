import sys, numpy as np, struct, json
sys.dont_write_bytecode=True; sys.path.insert(0,'.')
import lip_teeth_row as LT, at_still as A
for tier in ('film','rough'):
    g=LT.load('/dev/shm/vh/pairs/x/vince-head.%s.glb'%tier); g2=LT.load('/dev/shm/vh/pairs/ct4/vince-head.%s.glb'%tier); pt=A.parts(g); grp=pt['grp']; part=g['part']; tri=g['tri']
    sk=tri[(part[tri]==0).all(1)]
    def own(Q):
        fn=np.cross(Q[sk[:,1]]-Q[sk[:,0]],Q[sk[:,2]]-Q[sk[:,0]]); o=np.zeros_like(Q)
        for k in range(3): np.add.at(o,grp[sk[:,k]],fn)
        o=o[grp]; n=np.linalg.norm(o,axis=1); return o, n
    a,na=own(g['P']); b,nb=own(g2['P'])
    print(tier, 'skin pts', (part==0).sum(), 'zero own', ((na==0)&(part==0)).sum(), 'norm range', na[part==0].min(), np.median(na[part==0]))
    moved=(g['P']!=g2['P']).any(1); print(' moved', moved.sum(), 'norms of moved', na[moved].min())
    au=a/np.maximum(na[:,None],1e-30); bu=b/np.maximum(nb[:,None],1e-30); ang=np.degrees(np.arccos(np.clip((au*bu).sum(1),-1,1))); print(' ang moved: median %.2f max %.2f; any: n>1e-4 %d, max %.2f'%(np.median(ang[moved]), ang[moved].max(), (ang>1e-4).sum(), ang.max()))
    un=~moved&(part==0)&(na>0); print(' unmoved: equal a,b rows', (a[un]==b[un]).all(1).sum(), 'of', un.sum(), 'ang pct', np.percentile(ang[un],[50,90,99,100]))
    # neighbours of moved
    nb_=np.zeros(len(part),bool); m2=np.zeros(len(part),bool); m2[grp[moved]]=True; hit=m2[grp[sk]].any(1); nb_[sk[hit].ravel()]=True; gg=np.zeros(len(part),bool); gg[grp[nb_]]=True; ring=gg[grp]
    print(' ring', ring.sum(), 'ang>1e-4 outside ring', ((ang>1e-4)&~ring&(na>0)).sum(), 'in ring & na>0: median %.2f max %.2f'%(np.median(ang[ring&(na>0)]), ang[ring&(na>0)].max()), 'zero-own in ring', (ring&(na==0)).sum())
