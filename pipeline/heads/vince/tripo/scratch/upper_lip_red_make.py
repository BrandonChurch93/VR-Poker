"""upper_lip_red_make.py <folder with the placed vince-head.{film,rough}.glb> <upper_lip_red_set.json> <out folder in /tmp>

The ONE trial of means (a) of scratch/upper_lip_red_rest.bars.txt (lead's B5369 (4)): on the points of the set alone (film 181,
rough 42; the showing points next over the lips' line at rest across the whole mouth) COLOR_0's three colours are set from
(255,255,255) to the set file's colour, (255,204,204). Nothing else is written: no place, no shape row, no triangle, no texel,
no other point, no count of bytes (bar U8). It refuses to write outside /tmp and /dev/shm, refuses a file whose blob is not the
one the set was cut on, and refuses a point of the set that is not skin, is named in extras.skinBehindTheLips, or does not hold
(255,255,255) (bar U6: no line's own point and no point behind the lips changes).
Printed, a tier: the points written, how many of them are skin behind the lips, the bytes that differ between the placed file
and the made one, how many of them lie outside COLOR_0's own stretch of the file, the two sizes, and the made file's git blob.
Written 2:57:05 PM MT, Dec 9, 2026, after the bars (88113c80), the reader (3dd680da) and its print (246ee094)."""
import sys, os, json, struct, subprocess
import numpy as np
src, setp, dst = sys.argv[1:4]; assert os.path.abspath(dst).startswith(('/tmp/', '/dev/shm/')), 'the made pair is written to /tmp or /dev/shm alone'
SET = json.load(open(setp)); NEW = tuple(SET['colour']); os.makedirs(dst, exist_ok=True)
def blob(p): return subprocess.run(['git', 'hash-object', p], capture_output=True, text=True, check=True).stdout.strip()
for t in ('film', 'rough'):
    p = '%s/vince-head.%s.glb' % (src, t); assert blob(p) == SET[t]['placedBlob'], 'not the file the set was cut on'
    raw = bytearray(open(p, 'rb').read()); was = bytes(raw); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    def where(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'sparse' not in ac and not bv.get('byteStride'); return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac
    o, ac = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4', ac; n = ac['count']
    po, pac = where(pr['attributes']['_PART']); part = np.frombuffer(was, {5126: '<f4', 5121: 'u1', 5123: '<u2'}[pac['componentType']], n, po).round().astype(int)
    col = np.frombuffer(was, 'u1', n * 4, o).reshape(-1, 4).copy(); sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True
    w = np.array(SET[t]['points'], int); assert len(w) == SET[t]['count'] == len(set(w.tolist())) and w.min() >= 0 and w.max() < n
    assert (part[w] == 0).all(), 'a point of the set is not skin'; assert not sb[w].any(), 'a point of the set is skin behind the lips'
    assert (col[w, :3] == 255).all(), 'a point of the set does not hold (255,255,255)'
    col[w, :3] = NEW; raw[o:o + n * 4] = col.tobytes(); now = bytes(raw); d = np.nonzero(np.frombuffer(was, 'u1') != np.frombuffer(now, 'u1'))[0]
    q = '%s/vince-head.%s.glb' % (dst, t); open(q, 'wb').write(now)
    print(t, '| points written', len(w), 'to', NEW, '| of them skin behind the lips', int(sb[w].sum()), '| bytes that differ', len(d), '| of them outside COLOR_0\'s stretch', int(((d < o) | (d >= o + n * 4)).sum()), '| sizes', len(was), len(now), '| placed blob', SET[t]['placedBlob'], '| made blob', blob(q))
