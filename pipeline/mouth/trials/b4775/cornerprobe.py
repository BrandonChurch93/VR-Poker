#!/usr/bin/env python3
"""cornerprobe.py <fitted head.glb> <out.glb>: B4775 (1), the print before the corners' trial: what the flat dark-red faces inside both corners of Vince's
laughing mouth are. Reads the fitted file's hollow (part 5): its own points and the lip loop's copies (the last loopPoints points), each own point's
share s of hollowSides (0 before fromMm across from the hollow's middle, 1 from toMm on; the report's numbers, read from the file's mouthInside extras
or from env PROBE_FROM / PROBE_TO / PROBE_MID in mm), its paint (COLOR_0 times the texel, linear), and the triangles made of own points alone on each
side past fromMm: how many, their areas and longest edges (the head's mm), how far their normals stand apart, and their points' paint.
Then writes <out.glb>: the same file with the hollow's points painted by zone, for ONE draw with unlithead.py laid over it (no light on the head):
own points at s = 1 blue, 0 < s < 1 green, s = 0 yellow, the lip loop's copies magenta. A /tmp tool of the proof, never shipped."""
import sys, os, json, struct, numpy as np
src, dst = sys.argv[1:3]
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; e = mesh['extras']['mouthInside']
def view(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); assert not bv.get('byteStride')
    dt = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}[ac['componentType']]; w = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * w, off).reshape(-1, w), ac, off
P = view(pr['attributes']['POSITION'])[0].astype(float); part = view(pr['attributes']['_PART'])[0].ravel().round().astype(int); C, ac, coff = view(pr['attributes']['COLOR_0'])
N = view(pr['attributes']['NORMAL'])[0].astype(float); I = view(pr['indices'])[0].ravel().astype(int).reshape(-1, 3)
n = len(P); loop = np.zeros(n, bool); loop[n - e['loopPoints']:] = True; own = (part == 5) & ~loop; texel = np.array(e['texelLinear'], float)
one = {5121: 255.0, 5123: 65535.0}.get(ac['componentType'], 1.0) if ac.get('normalized') else 1.0
a = float(os.environ.get('PROBE_FROM', 26)) / 1000; b = float(os.environ.get('PROBE_TO', 40)) / 1000
x = P[:, 0]; cx = float(os.environ['PROBE_MID']) / 1000 if 'PROBE_MID' in os.environ else (x[own].min() + x[own].max()) / 2
s = np.clip((np.abs(x - cx) - a) / max(b - a, 1e-9), 0, 1); s = s * s * (3 - 2 * s); paint = C[:, :3].astype(float) / one * texel
sc = float(np.linalg.norm(P[own].max(0) - P[own].min(0))); unit = 1000.0     # the head's frame is in m
print(f"{src}: points {n}; part 5: {int((part == 5).sum())} (own {int(own.sum())}, the lip loop's copies {int((loop & (part == 5)).sum())}; loop points of any part {int(loop.sum())}); colour type {ac['componentType']} one {one}; texel {texel.round(4).tolist()}")
print(f"hollowSides as read: from {a * 1000:.0f} to {b * 1000:.0f} mm across from the middle x {cx * 1000:.1f} mm; own points at s = 0: {int((own & (s == 0)).sum())}, between: {int((own & (s > 0) & (s < 1)).sum())}, at s = 1: {int((own & (s >= 1)).sum())}")
for nm, m in (('s = 0', own & (s == 0)), ('0 < s < 1', own & (s > 0) & (s < 1)), ('s = 1', own & (s >= 1)), ("the lip loop's copies of part 5", loop & (part == 5))):
    if m.any(): q = paint[m]; print(f"  paint (linear) of {nm}: least {q.min(0).round(3).tolist()}, median {np.median(q, 0).round(3).tolist()}, greatest {q.max(0).round(3).tolist()}; distinct colours {len({tuple(r) for r in q.round(4).tolist()})}")
