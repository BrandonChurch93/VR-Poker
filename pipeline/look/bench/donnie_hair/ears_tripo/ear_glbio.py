import json, struct, numpy as np
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def load(path):
    b = open(path, 'rb').read(); jl = struct.unpack('<I', b[12:16])[0]
    return json.loads(b[20:20 + jl]), bytearray(b[20 + jl + 8:])
def acc(J, B, i):
    a = J['accessors'][i]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
    if 'sparse' in a:
        base = np.zeros((a['count'], n), dt)
        if 'bufferView' in a:
            b2 = dict(a); del b2['sparse']; J2 = dict(J); J2['accessors'] = list(J['accessors']) + [b2]; base = acc(J2, B, len(J['accessors']))
        s = a['sparse']; vi = J['bufferViews'][s['indices']['bufferView']]; vv = J['bufferViews'][s['values']['bufferView']]
        idx = np.frombuffer(bytes(B), np.dtype(CT[s['indices']['componentType']]), s['count'], vi.get('byteOffset', 0) + s['indices'].get('byteOffset', 0)).astype(np.int64)
        val = np.frombuffer(bytes(B), dt, s['count'] * n, vv.get('byteOffset', 0) + s['values'].get('byteOffset', 0)).reshape(-1, n)
        base[idx] = val; return base
    if 'bufferView' not in a: return np.zeros((a['count'], n), dt)      # an accessor with no view and no sparse part is all zeros
    v = J['bufferViews'][a['bufferView']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0)
    if st and st != dt.itemsize * n:
        raw = np.frombuffer(bytes(B), np.uint8, st * (a['count'] - 1) + dt.itemsize * n, off)
        idx = (np.arange(a['count'])[:, None] * st + np.arange(dt.itemsize * n)[None, :]).ravel()
        return np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], n).copy()
    return np.frombuffer(bytes(B), dt, a['count'] * n, off).reshape(a['count'], n).copy()
def put(J, B, i, arr):
    """write an accessor's values back in place (same count and type); updates min/max"""
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; n = NC[a['type']]; dt = np.dtype(CT[a['componentType']])
    assert not v.get('byteStride') or v['byteStride'] == dt.itemsize * n
    arr = np.asarray(arr).reshape(a['count'], n).astype(dt)
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    B[off:off + arr.nbytes] = arr.tobytes()
    if 'min' in a: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
def save(path, J, B):
    B = bytes(B) + b'\x00' * ((-len(B)) % 4); J['buffers'][0]['byteLength'] = len(B)
    js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(B)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(B), 0x004E4942) + B)
def mesh(J, B, name):
    mi = next((i for i, m in enumerate(J['meshes']) if m['name'] == name), None)
    if mi is None: mi = next(i for i, m in enumerate(J['meshes']) if m['name'].startswith(name + '.'))    # Blender's `head.001`
    pr = J['meshes'][mi]['primitives'][0]
    return mi, pr

def read_mesh(J, B, name):
    """one mesh by name: dict of arrays (positions in the file's units), shapes dense [K, N, 3], names"""
    mi, pr = mesh(J, B, name); m = J['meshes'][mi]; at = pr['attributes']
    o = dict(P=acc(J, B, at['POSITION']).astype(np.float64), T=acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64), material=J['materials'][pr['material']]['name'], extras=m.get('extras', {}))
    for k, key in (('N', 'NORMAL'), ('UV', 'TEXCOORD_0'), ('part', '_PART')):
        if key in at: o[k] = acc(J, B, at[key]).astype(np.float64)
    if 'COLOR_0' in at:
        a = J['accessors'][at['COLOR_0']]; c = acc(J, B, at['COLOR_0']).astype(np.float64)
        o['C'] = c / {5123: 65535.0, 5121: 255.0, 5126: 1.0}[a['componentType']]
    # a file whose point rows are not all as long as its points (Sal's film head of 3bd9ca54: 44,750 points, _PART and COLOR_0 45,398 rows): named in o['faults'];
    # a colour row that is one value everywhere is cut to length; a part row is taken out (o['partBad'] holds its first rows, NOT to be trusted)
    n = len(o['P']); o['faults'] = {}
    for k, key in (('part', '_PART'), ('C', 'COLOR_0'), ('N', 'NORMAL'), ('UV', 'TEXCOORD_0')):
        if k in o and len(o[k]) != n:
            o['faults'][key] = dict(rows=int(len(o[k])), points=n)
            if k == 'C' and len(np.unique(o[k], axis=0)) == 1: o[k] = o[k][:n]
            elif k == 'part': o['partBad'] = o.pop('part')[:n]
            else: raise ValueError('%s has %d rows for %d points' % (key, len(o[k]), n))
    names = m.get('extras', {}).get('targetNames', [])
    o['names'] = names
    o['S'] = np.stack([acc(J, B, t['POSITION']).astype(np.float64) for t in pr.get('targets', [])]) if pr.get('targets') else np.zeros((0, len(o['P']), 3))
    return o

