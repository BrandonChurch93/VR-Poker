#!/usr/bin/env python3
"""zerotarget.py <head.glb> <out.glb> <target name> ...: B3126 (4), a proof by taking away: a /tmp copy of a head whose named morph targets move nothing
(their POSITION and NORMAL accessors are pointed at a zero accessor). Never shipped."""
import sys, json, struct
src, dst = sys.argv[1:3]; tn = sys.argv[3:]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); rest = raw[20 + jl:]
n = 0
for m in g['meshes']:
    names = (m.get('extras') or {}).get('targetNames') or []
    for pr in m['primitives']:
        for i, t in enumerate(pr.get('targets') or []):
            if i < len(names) and names[i] in tn:
                for k in list(t):
                    ac = g['accessors'][t[k]]; z = {'componentType': 5126, 'count': ac['count'], 'type': 'VEC3'}
                    if k == 'POSITION': z['min'] = [0, 0, 0]; z['max'] = [0, 0, 0]
                    g['accessors'].append(z); t[k] = len(g['accessors']) - 1
                n += 1
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
open(dst, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest)
print(f"zerotarget: {n} targets set to nothing: {tn}")
