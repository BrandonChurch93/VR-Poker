# A trial copy of a head file with the teeth's point colours multiplied (floats, may pass 1). Trials only, never committed.
# usage: tint.py <in.glb> <out.glb> <r> <g> <b> [parts=1,2]
import sys, json, struct, numpy as np
sys.path.insert(0, '/home/user/workspace/vr-poker/pipeline/mouth'); import glbio
src, dst = sys.argv[1], sys.argv[2]; mul = np.array(sys.argv[3:6], float); parts = [int(x) for x in (sys.argv[6] if len(sys.argv) > 6 else '1,2').split(',')]
g, b = glbio.load(src); D = glbio.read_draw(g, b, 'head'); A = D['attrs']
part = np.round(A['_PART'][:, 0]).astype(int); c = A['COLOR_0'].astype(np.float32).copy()
sel = np.isin(part, parts); c[sel, :3] *= mul.astype(np.float32)
b = bytearray(b); b += b'\0' * (-len(b) % 4); off = len(b); b += c.astype('<f4').tobytes()
g['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': c.nbytes}); a = g['accessors'][D['prim']['attributes']['COLOR_0']]
a['bufferView'] = len(g['bufferViews']) - 1; a['byteOffset'] = 0; a['componentType'] = 5126; a.pop('normalized', None); a.pop('min', None); a.pop('max', None)
g['buffers'][0]['byteLength'] = len(b)
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
with open(dst, 'wb') as f:
    f.write(struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(b))); f.write(struct.pack('<I4s', len(js), b'JSON')); f.write(js); f.write(struct.pack('<I4s', len(b), b'BIN\0')); f.write(bytes(b))
print(dst, 'points changed', int(sel.sum()), 'greatest colour', float(c[sel, :3].max()))
