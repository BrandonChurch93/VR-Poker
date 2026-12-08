#!/usr/bin/env python3
"""unlithead.py <head.glb> <out.glb>: B2935 (2): a /tmp copy of a head file whose head draw is given a copy of its own material with KHR_materials_unlit, every
other byte of the bin kept: the game then draws the head's paint (its base colour picture times its points' colour) with no light and no shade on it, in the same
frame and from the same eye as the lit still. A tool of the proof, never shipped."""
import sys, json, struct, copy
src, dst = sys.argv[1:3]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); rest = raw[20 + jl:]
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]
for pr in mesh['primitives']:
    m = copy.deepcopy(g['materials'][pr['material']]); m['name'] = (m.get('name') or 'head') + '_unlit'; m.setdefault('extensions', {})['KHR_materials_unlit'] = {}
    for k in ('normalTexture', 'occlusionTexture', 'emissiveTexture', 'emissiveFactor'): m.pop(k, None)
    g['materials'].append(m); pr['material'] = len(g['materials']) - 1
    print('head draw: material', m['name'], '| base colour factor', m.get('pbrMetallicRoughness', {}).get('baseColorFactor'), '| picture', 'baseColorTexture' in m.get('pbrMetallicRoughness', {}), '| COLOR_0', 'COLOR_0' in pr['attributes'])
u = g.setdefault('extensionsUsed', [])
if 'KHR_materials_unlit' not in u: u.append('KHR_materials_unlit')
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(js) + len(rest)) + struct.pack('<II', len(js), 0x4E4F534A) + js + rest
open(dst, 'wb').write(out); print(dst, len(out), 'B')
