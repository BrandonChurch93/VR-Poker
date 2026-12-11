#!/usr/bin/env python3
# c112r.py <glb> <fit json> <built report json> <c111lum.out> <c112 log>: a read at rest for B6362 (5), no draw.
# Row 15 (the hold: no px under Lum 40 of the mouth's piece in the 10 x 6 px box at either corner; bar 0): what the two
# keys of my own file, hollowFloor.film and hollowGain, hold over the 65 dark px.
#  A. the hollow's points in the built file: how many stand at the floor's colour; the least points of the dark px.
#  B. by a plain sRGB curve (an ESTIMATE: the game draws through a tone grade that is not read here): the factor on a
#     colour that takes a px of Lum L to 40, and what the same factor does to the peak's inside (its median as lit,
#     from c112's own print) against the test's dark cut of 70.
#  C. the report's and the fit's values as they stand.
import json, re, struct, sys
import numpy as np

glb, fitp, rep, lumout, log = sys.argv[1:6]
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


def lin(v):  # an sRGB code of 0 to 255 as a linear share
    c = v / 255.0
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def code(l):  # back
    c = l * 12.92 if l <= 0.0031308 else 1.055 * l ** (1 / 2.4) - 0.055
    return 255.0 * min(max(c, 0.0), 1.0)


m = [m for m in J['meshes'] if m.get('name') == 'head'][0]; pr = m['primitives'][0]
part = acc(pr['attributes']['_PART'])[:, 0].astype(int)
C = acc(pr['attributes']['COLOR_0'])[:, :3]
N = acc(pr['attributes']['NORMAL'])
fit = json.load(open(fitp)); R = json.load(open(rep))
hf = fit['hollowFloor']; hf = np.array(hf['film'] if isinstance(hf, dict) else hf, float)
gain = float(fit.get('colourGain', 1.0))
texel = np.array(fit['texelLinear'] if 'texelLinear' in fit else R['texel']['linear'], float)
floor_c = hf * gain / texel
print('C. the fit: hollowFloor.film %s; hollowGain %s; colourGain %s; texel (linear) %s from %s' % (
    [float(x) for x in hf], fit.get('hollowGain'), gain, [round(float(x), 4) for x in texel],
    'the fit' if 'texelLinear' in fit else "the report's pick"))
print('C. the report: hollowGain %s; hollowFloor %s' % (R.get('hollowGain'), json.dumps(R.get('hollowFloor'))))
print('C. the floor as a point colour (floor times colourGain over the texel): %s' % [round(float(x), 4) for x in floor_c])
is5 = part == 5; H = C[is5]; tol = 2.0 / 65535.0
at = np.abs(H - floor_c) <= tol
print('A. hollow points %d; at the floor on all three channels %d; on one or two %d; on none %d; under the floor on any '
      'channel by more than the rounding: %d' % (int(is5.sum()), int(at.all(1).sum()), int((at.any(1) & ~at.all(1)).sum()),
                                                  int((~at.any(1)).sum()), int((H < floor_c - tol).any(1).sum())))
to = np.array(R['oneLight']['toward'], float); to /= np.linalg.norm(to)
alb_floor = floor_c * texel
print('A. the floor as drawn before any light (point colour times the texel, linear): %s; as sRGB codes %s; Lum %.1f' % (
    [round(float(x), 4) for x in alb_floor], [round(code(float(x))) for x in alb_floor],
    0.2126 * code(alb_floor[0]) + 0.7152 * code(alb_floor[1]) + 0.0722 * code(alb_floor[2])))
groups = []
for line in open(lumout):
    g = re.search(r'hollow, least point (\d+): (\d+) px, (\d+) under Lum 40; Lum ([\d.]+) to ([\d.]+) \(middle ([\d.]+)\); '
                  r'(-?[\d.]+) to (-?[\d.]+) mm behind', line)
    if g: groups.append([int(g.group(1)), int(g.group(2)), int(g.group(3))] + [float(g.group(k)) for k in range(4, 9)])
for p, npx, nd, lo, hi, mid, b0, b1 in groups:
    c = C[p]; a3 = np.abs(c - floor_c) <= tol
    cs = float(np.dot(N[p] / max(np.linalg.norm(N[p]), 1e-9), to))
    print('A. least point %d: part %d; %d px, %d dark; lit Lum %.1f to %.1f (middle %.1f); %.1f to %.1f mm behind the corner; '
          'colour over the floor by channel %s; at the floor on %d of 3 channels; its normal to oneLight\'s way %.0f degrees'
          % (p, part[p], npx, nd, lo, hi, mid, b0, b1, [round(float(x), 2) for x in c / floor_c], int(a3.sum()),
             np.degrees(np.arccos(np.clip(cs, -1, 1)))))
print('A. dark px in the six groups: %d (row 15 prints 38 and 27, 65)' % sum(g[2] for g in groups))
# the peak's inside from c112's own print
txt = open(log, errors='replace').read()
g = re.search(r'its median colour as lit (\d+), (\d+), (\d+) \(readers on the copy.s inside: (\d+), (\d+), (\d+)\)', txt)
med = [int(g.group(k)) for k in (1, 2, 3)]; cop = [int(g.group(k)) for k in (4, 5, 6)]
L = lambda t: 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2]
print("B. the peak's dark inside, c112's print: median as lit %s, Lum %.1f; the readers' number on the copy's inside %s, "
      'Lum %.1f' % (med, L(med), cop, L(cop)))
print('B. ESTIMATE by a plain sRGB curve, grey for grey; the tone grade is not read:')
for name, l0 in (("the box's least px", 7.5), ('the near wall, right, middle', 12.3), ('the near wall, left, least', 15.6),
                 ('the far wall, least', 20.3), ('the far wall, middle', 24.3), ('the far wall, most of the dark', 26.7)):
    fct = lin(40.0) / lin(l0)
    pk = [code(lin(v) * fct) for v in med]
    print('B.   %s, Lum %.1f: to reach 40 its colour takes a factor %.2f; the floor would stand %s; the peak\'s median '
          'would read %s, Lum %.1f (the dark cut is 70)' % (name, l0, fct, [round(float(x) * fct, 3) for x in hf],
                                                            [round(x) for x in pk], L(pk)))
fmax = lin(70.0) / lin(L(med))
print("B. ESTIMATE: the peak's median stays under the dark cut of 70 up to a factor of %.2f; a hold px must read Lum %.1f "
      'or more now to reach 40 by that factor' % (fmax, code(lin(40.0) / fmax)))
print('C. hollowGain multiplies a hollow point\'s own colour before the floor is laid; a point at the floor moves with '
      'the gain only once its own colour times the new gain stands over the floor. The own colours under the floor are '
      'not in the built file.')
print('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with '
      'the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.')
