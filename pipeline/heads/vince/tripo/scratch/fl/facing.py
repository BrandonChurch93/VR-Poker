"""facing.py <head.glb> <out.glb> <x,y,z> [<share 0..1>]: a trial, in /tmp only: the rest NORMAL of the skin the file names behind the lips is turned toward x,y,z (bytes' count unchanged)."""
import sys, json, struct, numpy as np
src, dst = sys.argv[1:3]; d = np.array([float(v) for v in sys.argv[3].split(',')]); d /= np.linalg.norm(d); sh = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
raw = bytearray(open(src, 'rb').read()); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
ac = g['accessors'][pr['attributes']['NORMAL']]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0); print('NORMAL componentType', ac['componentType'], 'normalized', ac.get('normalized'), 'stride', bv.get('byteStride'))
assert ac['componentType'] == 5126 and bv.get('byteStride') in (None, 12)
N = np.frombuffer(bytes(raw), '<f4', ac['count'] * 3, off).reshape(-1, 3).copy(); sb = np.array(ex['skinBehindTheLips'], int)
pa = g['accessors'][pr['attributes']['_PART']]; pb = g['bufferViews'][pa['bufferView']]; part = np.frombuffer(bytes(raw), {5126: '<f4', 5121: 'u1'}[pa['componentType']], pa['count'], b0 + pb.get('byteOffset', 0) + pa.get('byteOffset', 0)).round().astype(int); sb = sb[part[sb] == 0]
n = (1 - sh) * N[sb] + sh * d; n /= np.linalg.norm(n, axis=1)[:, None]; N[sb] = n.astype('<f4'); raw[off:off + N.nbytes] = N.tobytes(); open(dst, 'wb').write(bytes(raw)); print('turned', len(sb), 'points; bytes', len(raw))
