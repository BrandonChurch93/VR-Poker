"""line_dark_make.py <folder with the placed vince-head.{film,rough}.glb> <line_dark_set.json> <out folder in /tmp>

The ONE make of the trial of scratch/line_dark.bars.txt (lead's B5471 (3)): on each point of the set COLOR_0's three
colours are set to the stored colour times the tier's k, rounded as numpy rounds (as the sum did). Nothing else is
written: no alpha, no place, no shape row, no triangle, no texel, no other point, no count of bytes (D6).
It refuses to write outside /tmp and /dev/shm; refuses a file whose blob is not the one the set was cut on; refuses a
point that is not skin or whose stored COLOR_0 is not the one the set names.
Printed, a tier: the points written by kind and by stored colour to new colour, how many of them the file names skin
behind the lips, how many are the line's own by the file's own triangles (behind the lips and sharing a triangle with
skin before them, by place), the bytes that differ, how many of them lie outside COLOR_0's own stretch, the two sizes,
the made file's git blob. Written 4:31:00 PM MT, Dec 9, 2026, after the bars (cf33d839)."""
import sys, os, json, struct, subprocess, collections
import numpy as np
src, setp, dst = sys.argv[1:4]; assert os.path.abspath(dst).startswith(('/tmp/', '/dev/shm/')), 'the made pair is written to /tmp or /dev/shm alone'
SET = json.load(open(setp)); os.makedirs(dst, exist_ok=True)
def blob(p): return subprocess.run(['git', 'hash-object', p], capture_output=True, text=True, check=True).stdout.strip()
for t in ('film', 'rough'):
    F = SET[t]; k = F['k']; p = '%s/vince-head.%s.glb' % (src, t); assert blob(p) == F['placedBlob'], 'not the file the set was cut on'
    raw = bytearray(open(p, 'rb').read()); was = bytes(raw); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; mesh = g['meshes'][head['mesh']]; pr = mesh['primitives'][0]; ex = {**head.get('extras', {}), **mesh.get('extras', {})}
    def where(i):
        ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; assert 'sparse' not in ac and not bv.get('byteStride'); return b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0), ac
    o, ac = where(pr['attributes']['COLOR_0']); assert ac['componentType'] == 5121 and ac['type'] == 'VEC4', ac; n = ac['count']
    po, pac = where(pr['attributes']['_PART']); part = np.frombuffer(was, {5126: '<f4', 5121: 'u1', 5123: '<u2'}[pac['componentType']], n, po).round().astype(int)
    col = np.frombuffer(was, 'u1', n * 4, o).reshape(-1, 4).copy(); sb = np.zeros(n, bool); sb[np.array(ex['skinBehindTheLips'], int)] = True
    w = np.array([q['n'] for q in F['points']], int); assert len(set(w.tolist())) == len(w) and w.min() >= 0 and w.max() < n and (part[w] == 0).all(), 'a point twice or not skin'
    assert (col[w, :3] == np.array([q['stored'] for q in F['points']])).all(), 'a stored colour is not the one the set names'
    moves = collections.Counter(); kinds = collections.Counter(q['kind'] for q in F['points'])
    for q in w:
        new = np.round(col[q, :3].astype(float) * k).astype('u1'); moves[(tuple(int(v) for v in col[q, :3]), tuple(int(v) for v in new))] += 1; col[q, :3] = new
    raw[o:o + n * 4] = col.tobytes(); now = bytes(raw); d = np.nonzero(np.frombuffer(was, 'u1') != np.frombuffer(now, 'u1'))[0]
    q = '%s/vince-head.%s.glb' % (dst, t); open(q, 'wb').write(now)
    chg = sorted(set(((d[(d >= o) & (d < o + n * 4)] - o) // 4).tolist())); alpha = int((((d - o) % 4 == 3) & (d >= o) & (d < o + n * 4)).sum())
    print(t, '| k', k, '| points in the set', len(w), '| by kind', dict(kinds), '| stored to new', {'%s to %s' % m: c for m, c in moves.most_common()}, '| points whose bytes changed', len(chg), '(all in the set: %s)' % (set(chg) <= set(w.tolist())), '| of them named skin behind the lips', int(sb[chg].sum()), '| alpha bytes changed', alpha, '| bytes that differ', len(d), '| of them outside COLOR_0\'s stretch', int(((d < o) | (d >= o + n * 4)).sum()), '| sizes', len(was), len(now), '| placed blob', F['placedBlob'], '| made blob', blob(q))
