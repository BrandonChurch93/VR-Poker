"""The inner corner of the opening against the eyeball (head_builder_twelve): how far the lids' skin stands off the ball at the inner corner,
   the middle and the outer corner; the skin points within 1 mm of the ball; the nose-most point and the ball's side there.
   python3 pipeline/blender/look/trials/corner.py <tag,tag,...>   (dumps out/work/h10/<tag>.npz from tb.sh with STILLS=none)"""
import sys, numpy as np
for tag in sys.argv[1].split(','):
    d=np.load(f'out/work/h10/{tag}.npz',allow_pickle=True); t=np.load(f'out/work/h10/{tag}.npz.template.npz')
    P0=d['before']; W=d['after']; skin=d['part']=='skin'; c=d['eyes'][0][:3]; r=d['eyes'][0][3]
    dist=np.linalg.norm(W-c,axis=1)-r
    near=skin&(np.abs(W[:,0]-c[0])<0.03)&(np.abs(W[:,2]-c[2])<0.02)&(W[:,1]<c[1])
    # the opening's rim: skin points nearest the ball (the lids' inner edge), by angle round the eye's axis
    rim=near&(dist<0.0025)
    print(tag,'ball centre mm',np.round(c*1000,1),'radius %.1f'%(r*1000),'| skin points within 2.5 mm of the ball in front:',rim.sum())
    # inner corner: the rim points with the smallest x (toward the nose); how far they stand off the ball, and how far the skin's edge lies from the ball there
    for name,sel in (('inner corner (x under centre-12 mm)',near&(W[:,0]<c[0]-0.012)&(np.abs(W[:,2]-c[2]+0.002)<0.006)),('middle of the lids',near&(np.abs(W[:,0]-c[0])<0.004)&(np.abs(W[:,2]-c[2])<0.008)),('outer corner (x over centre+12 mm)',near&(W[:,0]>c[0]+0.012)&(np.abs(W[:,2]-c[2])<0.006))):
        q=np.where(sel)[0]
        if not len(q): print('  ',name,'none'); continue
        i=q[np.argsort(dist[q])[:6]]
        print('   %-36s: %3d skin points; the nearest stand %.2f..%.2f mm off the ball (built x %.1f..%.1f, z %.1f..%.1f, y %.1f..%.1f mm); points within 1 mm of the ball: %d; lowest standoff %.2f'%(name,len(q),dist[i].min()*1000,dist[i].max()*1000,W[i,0].min()*1000,W[i,0].max()*1000,W[i,2].min()*1000,W[i,2].max()*1000,W[i,1].min()*1000,W[i,1].max()*1000,(dist[q]<0.001).sum(),dist[q].min()*1000))
    # the opening's inner end: the nose-most skin point of the lids' edge loop = point of smallest x among those within 1.5 mm of ball... and what lies behind the opening there
    q=np.where(near&(dist<0.0015))[0]
    xs=W[q,0]; i=q[np.argmin(xs)]; print('   the nose-most skin point within 1.5 mm of the ball: built x %.1f z %.1f y %.1f (common frame x %.1f y %.1f z %.1f), %.2f mm off the ball; the ball there reaches x %.1f (its inner side at this y: x = cx - sqrt(r^2-(y-cy)^2) = %.1f)'%(W[i,0]*1000,W[i,2]*1000,W[i,1]*1000,P0[i,0]*1000,P0[i,1]*1000,P0[i,2]*1000,dist[i]*1000,(c[0]-r)*1000,(c[0]-np.sqrt(max(r*r-(W[i,1]-c[1])**2,0)))*1000))
