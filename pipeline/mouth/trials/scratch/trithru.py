# trithru.py glb man face[,face] : places of the hollow's triangles (not only points) outside the head's skin, a face at a time
import sys, json, numpy as np
sys.path.insert(0, '.')
import glbio, flesh
from scipy.spatial import cKDTree
glb, man, faces = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
N = int(sys.argv[4]) if len(sys.argv) > 4 else 8
fit = json.load(open(f'fit/{man}.json'))
g, b = glbio.load(glb); d = glbio.read_draw(g, b, 'head')
P0 = d['attrs']['POSITION']; part = np.round(d['attrs']['_PART'][:, 0]).astype(int); F = d['idx']; names = d['names']
L = d['mesh']['extras']['mouthInside']['loopPoints']; n = len(P0)
loop = np.arange(n - L, n); is_loop = np.zeros(n, bool); is_loop[loop] = True
skin = F[~np.isin(part[F], (1, 2, 3, 4, 5)).any(1)]
fan = np.stack([loop, np.roll(loop, -1), np.full(L, n)], 1); skinf = np.concatenate([skin, fan])
hol = F[((part[F] == 5) | is_loop[F]).all(1) & (part[F] == 5).any(1)]
band = is_loop[hol].any(1)
bary = np.array([[i, j, N - i - j] for i in range(N + 1) for j in range(N + 1 - i)], float) / N
inner = (bary > 0).all(1)
allf = flesh.sweep_faces(names, fit)
for fc in faces:
    mix = allf.get('face ' + fc, allf.get(fc, {})) if fc != 'rest' else {}
    P = P0.copy()
    for k, w in mix.items():
        if k in names: P = P + w * d['targets'][names.index(k)]
    Pm = np.concatenate([P, P[loop].mean(0)[None]])
    S = np.einsum('bk,tkc->tbc', bary, P[hol])           # t, b, 3
    pts = S.reshape(-1, 3)
    ins = flesh.in_head(Pm, skinf, pts).reshape(len(hol), -1)
    out = ~ins
    tris_out = out.any(1)
    nb = [int(out[band].any(1).sum()), int(out[~band].any(1).sum())]
    w = np.nonzero(tris_out)[0]
    cen = P[hol[w]].mean(1) * 1000
    print(fc, 'hollow triangles', len(hol), 'with a place outside the skin', int(tris_out.sum()), '(band, others)', nb, 'places out', int(out.sum()), 'of', out.size)
    for t, c in list(zip(w, cen))[:12]:
        print('   tri rows', hol[t].tolist(), 'band' if band[t] else 'wall', 'centre mm', np.round(c, 1).tolist(), 'places out', int(out[t].sum()), 'corners out', int(out[t][(bary == 1).any(1)].sum()))
