"""scratch: one part of the head's skin taken out of a file, to see whose the flat patches are (lead's B3382 (4)).
   python3 variant.py <in glb> <out glb> <word>   words: asis, nonormal, nopic, nocolor, nomr, bare (all four out)"""
import sys, json, struct
src, out, word = sys.argv[1:4]
raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); rest = raw[20 + jl:]
m = [x for x in g['materials'] if x['name'] == 'clay_head'][0]; p = m['pbrMetallicRoughness']
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; pr = g['meshes'][head['mesh']]['primitives'][0]
if word in ('nonormal', 'bare'): m.pop('normalTexture', None)
if word in ('nopic', 'bare'): p.pop('baseColorTexture', None); p['baseColorFactor'] = [0.72, 0.38, 0.30, 1.0]
if word in ('nocolor', 'bare'): pr['attributes'].pop('COLOR_0', None)
if word in ('nomr', 'bare'): p.pop('metallicRoughnessTexture', None); p['metallicFactor'] = 0.0; p['roughnessFactor'] = 1.0
j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + len(rest)) + struct.pack('<I', len(j)) + b'JSON' + j + rest)
print(word, len(raw), '->', 12 + 8 + len(j) + len(rest))
