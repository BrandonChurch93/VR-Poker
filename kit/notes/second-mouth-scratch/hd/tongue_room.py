# tongue_room.py <glb>: at rest, in the head's frame (mm): the tongue's half width by depth against the nearest of the lower row's and the gums' points
# at that depth (their smallest |x|), in 4 mm steps of z from the tongue's tip back (scratch).
import sys, json, struct, numpy as np
raw = open(sys.argv[1], 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
head = [n for n in g['nodes'] if n.get('name') == 'head'][0]; at = g['meshes'][head['mesh']]['primitives'][0]['attributes']
def arr(i):
    ac = g['accessors'][i]; bv = g['bufferViews'][ac['bufferView']]; off = b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)
    dt = {5126: '<f4', 5123: '<u2', 5121: '<u1', 5125: '<u4'}[ac['componentType']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[ac['type']]
    return np.frombuffer(raw, dt, ac['count'] * n, off).reshape(ac['count'], n)
P_ = arr(at['POSITION']).astype(float) * 1000; part = arr(at['_PART']).ravel().astype(int)
def node(nm):
    n = [n for n in g['nodes'] if n.get('name') == nm][0]; return arr(g['meshes'][n['mesh']]['primitives'][0]['attributes']['POSITION']).astype(float) * 1000 + np.array(n.get('translation', [0, 0, 0])) * 1000
t = P_[part == 3]; lo = node('teeth_lower'); gm = P_[part == 4]; up = node('teeth_upper')
print('tongue: %d points; x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f' % (len(t), t[:, 0].min(), t[:, 0].max(), t[:, 1].min(), t[:, 1].max(), t[:, 2].min(), t[:, 2].max()))
print('lower row: x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f; upper row: x %.1f to %.1f' % (lo[:, 0].min(), lo[:, 0].max(), lo[:, 1].min(), lo[:, 1].max(), lo[:, 2].min(), lo[:, 2].max(), up[:, 0].min(), up[:, 0].max()))
z = t[:, 2].max()
while z > t[:, 2].min():
    a = t[(t[:, 2] <= z) & (t[:, 2] > z - 4)]; b = lo[(lo[:, 2] <= z) & (lo[:, 2] > z - 4)]; c = gm[(gm[:, 2] <= z) & (gm[:, 2] > z - 4) & (gm[:, 1] < t[:, 1].max() + 2)]
    f = lambda q: ('%5.1f' % np.abs(q[:, 0]).min()) if len(q) else '   - '
    print('z %6.1f to %6.1f: tongue half width %5.1f, top y %6.1f; lower row nearest |x| %s; gum (under the tongue\'s top + 2) nearest |x| %s' % (z, z - 4, np.abs(a[:, 0]).max() if len(a) else 0, a[:, 1].max() if len(a) else 0, f(b), f(c)))
    z -= 4