class Writer:
    def __init__(self):
        self.chunks = []; self.views = []; self.accs = []; self.size = 0
    def view(self, raw, target=None):
        pad = (-len(raw)) % 4; v = {'buffer': 0, 'byteOffset': self.size, 'byteLength': len(raw)}
        if target: v['target'] = target
        self.chunks.append(raw + b'\x00' * pad); self.size += len(raw) + pad; self.views.append(v); return len(self.views) - 1
    def acc(self, arr, ctype, typ, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(arr.astype(np.dtype(CT[ctype])))
        a = dict(bufferView=self.view(arr.tobytes(), target), componentType=ctype, count=int(len(arr)), type=typ)
        if normalized: a['normalized'] = True
        if minmax: a['min'] = arr.reshape(len(arr), -1).min(0).tolist(); a['max'] = arr.reshape(len(arr), -1).max(0).tolist()
        self.accs.append(a); return len(self.accs) - 1
    def sparse(self, d, floor=1e-9):
        """a shape's offsets [N,3] as a sparse accessor"""
        d = d.astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > floor)[0]
        a = dict(componentType=5126, count=int(len(d)), type='VEC3', min=d.min(0).tolist(), max=d.max(0).tolist())
        if len(idx):
            small = len(d) < 65536
            a['sparse'] = dict(count=int(len(idx)), indices=dict(bufferView=self.view(idx.astype('<u2' if small else '<u4').tobytes()), componentType=5123 if small else 5125), values=dict(bufferView=self.view(d[idx].astype('<f4').tobytes())))
        else:
            a['min'] = [0, 0, 0]; a['max'] = [0, 0, 0]
            a['bufferView'] = self.view(np.zeros((len(d), 3), '<f4').tobytes()) if len(d) < 2000 else None
            if a['bufferView'] is None:
                del a['bufferView']; a['sparse'] = dict(count=1, indices=dict(bufferView=self.view(np.zeros(1, '<u4').tobytes()), componentType=5125), values=dict(bufferView=self.view(np.zeros((1, 3), '<f4').tobytes())))
        self.accs.append(a); return len(self.accs) - 1
    def prim(self, m, material):
        """m: dict P N [UV] [C] [part] T [S names] in the file's units"""
        n = len(m['P']); at = dict(POSITION=self.acc(m['P'], 5126, 'VEC3', 34962, True), NORMAL=self.acc(m['N'], 5126, 'VEC3', 34962))
        if 'UV' in m: at['TEXCOORD_0'] = self.acc(m['UV'], 5126, 'VEC2', 34962)
        if 'C' in m: at['COLOR_0'] = self.acc(np.clip(np.round(m['C'] * 65535), 0, 65535), 5123, 'VEC4', 34962, normalized=True)
        if 'TAN' in m: at['TANGENT'] = self.acc(m['TAN'], 5126, 'VEC4', 34962)
        if 'part' in m: at['_PART'] = self.acc(m['part'].reshape(-1), 5126, 'SCALAR', 34962)
        p = dict(attributes=at, indices=self.acc(m['T'].reshape(-1), 5123 if n < 65536 else 5125, 'SCALAR', 34963), material=material)
        if len(m.get('S', [])): p['targets'] = [dict(POSITION=self.sparse(d)) for d in m['S']]
        return p
    def write(self, path, J):
        J = dict(J); J['accessors'] = self.accs; J['bufferViews'] = self.views; J['buffers'] = [dict(byteLength=self.size)]
        js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4); body = b''.join(self.chunks)
        open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body)
        return 28 + len(js) + len(body)
