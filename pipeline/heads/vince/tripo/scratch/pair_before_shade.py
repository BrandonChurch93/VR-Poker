"""pair_before_shade.py <folder with the placed vince-head.{film,rough}.glb> <out folder in /tmp>

The pair BEFORE the shade, made from the pair after it (bars P1 to P4 of scratch/pair_before_shade.bars.txt; lead's
B5333 (4)). On the points of the head's skin behind the lips alone (extras.skinBehindTheLips, part 0) COLOR_0's three
colours are set from (13,4,4) to (157,52,44) and from (20,20,20) to (255,255,255): the two values the skin holds, of
which those are the 0.08 multiples (tripo.json's fit.lipShade.factor). Nothing else is written: no place, no shape row,
no triangle, no texel, no other point, no count of bytes. It refuses to write outside /tmp and /dev/shm.
Printed, a tier: the points set back of each value, the bytes that differ between the placed file and the made one, how
many of them lie outside COLOR_0's own stretch of the file (bar P1: 0), and the two sizes (bar P1: equal).
Whether the made pair IS the pair before is not said here: bar P2 says it (lip_shade.py on it gives the placed blobs)."""
import sys, os, json, struct
import numpy as np
src, dst = sys.argv[1:3]; assert os.path.abspath(dst).startswith(('/tmp/', '/dev/shm/')), 'the made pair is written to /tmp or /dev/shm alone'
BACK = {(13, 4, 4): (157, 52, 44), (20, 20, 20): (255, 255, 255)}; os.makedirs(dst, exist_ok=True)
for t in ('film', 'rough'):
    raw = bytearray(open('%s/vince-head.%s.glb' % (src, t), 'rb').read()); was = bytes(raw); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    def where(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'sparse' not in ac and not bv.get('byteStride'); return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac
    o, ac = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4', ac; n = ac['count']
    po, pac = where(pr['attributes']['_PART']); part = np.frombuffer(was, {5126: '<f4', 5121: 'u1', 5123: '<u2'}[pac['componentType']], n, po).round().astype(int)
    col = np.frombuffer(was, 'u1', n * 4, o).reshape(-1, 4).copy(); sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True; sb &= part == 0; cnt = {}
    for a, b in BACK.items():
        m = sb & (col[:, :3] == a).all(1); col[m, :3] = b; cnt['%s to %s' % (a, b)] = int(m.sum())
    raw[o:o + n * 4] = col.tobytes(); now = bytes(raw); d = np.nonzero(np.frombuffer(was, 'u1') != np.frombuffer(now, 'u1'))[0]
    open('%s/vince-head.%s.glb' % (dst, t), 'wb').write(now)
    print(t, '| skin behind the lips', int(sb.sum()), '| set back', cnt, '| bytes that differ', len(d), '| of them outside COLOR_0\'s stretch', int(((d < o) | (d >= o + n * 4)).sum()), '| sizes', len(was), len(now))
