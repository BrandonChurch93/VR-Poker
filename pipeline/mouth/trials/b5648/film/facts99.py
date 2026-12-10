import sys, json, struct, math, io, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src = open("/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
p = FILES["film"]; b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]
mi = [i for i, x in enumerate(j['meshes']) if x.get('name') == 'head'][0]; pr = j['meshes'][mi]['primitives'][0]; print("attributes", list(pr['attributes']), "targets", len(pr.get('targets', [])), "material", json.dumps(j['materials'][pr['material']])[:300])
for k in ("POSITION", "COLOR_0", "TEXCOORD_0", "_PART", "NORMAL"):
    a_ = j['accessors'][pr['attributes'][k]]; v_ = j['bufferViews'][a_['bufferView']]; print(k, {q: a_[q] for q in a_ if q not in ('min', 'max')}, 'min/max' if 'min' in a_ else '', a_.get('min'), a_.get('max'), {q: v_[q] for q in v_ if q != 'buffer'})
def acc(i):
    a_ = j['accessors'][i]; v_ = j['bufferViews'][a_['bufferView']]; dt = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a_['componentType']]; nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a_['type']]
    return np.frombuffer(bn, dt, count=a_['count'] * nc, offset=v_.get('byteOffset', 0) + a_.get('byteOffset', 0)).reshape(-1, nc)
Craw = acc(pr['attributes']['COLOR_0']); uv = acc(pr['attributes']['TEXCOORD_0']).astype(float); part = acc(pr['attributes']['_PART']).ravel().astype(int)
a = Lay("film", "wide"); T = a.T; KNl = KN
side = [42617, 42618, 42620]; srows = sorted(set(T[side].ravel().tolist())); print("side rows", srows, "raw stored", [Craw[i].tolist() for i in srows], "uv", [np.round(uv[i], 4).tolist() for i in srows], "part", [part[i] for i in srows])
hold = np.where(np.isin(T, srows).any(1))[0]; print("triangles that hold a side row:", len(hold), hold.tolist()); 
for t in hold: print("  ", t, T[t].tolist(), "kind", KN[a.kind[t]], "facing %.2f" % a.face[t], "cells seen", int((a.tid == t).sum()), "stored", [np.round(a.C[i]).astype(int).tolist() for i in T[t]])
# the back wall: the lining's triangles that hold row 24449 (the fan's centre)
fan = np.where((T == 24449).any(1))[0]; frows = np.unique(T[fan]); print("fan triangles", len(fan), "rows", len(frows), "stored least", np.round(a.C[frows].min(0)), "greatest", np.round(a.C[frows].max(0)), "middle", np.median(a.C[frows], 0), "z", a.R[frows][:, 2].min(), a.R[frows][:, 2].max())
# the nick
nick = boxmask(a.L.shape, 650, 651, 502, 506); cl = a.cells(nick, 6); trl = np.unique(a.tid[cl]); print("nick lining triangles", trl.tolist(), [T[t].tolist() for t in trl], "cells each", [int((cl & (a.tid == t)).sum()) for t in trl])
for i in np.unique(T[trl]): print("   row", i, np.round(a.R[i], 2).tolist(), "depth mm %.2f" % (a.Z[i] * 1000), "stored", np.round(a.C[i]).astype(int).tolist(), "triangles that hold it", np.where((T == i).any(1))[0].tolist()[:20], len(np.where((T == i).any(1))[0]))
# all px where lining is nearest and the tongue within 0.5 mm behind? print lining cells of those triangles overall
for t in trl: print("   triangle", t, "cells seen in the close box", int((a.tid == t).sum()), "px box", where(((a.tid == t).reshape(a.K.shape[0] // S, S, a.K.shape[1] // S, S).any((1, 3)))))
# view direction in the head's rest frame: how depth changes with rest z
ns2 = {}
print("depth per mm of rest z: see Mw")
