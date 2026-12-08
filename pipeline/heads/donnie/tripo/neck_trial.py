"""B1374 (2): a TRIAL copy of a body file with the body's neck triangles taken out.

Reads a body file (never writes it), finds the neck's own connected piece in the
named mesh (the piece the neck and head bones carry most), and writes a copy to a
path OUTSIDE the repo in which those triangles are left out of the index list.
No point is moved, no point is taken out, no triangle is added: the mesh's index
list is the old one with the taken triangles removed, in the old order.

  python3 neck_trial.py BODY.glb MESH OUT.glb REPORT.json [--above Y] [--shadow-set-too]

--above Y  take only the triangles whose three points all stand above Y (metres,
           the body file's own frame); without it the whole neck piece goes.
The report lists every taken triangle by its place in the body file's own index
list (triangle k = indices 3k, 3k+1, 3k+2 of that mesh), with both files' sha256.
"""
import sys, json, hashlib, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio

def pieces(T, n):
    par = list(range(n))
    def f(a):
        while par[a] != a:
            par[a] = par[par[a]]; a = par[a]
        return a
    for t in T:
        a, b, c = f(t[0]), f(t[1]), f(t[2]); par[b] = a; par[c] = a
    return np.array([f(i) for i in range(n)])

def main():
    a = sys.argv[1:]; above = None; both = '--shadow-set-too' in a
    if both: a.remove('--shadow-set-too')
    if '--above' in a:
        i = a.index('--above'); above = float(a[i + 1]); del a[i:i + 2]
    src, mesh, out, rep = a
    assert '/references/approved' not in os.path.abspath(src)
    assert '/public/assets/' not in os.path.abspath(out) and '/VR-Poker/' not in os.path.abspath(out), 'the trial copy stays outside the repo'
    J, B = glbio.load(src)
    mi, pr = glbio.mesh(J, B, mesh); at = pr['attributes']
    P = glbio.acc(J, B, at['POSITION']).astype(float)
    ia = J['accessors'][pr['indices']]; T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64)
    Jn = glbio.acc(J, B, at['JOINTS_0']).astype(int); W = glbio.acc(J, B, at['WEIGHTS_0']).astype(float)
    W = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
    skin = next(s for s in J['skins'] if True); names = [J['nodes'][j].get('name') for j in skin['joints']]
    neck = [i for i, n in enumerate(names) if n in ('neck', 'head')]
    w = sum(((Jn == j) * W).sum(1) for j in neck)
    u, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.ravel()
    cp = pieces(inv[T], len(u)); tc = cp[inv[T[:, 0]]]
    best = None; share = 0.0   # the piece the neck and head bones carry most (Donnie's: 0.50, the rest of it on the chest)
    for c in np.unique(tc):
        m = tc == c; pts = np.unique(T[m])
        if w[pts].mean() > share: best = m; share = w[pts].mean()
    assert best is not None and share > 0.3, 'no neck piece'
    take = best.copy()
    if above is not None: take &= (P[T][:, :, 1] > above).all(1)
    # A mesh whose node carries extras.shadowDraw {start, count} (in indices) draws its first `start` indices in the
    # main pass and the set after them in the lamp's shadow pass only (src/scenes/donnie/built/load.ts). The neck's
    # piece lies in both. Only the main pass's triangles are taken, so the neck's shadow stays as it is cast now (on
    # rough the head casts none); `start` is moved down by the indices taken before it, or the page would no longer
    # find the set and would draw the shadow's triangles in the picture. --shadow-set-too takes both.
    node = next((n for n in J['nodes'] if n.get('mesh') == mi), {}); sd = (node.get('extras') or {}).get('shadowDraw'); shadow = None
    if sd:
        first = sd['start'] // 3; inMain = np.arange(len(T)) < first
        shadow = dict(wasStartAndCount=[sd['start'], sd['count']], neckPieceInTheMainPass=int((best & inMain).sum()), neckPieceInTheShadowSet=int((best & ~inMain).sum()))
        if not both: take &= inMain
        sd['start'] -= 3 * int((take & inMain).sum()); sd['count'] -= 3 * int((take & ~inMain).sum())
        shadow.update(nowStartAndCount=[sd['start'], sd['count']], shadowSetTaken=both)
    kept = T[~take]
    dt = np.dtype(glbio.CT[ia['componentType']]); v = J['bufferViews'][ia['bufferView']]
    off = v.get('byteOffset', 0) + ia.get('byteOffset', 0)
    raw = kept.astype(dt).tobytes(); B[off:off + len(raw)] = raw   # the old list, the taken ones left out; the tail of the view is not read
    ia['count'] = int(kept.size)
    glbio.save(out, J, B)
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    pts = np.unique(T[best]); k = np.nonzero(take)[0]
    R = dict(tool='pipeline/heads/donnie/tripo/neck_trial.py', bodyFile=dict(path=src, sha256=sha(src), bytes=os.path.getsize(src)),
             trialCopy=dict(path=out, sha256=sha(out), bytes=os.path.getsize(out)), mesh=mesh, jointsRead=[names[j] for j in neck],
             meshTriangles=int(len(T)), meshPoints=int(len(P)), neckPiece=dict(triangles=int(best.sum()), points=int(len(pts)),
             boxM=[P[pts].min(0).round(4).tolist(), P[pts].max(0).round(4).tolist()], meanShareOfNeckAndHeadBones=round(float(w[pts].mean()), 3)),
             aboveM=above, shadowDraw=shadow, trianglesTaken=int(take.sum()), trianglesLeftInTheMesh=int(len(kept)), pointsMoved=0, pointsTakenOut=0, trianglesAdded=0,
             neckPieceTrianglesLeft=int((best & ~take).sum()),
             takenTrianglesByTheBodyFilesOwnIndex=k.tolist(),
             takenTrianglesPoints=T[take].tolist())
    json.dump(R, open(rep, 'w'), indent=1)
    print(json.dumps({x: R[x] for x in ('mesh', 'meshTriangles', 'aboveM', 'shadowDraw', 'trianglesTaken', 'neckPieceTrianglesLeft')}), R['bodyFile']['sha256'][:12], '->', R['trialCopy']['sha256'][:12])
main()
