# tone_marker.py <in.glb> <out.glb>: the same file with three marks in its points' colours, for telling in a still which px
# are the upper row (red taken out), the lower row (green taken out) and the chin's skin (blue taken out).
import sys, json, struct, numpy as np
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import glbio
raw = bytearray(open(sys.argv[1], 'rb').read()); jl = struct.unpack('<I', raw[12:16])[0]; g = json.loads(raw[20:20 + jl]); bo = 20 + jl + 8
def colours(node):
    _, n = glbio.node_of(g, node); p = g['meshes'][n['mesh']]['primitives'][0]; a = g['accessors'][p['attributes']['COLOR_0']]; bv = g['bufferViews'][a['bufferView']]
    assert not bv.get('byteStride'); dt = np.dtype(glbio.CT[a['componentType']]); nc = glbio.NC[a['type']]
    o = bo + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(raw, dtype=dt, count=a['count'] * nc, offset=o).reshape(a['count'], nc), p
gg, bb = glbio.load(sys.argv[1])
c, _ = colours('teeth_upper'); c[:, 0] = 0
c, _ = colours('teeth_lower'); c[:, 1] = 0
D = glbio.read_draw(gg, bb, 'head'); P = D['attrs']['POSITION']; part = np.round(D['attrs']['_PART'][:, 0]).astype(int)
chin0 = (part == 0) & (np.abs(P[:, 0]) < 0.02) & (P[:, 1] < -0.118) & (P[:, 1] > -0.140); chin = chin0 & (P[:, 2] > P[chin0, 2].max() - 0.012)
c, _ = colours('head'); c[chin, 2] = 0
open(sys.argv[2], 'wb').write(raw); print('marked', sys.argv[2], 'chin points', int(chin.sum()))
