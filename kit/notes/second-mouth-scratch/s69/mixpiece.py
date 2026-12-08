# SCRATCH mixpiece.py out.npz: rough's own piece with film's upper row (part 1) alone in place of its own; every other part, and `columns`, as rough's
import numpy as np, sys
B='/home/user/workspace/vr-poker/pipeline/mouth/built/'; r=np.load(B+'piece.rough.npz'); f=np.load(B+'piece.film.npz')
kr=r['part']!=1; kf=f['part']==1
def remap(z,keep,off):
    idx=-np.ones(len(z['part']),int); idx[keep]=np.arange(keep.sum())+off
    F=z['f']; sel=keep[F].all(axis=1); assert (keep[F].any(axis=1)==sel).all()
    return idx[F[sel]]
out={}
for k in r.keys():
    if k=='f': out[k]=np.concatenate([remap(r,kr,0),remap(f,kf,int(kr.sum()))]).astype(np.int32)
    elif k=='columns': out[k]=r[k]
    else: out[k]=np.concatenate([r[k][kr],f[k][kf]]).astype(r[k].dtype)
np.savez(sys.argv[1],**out)
print('points',len(out['v']),'triangles',len(out['f']),'upper row points',int((out['part']==1).sum()),'columns',int(out['columns']))
