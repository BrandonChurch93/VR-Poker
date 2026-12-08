# places.py glb [glb...] : the mouth's pinned point as src/scenes/sal/built/places.tool.ts takes it, in the head's own frame (mm)
import sys, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
import glbio
for path in sys.argv[1:]:
    g, b = glbio.load(path); d = glbio.read_draw(g, b, 'head')
    P = d['attrs']['POSITION'].astype(float)
    names = d['names']; part = np.round(d['attrs']['_PART'][:, 0]).astype(int) if '_PART' in d['attrs'] else np.zeros(len(P), int)
    out = {}
    for s in ('mouthRollUpper', 'mouthRollLower'):
        D = d['targets'][names.index(s)].astype(float); far = np.linalg.norm(D, axis=1); m = far > far.max() / 2
        out[s] = (P[m].mean(0), int(m.sum()), {int(k): int((m & (part == k)).sum()) for k in np.unique(part[m])}, far.max(), P[m][:, 2].max())
    mid = (out['mouthRollUpper'][0] + out['mouthRollLower'][0]) / 2
    print(path.split('/')[-2] + '/' + path.split('/')[-1], 'mouth y mm', round(mid[1] * 1000, 2), 'x', round(mid[0] * 1000, 2), 'front z', round(max(out['mouthRollUpper'][4], out['mouthRollLower'][4]) * 1000, 2))
    for s, v in out.items(): print('   ', s, 'points', v[1], 'by part', v[2], 'greatest move mm', round(v[3] * 1000, 2), 'mean y', round(v[0][1] * 1000, 2))
