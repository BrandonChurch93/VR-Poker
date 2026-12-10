"""way2_bytes.py <tier> <head file> <way2_forecast.py> <its own words after the tier ...> -- what way two in the form fold 2 would cost
in BYTES of the head file (lead's B5901 (6): "bytes ... inside the limits their tests hold"; film 9,989,532 B, spare 10,468 B).
A SUM BY FILES: no make, no file written, NO BAR. It carries way2_forecast.py as pushed (its print thrown away), takes the points
the form moves, and reads the two shapes that would carry it (mouthStretchLeft, mouthStretchRight): each is a sparse row in the
file (points named one by one); a moved point the row does not name already would have to be added to it: its index (the row's
own index width) and its three numbers of the POSITION row (12 B), and the same again where the shape holds a NORMAL row.
Printed: the form's points, how many each shape names already, how many it would gain, and the bytes of it before any padding."""
import sys, io, json, struct, contextlib
import numpy as np
tier, head, tool = sys.argv[1:4]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = [tool, tier] + sys.argv[4:]
with contextlib.redirect_stdout(io.StringIO()): exec(compile(open(tool).read(), tool, 'exec'), ns)
sys.argv = old; moved = np.nonzero(ns['moved'])[0]
raw = open(head, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
node = [n for n in g['nodes'] if n.get('name') == 'head'][0]; m = g['meshes'][node['mesh']]; pr = m['primitives'][0]; names = m['extras']['targetNames']
print('%s: %s, %d B; the form moves %d points of %d' % (tier, head, len(raw), len(moved), len(ns['moved']))); total = 0
for nm in ('mouthStretchLeft', 'mouthStretchRight'):
    tg = pr['targets'][names.index(nm)]
    for attr in sorted(tg):
        ac = g['accessors'][tg[attr]]; sp = ac.get('sparse')
        if not sp: print('   %s %s: a dense row of %d; no byte would be added' % (nm, attr, ac['count'])); continue
        ix = sp['indices']; bv = g['bufferViews'][ix['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5125: '<u4'}[ix['componentType']]
        idx = np.frombuffer(raw, dt, sp['count'], b0 + bv.get('byteOffset', 0) + ix.get('byteOffset', 0)); new = np.setdiff1d(moved, idx); add = len(new) * (np.dtype(dt).itemsize + 12); total += add
        print('   %s %s: sparse, names %d points, index width %d B; of the form\'s points it names %d already, would gain %d -> %d B' % (nm, attr, sp['count'], np.dtype(dt).itemsize, len(moved) - len(new), len(new), add))
print('   bytes the two shapes would gain, before any padding: %d' % total)