t5 = I[own[I].all(1)]; print(f"triangles of the head draw {len(I)}; made of the hollow's own points alone {len(t5)}; with a loop copy {int((((part == 5)[I]).all(1) & loop[I].any(1)).sum())}")
for side, sg in (("the head's -x side (picture-right at the laugh, seen from the seat: said by the still, not by this file)", -1), ("the head's +x side", 1)):
    for nm, lo, hi in (('all three points at s = 1', 1, 1), ('all three past fromMm, not all at s = 1', 1e-9, 0.999999)):
        m = (np.sign(x[t5] - cx) == sg).all(1) & (s[t5] > 0).all(1) & ((s[t5] >= 1).all(1) if lo == 1 else ~(s[t5] >= 1).all(1))
        T = t5[m]
        if not len(T): print(f"  {side}: {nm}: 0 triangles"); continue
        A, B, Cc = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; cr = np.cross(B - A, Cc - A); ar = np.linalg.norm(cr, axis=1) / 2 * unit * unit; fn = cr / np.maximum(np.linalg.norm(cr, axis=1), 1e-12)[:, None]
        ed = np.max([np.linalg.norm(A - B, axis=1), np.linalg.norm(B - Cc, axis=1), np.linalg.norm(Cc - A, axis=1)], 0) * unit
        mn = (fn * ar[:, None]).sum(0); mn /= np.linalg.norm(mn); ang = np.degrees(np.arccos(np.clip(fn @ mn, -1, 1)))
        vn = N[np.unique(T)]; vmn = vn.mean(0); vmn /= np.linalg.norm(vmn); vang = np.degrees(np.arccos(np.clip(vn @ vmn / np.maximum(np.linalg.norm(vn, axis=1), 1e-12), -1, 1)))
        q = paint[np.unique(T)]
        print(f"  {side}: {nm}: {len(T)} triangles on {len(np.unique(T))} points; area sum {ar.sum():.0f} mm2, median {np.median(ar):.1f}, greatest {ar.max():.1f}; longest edge median {np.median(ed):.1f} mm, greatest {ed.max():.1f};")
        print(f"      the triangles' own normals stand {np.median(ang):.0f} degrees (median) and {ang.max():.0f} (greatest) from their mean; within 10 degrees of it: {int((ang <= 10).sum())} triangles, {ar[ang <= 10].sum():.0f} mm2; the points' stored normals {np.median(vang):.0f} / {vang.max():.0f} degrees from their mean;")
        print(f"      paint (linear) least {q.min(0).round(3).tolist()}, greatest {q.max(0).round(3).tolist()}, distinct {len({tuple(r) for r in q.round(4).tolist()})}; x {x[np.unique(T)].min() * 1000:.1f} to {x[np.unique(T)].max() * 1000:.1f}, y {P[np.unique(T), 1].min() * 1000:.1f} to {P[np.unique(T), 1].max() * 1000:.1f}, z {P[np.unique(T), 2].min() * 1000:.1f} to {P[np.unique(T), 2].max() * 1000:.1f} mm")
Cw = np.array(C)
def lay(m, col):
    v = np.array(col, float) / texel; v = np.clip(v, 0, 1) if one > 1 else v
    Cw[np.nonzero(m)[0][:, None], np.arange(3)[None, :]] = np.round(v * one) if one > 1 else v
lay(own & (s >= 1), (0, 0, 1)); lay(own & (s > 0) & (s < 1), (0, 1, 0)); lay(own & (s == 0), (1, 1, 0)); lay(loop & (part == 5), (1, 0, 1))
raw[coff:coff + Cw.nbytes] = Cw.astype(C.dtype).tobytes(); open(dst, 'wb').write(raw); print(f"wrote {dst}: the hollow painted by zone (s = 1 blue, between green, s = 0 yellow, the loop's copies magenta); every other byte as the file's")
