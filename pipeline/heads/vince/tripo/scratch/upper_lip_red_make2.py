"""upper_lip_red_make2.py <folder with the placed vince-head.{film,rough}.glb> <upper_lip_red_form2.json> <upper_lip_red_set.json> <out folder in /tmp>

The ONE second form of means (a) of scratch/upper_lip_red_rest.bars.txt (lead's B5388 (5)): on the points of each group of the
form's file COLOR_0's three colours are set from (255,255,255) to the group's colour; the points it names as left white are
not written. Nothing else is written: no place, no shape row, no triangle, no texel, no other point, no count of bytes (U8).
It refuses to write outside /tmp and /dev/shm; refuses a file whose blob is not the one the set was cut on; refuses a form
whose groups and left-white points are not, together and each once, the points of upper_lip_red_set.json; refuses a point
that is not skin, is named in extras.skinBehindTheLips, or does not hold (255,255,255) (U6).
Printed, a tier: the points written by colour, the points left white, how many written points are skin behind the lips, the
bytes that differ between the placed file and the made one, how many of them lie outside COLOR_0's own stretch, the two
sizes, and the made file's git blob.
Written 3:14:43 PM MT, Dec 9, 2026, after the bars (88113c80), the reader (3dd680da) and the first form's reads (a4c7a5ea)."""
import sys, os, json, struct, subprocess
import numpy as np
src, formp, setp, dst = sys.argv[1:5]; assert os.path.abspath(dst).startswith(('/tmp/', '/dev/shm/')), 'the made pair is written to /tmp or /dev/shm alone'
FORM = json.load(open(formp)); SET = json.load(open(setp)); os.makedirs(dst, exist_ok=True)
def blob(p): return subprocess.run(['git', 'hash-object', p], capture_output=True, text=True, check=True).stdout.strip()
for t in ('film', 'rough'):
    F = FORM[t]; p = '%s/vince-head.%s.glb' % (src, t); assert blob(p) == F['placedBlob'] == SET[t]['placedBlob'], 'not the file the set was cut on'
    every = [q for g in F['groups'] for q in g['points']] + list(F['leftWhite']); assert sorted(every) == sorted(SET[t]['points']) and len(every) == len(set(every)), 'the form is not the set, each point once'
    raw = bytearray(open(p, 'rb').read()); was = bytes(raw); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    def where(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'sparse' not in ac and not bv.get('byteStride'); return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac
    o, ac = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4', ac; n = ac['count']
    po, pac = where(pr['attributes']['_PART']); part = np.frombuffer(was, {5126: '<f4', 5121: 'u1', 5123: '<u2'}[pac['componentType']], n, po).round().astype(int)
    col = np.frombuffer(was, 'u1', n * 4, o).reshape(-1, 4).copy(); sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True; said = []; nsb = 0
    for G in F['groups']:
        w = np.array(G['points'], int); assert w.min() >= 0 and w.max() < n and (part[w] == 0).all() and not sb[w].any() and (col[w, :3] == 255).all(), 'a point is not skin, is behind the lips, or does not hold (255,255,255)'
        col[w, :3] = tuple(G['colour']); said.append('%d to %s' % (len(w), tuple(G['colour']))); nsb += int(sb[w].sum())
    lw = np.array(F['leftWhite'], int); assert (col[lw, :3] == 255).all()
    raw[o:o + n * 4] = col.tobytes(); now = bytes(raw); d = np.nonzero(np.frombuffer(was, 'u1') != np.frombuffer(now, 'u1'))[0]
    q = '%s/vince-head.%s.glb' % (dst, t); open(q, 'wb').write(now)
    print(t, '| points written', ', '.join(said), '| left white', len(lw), '| written points that are skin behind the lips', nsb, '| bytes that differ', len(d), '| of them outside COLOR_0\'s stretch', int(((d < o) | (d >= o + n * 4)).sum()), '| sizes', len(was), len(now), '| placed blob', F['placedBlob'], '| made blob', blob(q))
