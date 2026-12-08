import sys, json, struct, numpy as np
def rd(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        def view(bvi, o, d, n): bv = g['bufferViews'][bvi]; return np.frombuffer(raw, d, n, b0 + bv.get('byteOffset', 0) + o)
        out = view(ac['bufferView'], ac.get('byteOffset', 0), dt, ac['count'] * w).reshape(-1, w).copy() if 'bufferView' in ac else np.zeros((ac['count'], w), dt)
        if 'sparse' in ac:
            sp = ac['sparse']; ix = view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), DT[sp['indices']['componentType']], sp['count'])
            out[ix] = view(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), dt, sp['count'] * w).reshape(-1, w)
        return out
    for m in g['meshes']:
        tn = (m.get('extras') or {}).get('targetNames', [])
        for p in m['primitives']:
            if 'targets' in p and 'mouthRollLower' in tn and 'clay_head' in g['materials'][p['material']].get('name', ''):
                far = np.linalg.norm(acc(p['targets'][tn.index('mouthRollLower')]['POSITION']), axis=1) * 1000
                part = acc(p['attributes']['_PART']).ravel().round().astype(int) if '_PART' in p['attributes'] else np.zeros(len(far), int)
                return acc(p['attributes']['POSITION']) * 1000, far, part
Pa, fa, pa = rd(sys.argv[1]); Pb, fb, pb = rd(sys.argv[2])
print('unfitted parts', dict(zip(*np.unique(pa, return_counts=True))), 'fitted parts', dict(zip(*np.unique(pb, return_counts=True))))
ka = fa > fa.max() / 2; kb = fb > fb.max() / 2
from scipy.spatial import cKDTree
t = cKDTree(Pb[kb]); d, _ = t.query(Pa[ka]); lost = d > 0.01; A = Pa[ka][lost]; pl = pa[ka][lost]
print('kept on the unfitted', int(ka.sum()), 'not among the fitted kept', int(lost.sum()), 'by part', dict(zip(*np.unique(pl, return_counts=True))))
for q in np.unique(pl):
    B = A[pl == q]; print(' part', q, len(B), 'box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max(), B[:, 2].min(), B[:, 2].max()))
    tb = cKDTree(Pb); d2, j = tb.query(B); print('   of them still in the fitted file as a point (within 0.01 mm):', int((d2 < 0.01).sum()), '; their move there median %.2f mm' % (np.median(fb[j][d2 < 0.01]) if (d2 < 0.01).any() else 0))
t2 = cKDTree(Pa[ka]); d3, _ = t2.query(Pb[kb]); new = d3 > 0.01; print('kept on the fitted and not on the unfitted', int(new.sum()), 'by part', dict(zip(*np.unique(pb[kb][new], return_counts=True))))
B = Pb[kb][new]
if len(B): print('  box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f' % (B[:, 0].min(), B[:, 0].max(), B[:, 1].min(), B[:, 1].max(), B[:, 2].min(), B[:, 2].max()))
