"""scratch: scaleshapes.py <in.glb> <out.glb> name=factor ...: a shape's moves (every point of the head's draw) times a factor, in place."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; F = dict((a.split('=')[0], float(a.split('=')[1])) for a in sys.argv[3:])
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; names = list(mesh['extras']['targetNames'])
for pr in mesh['primitives']:
    for nm, f in F.items():
        ac = g['accessors'][pr['targets'][names.index(nm)]['POSITION']]; sp = ac['sparse']; bv = g['bufferViews'][sp['values']['bufferView']]; o = b0 + bv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0)
        d = np.frombuffer(bytes(raw), '<f4', sp['count'] * 3, o) * np.float32(f); raw[o:o + d.nbytes] = d.astype('<f4').tobytes()
open(dst, 'wb').write(bytes(raw)); print(dst, len(raw))
