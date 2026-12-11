#!/usr/bin/env python3
# c112s.py <glb> <fit json> <built report json>: a read at rest for B6362 (5), no draw. Why the near wall's px at the
# hold's corners read darker than the far wall's when their least points hold one colour (the floor) and one normal:
# the triangles whose least point is one of the six of c111's print, and for each of their points the part, the colour
# over the floor, and the angle of its normal with oneLight's way.
import json, struct, sys
import numpy as np

glb, fitp, rep = sys.argv[1:4]
f = open(glb, 'rb'); f.read(12)
n, _ = struct.unpack('<II', f.read(8)); J = json.loads(f.read(n))
n2, _ = struct.unpack('<II', f.read(8)); B = f.read(n2)
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def acc(i):
    a = J['accessors'][i]; bv = J['bufferViews'][a['bufferView']]
    dt, sz = CT[a['componentType']]; nc = NC[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', sz * nc)
    raw = np.frombuffer(B, np.uint8, st * (a['count'] - 1) + sz * nc, off)
    if st == sz * nc:
        out = raw.view(dt).reshape(a['count'], nc)
    else:
        out = np.zeros((a['count'], nc), dt)
        for k in range(a['count']):
            out[k] = np.frombuffer(raw[k * st:k * st + sz * nc].tobytes(), dt)
    if a.get('normalized') and a['componentType'] == 5123: return out.astype(float) / 65535.0
    if a.get('normalized') and a['componentType'] == 5121: return out.astype(float) / 255.0
    return out.astype(float)


m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
part = acc(pr['attributes']['_PART'])[:, 0].astype(int)
C = acc(pr['attributes']['COLOR_0'])[:, :3]
N = acc(pr['attributes']['NORMAL']); N = N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
T = acc(pr['indices']).astype(int).reshape(-1, 3)
fit = json.load(open(fitp)); R = json.load(open(rep))
hf = fit['hollowFloor']; hf = np.array(hf['film'] if isinstance(hf, dict) else hf, float)
texel = np.array(fit['texelLinear'] if 'texelLinear' in fit else R['texel']['linear'], float)
floor_c = hf * float(fit.get('colourGain', 1.0)) / texel
to = np.array(R['oneLight']['toward'], float); to /= np.linalg.norm(to)
ang = np.degrees(np.arccos(np.clip(N @ to, -1, 1)))
tol = 2.0 / 65535.0
lo = T.min(1)
for name, pts in (('the near wall (least points 12177, 12224, 12201)', (12177, 12224, 12201)),
                  ('the far wall (least points 12273, 12296, 12297)', (12273, 12296, 12297))):
    sel = np.isin(lo, pts); tri = T[sel]; ps = np.unique(tri)
    atf = (np.abs(C[ps] - floor_c) <= tol).all(1)
    print('%s: %d triangles, %d points; parts %s; at the floor on all three channels %d; normal within 5 degrees of '
          "oneLight's way %d, 5 to 30 degrees %d, over 30 degrees %d (most %.0f)"
          % (name, len(tri), len(ps), dict(zip(*[x.tolist() for x in np.unique(part[ps], return_counts=True)])),
             int(atf.sum()), int((ang[ps] <= 5).sum()), int(((ang[ps] > 5) & (ang[ps] <= 30)).sum()),
             int((ang[ps] > 30).sum()), float(ang[ps].max())))
    for p in pts:
        tr = T[lo == p]; q = np.unique(tr)
        print('  least point %d: %d triangles; their points %s' % (p, len(tr), '; '.join(
            '%d part %d, colour over the floor %s, normal %.0f degrees off' % (
                i, part[i], [round(float(x), 2) for x in C[i] / floor_c], ang[i]) for i in q[:9])))
is5 = part == 5
print("all hollow points: %d; normal within 5 degrees of oneLight's way %d, 5 to 30 degrees %d, over 30 degrees %d"
      % (int(is5.sum()), int((ang[is5] <= 5).sum()), int(((ang[is5] > 5) & (ang[is5] <= 30)).sum()), int((ang[is5] > 30).sum())))
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
