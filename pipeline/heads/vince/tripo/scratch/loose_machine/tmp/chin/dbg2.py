import sys, numpy as np, struct, json
sys.dont_write_bytecode=True; sys.path.insert(0,'.')
import lip_teeth_row as LT, at_still as A
def nrm(f):
    raw=open(f,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; G=json.loads(raw[20:20+jl]); b0=20+jl+8
    pr=G['meshes'][[n for n in G['nodes'] if n.get('name')=='head'][0]['mesh']]['primitives'][0]; ac=G['accessors'][pr['attributes']['NORMAL']]; bv=G['bufferViews'][ac['bufferView']]
    return np.frombuffer(raw,'<f4',ac['count']*3,b0+bv.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,3).astype(float)
for tier in ('film','rough'):
    f='/dev/shm/vh/pairs/x/vince-head.%s.glb'%tier; f2='/dev/shm/vh/pairs/ct4/vince-head.%s.glb'%tier
    g=LT.load(f); g2=LT.load(f2); pt=A.parts(g); grp=pt['grp']; part=g['part']; tri=g['tri']; sk=tri[(part[tri]==0).all(1)]; N=nrm(f); N2=nrm(f2)
    def own(Q):
        fn=np.cross(Q[sk[:,1]]-Q[sk[:,0]],Q[sk[:,2]]-Q[sk[:,0]]); o=np.zeros_like(Q)
        for k in range(3): np.add.at(o,grp[sk[:,k]],fn)
        o=o[grp]; n=np.linalg.norm(o,axis=1); return o/np.maximum(n[:,None],1e-30), n
    a,na=own(g['P']); b,nb=own(g2['P']); moved=(g['P']!=g2['P']).any(1)
    off=np.degrees(np.arccos(np.clip((N*a).sum(1),-1,1))); print(tier,'stored vs own, moved: median %.3f p90 %.3f max %.3f; |N| range %.4f %.4f'%(np.median(off[moved]),np.percentile(off[moved],90),off[moved].max(), np.linalg.norm(N,axis=1).min(), np.linalg.norm(N,axis=1).max()))
    ch=(N!=N2).any(1); t=np.degrees(np.arccos(np.clip((N*N2).sum(1)/np.maximum(np.linalg.norm(N,axis=1)*np.linalg.norm(N2,axis=1),1e-30),-1,1))); print(' normals changed', ch.sum(), 'turn median %.2f max %.2f'%(np.median(t[ch]), t[ch].max()), 'zero new', (np.linalg.norm(N2,axis=1)<0.5).sum(), 'zero old', (np.linalg.norm(N,axis=1)<0.5).sum())
    big=np.nonzero(ch&(t>20))[0]; print(' big', big[:10], [ (round(na[i]*1e6,3), round(nb[i]*1e6,3), part[i], int(grp[i])) for i in big[:6]])
    new_vs_own=np.degrees(np.arccos(np.clip((N2*b).sum(1),-1,1))); print(' after: stored vs own, moved: median %.3f max %.3f'%(np.median(new_vs_own[moved]), new_vs_own[moved].max()))
