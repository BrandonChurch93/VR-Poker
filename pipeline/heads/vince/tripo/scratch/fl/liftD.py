"""lift.py <head.glb> <out.glb> [gain]: scratch trial: at jawOpen 0.5 the lower lip's front row at the middle is lifted to the lip's top line and the band between them laid flat behind it (the move goes into jawOpen's moves, doubled). Bytes' count unchanged."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; gain = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
def where(i):
    ac = g['accessors'][i]; assert 'sparse' not in ac and ac['componentType'] == 5126, ac; bv = g['bufferViews'][ac['bufferView']]; assert bv.get('byteStride') in (None, 12); return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac['count']
o, n = where(pr['attributes']['POSITION']); P = np.frombuffer(bytes(raw), '<f4', n * 3, o).reshape(-1, 3).astype(float) * 1e3
names = mesh['extras']['targetNames']; SHAPE = 'jawOpen'; aj = g['accessors'][pr['targets'][names.index(SHAPE)]['POSITION']]; sp = aj['sparse']; bi = g['bufferViews'][sp['indices']['bufferView']]; bvv = g['bufferViews'][sp['values']['bufferView']]
six = np.frombuffer(bytes(raw), {5123: '<u2', 5125: '<u4'}[sp['indices']['componentType']], sp['count'], b0 + bi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0)).astype(int); oj = b0 + bvv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
SV = np.frombuffer(bytes(raw), '<f4', sp['count'] * 3, oj).reshape(-1, 3).copy(); J = np.zeros((n, 3)); J[six] = SV
pa = g['accessors'][pr['attributes']['_PART']]; pb = g['bufferViews'][pa['bufferView']]; part = np.frombuffer(bytes(raw), {5126: '<f4', 5121: 'u1'}[pa['componentType']], pa['count'], b0 + pb.get('byteOffset', 0) + pa.get('byteOffset', 0)).round().astype(int)
sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True
low = (part == 0) & (J[:, 1] < -0.008) & (P[:, 2] > 50) & (np.abs(P[:, 0]) < 14) & (P[:, 1] > -125)
T = None
# the front row: front-named low points that share a place-welded triangle with skin behind; per column its lowest
ac = g['accessors'][pr['indices']]; bv = g['bufferViews'][ac['bufferView']]; I = np.frombuffer(bytes(raw), {5123: '<u2', 5125: '<u4'}[ac['componentType']], ac['count'], b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, 3).astype(int)
key = {}; grp = np.arange(n)
for i in np.nonzero(part == 0)[0]:
    k = tuple(np.round(P[i], 3)); grp[i] = key.setdefault(k, i)
sbg = np.zeros(n, bool); np.logical_or.at(sbg, grp, sb); G = grp[I[(part[I] == 0).all(1)]]; mixed = G[sbg[G].any(1) & ~sbg[G].all(1)]; ring = np.zeros(n, bool); ring[mixed.ravel()] = True; ring = ring[grp] & ~sbg[grp] & low
cols = np.arange(-12, 12.01, 1.0); yf = []; zf = []; yc = []
for x in cols:
    rr = np.nonzero(ring)[0]; hw = max(3.2, np.abs(P[rr, 0] - x).min() + 0.5); r = rr[np.abs(P[rr, 0] - x) < hw]; a = np.nonzero(low & (np.abs(P[:, 0] - x) < hw))[0]
    k = r[np.argmin(P[r, 1])]; yf.append(P[k, 1]); zf.append(P[k, 2]); near = a[P[a, 2] > P[k, 2] - 2.0]; yc.append(P[near, 1].max())
yf, zf, yc = map(np.array, (yf, zf, yc))
print('columns x:', cols[::3].tolist()); print('front row y:', np.round(yf[::3], 1).tolist()); print('top line y:', np.round(yc[::3], 1).tolist())
X = P[:, 0]; YF = np.interp(X, cols, yf); ZF = np.interp(X, cols, zf); YC = np.interp(X, cols, yc); w = np.clip((11 - np.abs(X)) / 5, 0, 1); w = w * w * (3 - 2 * w); w *= gain
D = 8.0; d = np.zeros((n, 3)); m1 = low & (P[:, 1] <= YF + 1e-6) & (P[:, 1] > YF - D) & (P[:, 2] > ZF - 6)
s = (P[m1, 1] - (YF[m1] - D)) / D; s = s * s * (3 - 2 * s); d[m1, 1] = (YC[m1] - YF[m1]) * w[m1] * s
m2 = low & (P[:, 1] > YF + 1e-6) & (P[:, 2] > ZF - 2.0); t = np.clip((P[m2, 1] - YF[m2]) / np.maximum(YC[m2] - YF[m2], 1e-6), 0, 1)
d[m2, 1] = ((YC[m2] - 0.4) - P[m2, 1]) * w[m2]; d[m2, 2] = ((ZF[m2] - 0.6 - 2.5 * t) - P[m2, 2]) * w[m2]
print('lifted', int((np.abs(d[m1]).max(1) > 0.01).sum()), 'points, greatest %.2f; laid behind' % np.abs(d[m1, 1]).max(), int((np.abs(d[m2]).max(1) > 0.01).sum()), 'points, greatest %.2f file units' % np.abs(d[m2]).max())
mv = np.abs(d).max(1) > 0; ins = np.zeros(n, bool); ins[six] = True; assert ins[mv].all(), 'a moved point is not among jawOpen\'s'
SV += (1 * d[six] / 1e3).astype('<f4'); raw[oj:oj + SV.nbytes] = SV.astype('<f4').tobytes()
for nm in ('mouthLowerDownLeft', 'mouthLowerDownRight'):
    a2 = g['accessors'][pr['targets'][names.index(nm)]['POSITION']]; sp2 = a2['sparse']; bi2 = g['bufferViews'][sp2['indices']['bufferView']]; bv2 = g['bufferViews'][sp2['values']['bufferView']]
    ix2 = np.frombuffer(bytes(raw), {5123: '<u2', 5125: '<u4'}[sp2['indices']['componentType']], sp2['count'], b0 + bi2.get('byteOffset', 0) + sp2['indices'].get('byteOffset', 0)).astype(int); o2 = b0 + bv2.get('byteOffset', 0) + sp2['values'].get('byteOffset', 0)
    in2 = np.zeros(n, bool); in2[ix2] = True; print(nm, 'moved points not among its own:', int((mv & ~in2).sum()), 'of', int(mv.sum()))
    V2 = np.frombuffer(bytes(raw), '<f4', sp2['count'] * 3, o2).reshape(-1, 3).copy(); V2 += (0.5 * d[ix2] / 1e3).astype('<f4'); raw[o2:o2 + V2.nbytes] = V2.astype('<f4').tobytes()
open(dst, 'wb').write(bytes(raw))
