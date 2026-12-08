#!/usr/bin/env python3
"""capsides.py <fitted head.glb> <out.glb> <fromMm> <toMm> <r,g,b linear cap>: B3080 (3), a preview of the mend with no fit: the hollow's own points (part 5
less the lip loop's copies, the last loopPoints points) have each channel of their colour (COLOR_0 times the texel) brought down to the cap by a share that
runs from none at fromMm to all at toMm of the point's distance across from the hollow's middle (rest, the head's frame). A /tmp tool of the proof."""
import sys, json, struct, numpy as np
src, dst, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]) / 1000, float(sys.argv[4]) / 1000; cap = np.array([float(v) for v in sys.argv[5].split(',')])
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; e = mesh['extras']['mouthInside']
def view(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); assert not bv.get('byteStride')
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w), ac
P, _ = view(pr['attributes']['POSITION']); part = view(pr['attributes']['_PART'])[0].ravel().round().astype(int); C, ac = view(pr['attributes']['COLOR_0'])
n = len(P); loop = np.zeros(n, bool); loop[n - e['loopPoints']:] = True; own = (part == 5) & ~loop; texel = np.array(e['texelLinear'], float)
one = {5121: 255.0, 5123: 65535.0}.get(ac['componentType'], 1.0) if ac.get('normalized') else 1.0
x = P[own, 0].astype(float); cx = (x.min() + x.max()) / 2; s = np.clip((np.abs(x - cx) - a) / max(b - a, 1e-9), 0, 1); s = s * s * (3 - 2 * s)
c = C[own, :3].astype(float) / one * texel; c2 = (1 - s)[:, None] * c + s[:, None] * np.minimum(c, cap)
C.setflags(write=True) if not C.flags.writeable else None
Cw = np.array(C); Cw[np.nonzero(own)[0][:, None], np.arange(3)[None, :]] = np.round(c2 / texel * one) if one > 1 else c2 / texel
acd = g['accessors'][pr['attributes']['COLOR_0']]; bv = g['bufferViews'][acd['bufferView']]; off = b0 + bv.get('byteOffset', 0) + acd.get('byteOffset', 0)
raw[off:off + Cw.nbytes] = Cw.astype(C.dtype).tobytes(); open(dst, 'wb').write(raw)
print(f"capsides: {int(own.sum())} own points, middle x {cx * 1000:.1f} mm, {int((s > 0).sum())} touched, {int((s >= 1).sum())} at the full cap, {int(((c2 < c - 1e-9).any(1)).sum())} brought down; colour type {acd['componentType']} one {one}")
