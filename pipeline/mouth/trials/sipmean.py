#!/usr/bin/env python3
"""sipmean.py <unfitted.glb> <fitted.glb>: B3411 (2)(b): where the middle of the lips' two point sets stands at rest in each file, as the game's hold and
tests/scene.sal.sip-glass.test.ts read it (the points mouthRollUpper / mouthRollLower move over half the greatest move; the mean of each set; the mouth is the
middle of the two means), for the whole set, for the skin alone (_PART 0) and for the set without the piece's points; mm, and the shift fitted less unfitted."""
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
                f = lambda n: np.linalg.norm(acc(p['targets'][tn.index(n)]['POSITION']), axis=1) * 1000
                part = acc(p['attributes']['_PART']).ravel().round().astype(int) if '_PART' in p['attributes'] else None
                return acc(p['attributes']['POSITION']) * 1000, f('mouthRollUpper'), f('mouthRollLower'), part
out = {}
for src in sys.argv[1:3]:
    P, fu, fl, part = rd(src); res = {}
    for nm, sel in (('the whole set', np.ones(len(P), bool)), ('the skin alone', part == 0)):
        ku = (fu > fu[sel].max() / 2) & sel; kl = (fl > fl[sel].max() / 2) & sel; mu = P[ku].mean(0); ml = P[kl].mean(0); res[nm] = (int(ku.sum()), int(kl.sum()), mu, ml, (mu + ml) / 2)
    out[src] = res
    for nm, (a, b, mu, ml, mo) in res.items(): print(f"SIPMEAN {src} {nm}: upper {a} points, mean {mu.round(2).tolist()}; lower {b} points, mean {ml.round(2).tolist()}; the mouth {mo.round(2).tolist()}")
a, b = sys.argv[1:3]
for nm in out[a]:
    d = out[b][nm][4] - out[a][nm][4]; dl = out[b][nm][3] - out[a][nm][3]; du = out[b][nm][2] - out[a][nm][2]
    print(f"  {nm}: the mouth's shift fitted less unfitted {d.round(2).tolist()} mm ({np.linalg.norm(d):.2f}); the lower mean's {dl.round(2).tolist()} ({np.linalg.norm(dl):.2f}); the upper mean's {du.round(2).tolist()} ({np.linalg.norm(du):.2f})")
