#!/usr/bin/env python3
# SCRATCH glbteeth.py <head.glb>...: the teeth_upper and teeth_lower draws of a head file: their material's numbers and the lean of their normals
# (the share of the normal that points up, +y of the file, and forward, +z), by points and weighed by the triangles' areas. Reading only.
import sys, json, struct, numpy as np
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack_from('<I', b, o)[0]; return j, b[o + 8:o + 8 + m]
def acc(j, bin_, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0); c = NC[a['type']]; dt = np.dtype('<' + CT[a['componentType']])
    st = v.get('byteStride') or dt.itemsize * c
    raw = np.frombuffer(bin_, dtype=np.uint8, count=st * (a['count'] - 1) + dt.itemsize * c, offset=off)
    out = np.lib.stride_tricks.as_strided(raw, shape=(a['count'], dt.itemsize * c), strides=(st, 1)).copy().view(dt).reshape(a['count'], c).astype(float)
    if a.get('normalized'): out /= {'b': 127, 'B': 255, 'h': 32767, 'H': 65535}[CT[a['componentType']]]
    return out
for p in sys.argv[1:]:
    j, bin_ = load(p); print(p)
    def kids(i):
        yield i
        for c in j['nodes'][i].get('children', []): yield from kids(c)
    for name in ('teeth_upper', 'teeth_lower', 'gums', 'mouth_inside', 'hollow'):
        for ni, nd in enumerate(j['nodes']):
            if nd.get('name') != name: continue
            for k in kids(ni):
                kn = j['nodes'][k]
                if 'mesh' not in kn: continue
                for pr in j['meshes'][kn['mesh']]['primitives']:
                    P = acc(j, bin_, pr['attributes']['POSITION']); N = acc(j, bin_, pr['attributes']['NORMAL']) if 'NORMAL' in pr['attributes'] else None
                    I = acc(j, bin_, pr['indices']).astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                    mat = j['materials'][pr['material']] if 'material' in pr else {}; pbr = mat.get('pbrMetallicRoughness', {})
                    fn = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); ar = np.linalg.norm(fn, axis=1) / 2; fu = fn / np.maximum(1e-12, 2 * ar[:, None])
                    s = f"  {name}/{kn.get('name')}: {len(P)} points, {len(I)} triangles; material {mat.get('name')}: colour {[round(x, 3) for x in pbr.get('baseColorFactor', [1, 1, 1, 1])]}, map {'yes' if 'baseColorTexture' in pbr else 'no'}, rough {pbr.get('roughnessFactor', 1)}, metal {pbr.get('metallicFactor', 1)}, glow {mat.get('emissiveFactor')}, normal map {'yes' if 'normalTexture' in mat else 'no'}, two-sided {mat.get('doubleSided', False)}, more {sorted(mat.get('extensions', {}).keys())}; point colours {'yes' if 'COLOR_0' in pr['attributes'] else 'no'}"
                    print(s)
                    if N is not None:
                        vn = np.zeros_like(P); np.add.at(vn, I[:, 0], fn); np.add.at(vn, I[:, 1], fn); np.add.at(vn, I[:, 2], fn); vn /= np.maximum(1e-12, np.linalg.norm(vn, axis=1)[:, None])
                        agree = float(np.mean(np.sum(N * vn, axis=1)))
                        # faces that look forward (the triangle's own normal +z over 0.2): the stored normals' up and forward shares, by area
                        w = np.zeros(len(P)); 
                        for c in range(3): np.add.at(w, I[:, c], ar / 3)
                        fw = N[:, 2] > 0.2; ws = w[fw].sum()
                        print(f"    stored normals: mean up {float(np.average(N[:, 1], weights=w)):+.3f}, mean forward {float(np.average(N[:, 2], weights=w)):+.3f} (by area); of the points that look forward ({int(fw.sum())}, {100 * ws / w.sum():.0f} in 100 of the area): up {float(np.average(N[fw, 1], weights=w[fw])):+.3f}, forward {float(np.average(N[fw, 2], weights=w[fw])):+.3f}; stored against the triangles' own, mean dot {agree:+.3f}; triangles' own, by area: up {float(np.average(fu[:, 1], weights=ar)):+.3f}, forward {float(np.average(fu[:, 2], weights=ar)):+.3f}")
                        if 'COLOR_0' in pr['attributes']:
                            C = acc(j, bin_, pr['attributes']['COLOR_0'])[:, :3]; print(f"    point colours: mean {[round(float(x), 3) for x in C.mean(0)]}, of those that look forward {[round(float(x), 3) for x in C[fw].mean(0)]}")
