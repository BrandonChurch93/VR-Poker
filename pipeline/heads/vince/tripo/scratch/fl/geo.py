import sys, json, struct, numpy as np
def load(p):
    raw = open(p, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5120: 'i1', 5122: '<i2'}; dt = DT[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
        if 'bufferView' in ac:
            bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); a = np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w).astype(float)
        else: a = np.zeros((ac['count'], w))
        if 'sparse' in ac:
            sp = ac['sparse']; bi = g['bufferViews'][sp['indices']['bufferView']]; bvv = g['bufferViews'][sp['values']['bufferView']]
            ix = np.frombuffer(raw, DT[sp['indices']['componentType']], sp['count'], b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int)
            a[ix] = np.frombuffer(raw, dt, sp['count'] * w, b0 + bvv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)).reshape(-1, w)
        if ac.get('normalized'): a = a / {5121: 255, 5123: 65535, 5120: 127, 5122: 32767}[ac['componentType']]
        return a
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]
    names = (mesh.get('extras') or {}).get('targetNames'); ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    P = acc(pr['attributes']['POSITION']); N = acc(pr['attributes']['NORMAL']); part = acc(pr['attributes']['_PART']).ravel().round().astype(int); I = acc(pr['indices']).reshape(-1, 3).astype(int)
    T = {n: acc(t['POSITION']) for n, t in zip(names, pr['targets'])}; TN = {n: (acc(t['NORMAL']) if 'NORMAL' in t else None) for n, t in zip(names, pr['targets'])}
    return dict(g=g, P=P, N=N, part=part, I=I, T=T, TN=TN, ex=ex, pr=pr, acc=acc)
if __name__ == '__main__':
    H = load(sys.argv[1]); K = json.load(open('/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/behind_px.json'))['faces']['laughPeak']['shapes']
    P = H['P'].copy()
    for n, w in K.items(): P += w * H['T'][n]
    part, I = H['part'], H['I']; sb = np.zeros(len(P), bool); sb[np.array(H['ex']['skinBehindTheLips'], int)] = True
    print('targets have normals:', sum(v is not None for v in H['TN'].values()), 'of', len(H['TN']), '| attributes', list(H['pr']['attributes']))
    lo = P[part == 2]; print('lower row at the laugh: x %.4f..%.4f y %.4f..%.4f z %.4f..%.4f' % (lo[:, 0].min(), lo[:, 0].max(), lo[:, 1].min(), lo[:, 1].max(), lo[:, 2].min(), lo[:, 2].max()))
    gm = P[part == 4]; print('gums y %.4f..%.4f' % (gm[:, 1].min(), gm[:, 1].max()))
    # the middle of the lower lip: skin points within 8 mm of x = middle, lower half of the mouth
    cx = lo[:, 0].mean(); mid = (abs(P[:, 0] - cx) < 0.008) & (part == 0) & (P[:, 1] < lo[:, 1].max() + 0.002) & (P[:, 1] > lo[:, 1].min() - 0.02) & (P[:, 2] > lo[:, 2].max() - 0.02)
    fl = lo[abs(lo[:, 0] - cx) < 0.008]; print('lower row within 8 mm of the middle: feet (lowest y) %.4f, tips %.4f, front z %.4f' % (fl[:, 1].min(), fl[:, 1].max(), fl[:, 2].max()))
    tri = I[(part[I] == 0).all(1)]; tm = tri[mid[tri].all(1)]
    fn = np.cross(P[tm[:, 1]] - P[tm[:, 0]], P[tm[:, 2]] - P[tm[:, 0]]); ar = np.linalg.norm(fn, axis=1) / 2; fn /= np.linalg.norm(fn, axis=1)[:, None] + 1e-20; c = P[tm].mean(1); b = sb[tm].all(1)
    order = np.argsort(-c[:, 1])
    print('skin triangles at the middle, from the top down: y mm (above the feet), z mm (before the row front), facing (x,y,z), behind-the-lips, area mm2')
    for k in order[:60]:
        print('  %6.2f %6.2f  (%5.2f %5.2f %5.2f) %s %.2f' % ((c[k, 1] - fl[:, 1].min()) * 1e3, (c[k, 2] - fl[:, 2].max()) * 1e3, fn[k, 0], fn[k, 1], fn[k, 2], 'B' if b[k] else ('b' if sb[tm[k]].any() else '.'), ar[k] * 1e6))
