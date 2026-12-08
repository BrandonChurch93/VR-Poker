"""The most stretched triangles of the head's skin in one shape: which, where, their size at rest and in the shape.

  python3 pipeline/heads/donnie/worst_triangle.py <shape name> <head.glb> [<head.glb> ...]

metrics.py gives one number a shape (worstStretch); this names the four triangles behind it in each file, so a number
that rises between two commits can be traced to a place. Stretch is the larger singular value of the triangle's own
change of form, as in metrics.py (which leaves out triangles under 0.01 square mm; this leaves out none).
"""
import sys

import numpy as np

import against_generated as ag


def sparse(j, b, i):
    a = j['accessors'][i]
    if 'bufferView' in a and 'sparse' not in a:
        return ag.acc(j, b, i).astype(float)
    out = np.zeros((a['count'], 3))
    if 'sparse' in a:
        sp = a['sparse']; n = sp['count']
        iv = j['bufferViews'][sp['indices']['bufferView']]; dt = {5125: '<u4', 5123: '<u2', 5121: 'u1'}[sp['indices']['componentType']]
        idx = np.frombuffer(b, dt, n, iv.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0))
        vv = j['bufferViews'][sp['values']['bufferView']]
        out[idx] = np.frombuffer(b, '<f4', n * 3, vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(n, 3)
    return out


def head_of(f):
    """the head's skin: points at rest in the head's frame (mm), triangles, and each shape's move"""
    j, b = ag.glb(f); step = np.array(j['nodes'][j['scenes'][0]['nodes'][0]].get('translation', [0, 0, 0]), float)
    P0, T = ag.meshes(f)['head']; P = ag.to_frame(P0 - step)
    nd = [n for n in j['nodes'] if n.get('name') == 'head'][0]; m = j['meshes'][nd['mesh']]
    names = (m.get('extras') or {}).get('targetNames', [])
    sh = {n: ag.to_frame(P0 - step + sparse(j, b, t['POSITION'])) - P for n, t in zip(names, m['primitives'][0].get('targets', []))}
    return dict(P=P, T=T, shapes=sh)


class shp:
    load = staticmethod(lambda f: dict(head=head_of(f)))
shape=sys.argv[1]
for f in sys.argv[2:]:
    m=shp.load(f)['head']; P=m['P']; T=m['T']; Q=P+m['shapes'][shape]
    def frames(X):
        a=X[T[:,1]]-X[T[:,0]]; b=X[T[:,2]]-X[T[:,0]]
        e1=a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-12)
        n=np.cross(a,b); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
        e2=np.cross(n,e1)
        return np.stack([np.stack([(a*e1).sum(1),(a*e2).sum(1)],1),np.stack([(b*e1).sum(1),(b*e2).sum(1)],1)],2), 0.5*np.linalg.norm(np.cross(a,b),axis=1)
    A,ar0=frames(P); B,ar1=frames(Q)
    ok=ar0>1e-9
    F=np.zeros_like(A); F[ok]=B[ok]@np.linalg.inv(A[ok])
    sv=np.linalg.svd(F,compute_uv=False)
    w=np.argsort(-sv[:,0])[:4]
    print(f.split('/')[-1], shape)
    for i in w:
        c=P[T[i]].mean(0); e0=[np.linalg.norm(P[T[i][k]]-P[T[i][(k+1)%3]]) for k in range(3)]; e1=[np.linalg.norm(Q[T[i][k]]-Q[T[i][(k+1)%3]]) for k in range(3)]
        print('  tri',i,'stretch %.1f'%sv[i,0],'at rest (x,y,z) %s'%c.round(1),'area rest %.4f mm2 -> %.4f'%(ar0[i],ar1[i]),'edges rest',np.round(e0,3),'-> shape',np.round(e1,3),'points',T[i], 'moves',np.linalg.norm(m['shapes'][shape][T[i]],axis=1).round(2))
