"""glbedit.py: one draw of a head file written again from arrays, every other byte range carried as it is, the file packed with nothing left over (numpy).

    import glbedit
    J, B = glbedit.load(path)                     # B: bytes
    m = glbedit.read(J, B, 'head')                # dict: P N UV C part T S names (the file's units; S dense [shapes, points, 3]); SN too when the shapes carry normals
    ... change m (points may be added, triangles added, turned or dropped; every per-point array keeps one row a point) ...
    J, B = glbedit.replace(J, B, 'head', m)       # the draw's accessors are made anew in the forms the file had; the old ones go
    glbedit.save(out, J, B)

Forms kept: positions, normals and UVs as 32-bit floats; COLOR_0 in the old accessor's type (16-bit, normalized, four wide here); _PART as a float a
point; triangles as 16-bit while the points allow; each shape a sparse list of the points it moves (a move under 1e-9 of the file's unit is no move,
the same rule fit.py writes by, so a shape nobody changed comes out with the bytes it had).
"""
import json, struct, numpy as np
import glbio
CT = glbio.CT; NC = glbio.NC

def load(path):
    J, B = glbio.load(path); return J, bytes(B)

def read(J, B, name):
    return glbio.read_mesh(J, B, name)

def _views(J, B):
    return [B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in J['bufferViews']]

def _pack(J, blobs):
    out = bytearray()
    for v, b in zip(J['bufferViews'], blobs):
        while len(out) % 4: out.append(0)
        v['byteOffset'] = len(out); v['byteLength'] = len(b); out += b
    while len(out) % 4: out.append(0)
    J['buffers'][0]['byteLength'] = len(out); return bytes(out)

def prune(J, B):
    """accessors and byte ranges nothing points at are dropped; the rest renumbered and packed"""
    blobs = _views(J, B); ua = []
    def use(i):
        if i not in ua: ua.append(i)
    for me in J['meshes']:
        for pr in me['primitives']:
            for v in pr['attributes'].values(): use(v)
            if 'indices' in pr: use(pr['indices'])
            for t in pr.get('targets', []):
                for v in t.values(): use(v)
    for s in J.get('skins', []):
        if 'inverseBindMatrices' in s: use(s['inverseBindMatrices'])
    for an in J.get('animations', []):
        for s in an['samplers']: use(s['input']); use(s['output'])
    ua.sort(); ra = {o: n for n, o in enumerate(ua)}
    for me in J['meshes']:
        for pr in me['primitives']:
            pr['attributes'] = {k: ra[v] for k, v in pr['attributes'].items()}
            if 'indices' in pr: pr['indices'] = ra[pr['indices']]
            if 'targets' in pr: pr['targets'] = [{k: ra[v] for k, v in t.items()} for t in pr['targets']]
    for s in J.get('skins', []):
        if 'inverseBindMatrices' in s: s['inverseBindMatrices'] = ra[s['inverseBindMatrices']]
    for an in J.get('animations', []):
        for s in an['samplers']: s['input'] = ra[s['input']]; s['output'] = ra[s['output']]
    J['accessors'] = [J['accessors'][o] for o in ua]
    uv = set()
    for a in J['accessors']:
        if 'bufferView' in a: uv.add(a['bufferView'])
        if 'sparse' in a: uv.add(a['sparse']['indices']['bufferView']); uv.add(a['sparse']['values']['bufferView'])
    for im in J.get('images', []):
        if 'bufferView' in im: uv.add(im['bufferView'])
    uv = sorted(uv); rv = {o: n for n, o in enumerate(uv)}
    for a in J['accessors']:
        if 'bufferView' in a: a['bufferView'] = rv[a['bufferView']]
        if 'sparse' in a:
            a['sparse']['indices']['bufferView'] = rv[a['sparse']['indices']['bufferView']]; a['sparse']['values']['bufferView'] = rv[a['sparse']['values']['bufferView']]
    for im in J.get('images', []):
        if 'bufferView' in im: im['bufferView'] = rv[im['bufferView']]
    J['bufferViews'] = [J['bufferViews'][o] for o in uv]; blobs = [blobs[o] for o in uv]
    for v in J['bufferViews']: v.pop('byteStride', None) if False else None
    return J, _pack(J, blobs)

def replace(J, B, name, m, floor=1e-9):
    J = json.loads(json.dumps(J)); blobs = _views(J, B)
    for a in J['accessors']:                                   # every accessor is first made to start at its own range's start, so ranges can be moved freely
        if a.get('byteOffset'): raise SystemExit('an accessor starts inside a shared range')
    mi, pr = glbio.mesh(J, B, name); at = pr['attributes']; n = len(m['P'])
    def view(raw, target=None):
        v = {'buffer': 0, 'byteOffset': 0, 'byteLength': len(raw)}
        if target: v['target'] = target
        J['bufferViews'].append(v); blobs.append(bytes(raw)); return len(J['bufferViews']) - 1
    def acc(arr, ctype, typ, target=None, minmax=False, normalized=False):
        arr = np.ascontiguousarray(np.asarray(arr).astype(np.dtype(CT[ctype]))); a = dict(bufferView=view(arr.tobytes(), target), componentType=ctype, count=int(len(arr)), type=typ)
        if normalized: a['normalized'] = True
        if minmax: a['min'] = arr.reshape(len(arr), -1).min(0).tolist(); a['max'] = arr.reshape(len(arr), -1).max(0).tolist()
        J['accessors'].append(a); return len(J['accessors']) - 1
    new = dict(POSITION=acc(m['P'], 5126, 'VEC3', 34962, True), NORMAL=acc(m['N'], 5126, 'VEC3', 34962))
    if 'TEXCOORD_0' in at: new['TEXCOORD_0'] = acc(m['UV'], 5126, 'VEC2', 34962)
    if 'COLOR_0' in at:
        o = J['accessors'][at['COLOR_0']]; sc = {5123: 65535.0, 5121: 255.0, 5126: 1.0}[o['componentType']]; c = np.asarray(m['C'])[:, :NC[o['type']]]
        new['COLOR_0'] = acc(np.clip(np.round(c * sc), 0, sc) if sc > 1 else c, o['componentType'], o['type'], 34962, normalized=bool(o.get('normalized')))
    if '_PART' in at: new['_PART'] = acc(np.asarray(m['part']).reshape(-1), 5126, 'SCALAR', 34962)
    for k in at:
        if k not in new: raise SystemExit('the draw carries ' + k + ', which this tool does not write')
    pr['attributes'] = new; pr['indices'] = acc(np.asarray(m['T']).reshape(-1), 5123 if n < 65536 else 5125, 'SCALAR', 34963)
    if 'targets' in pr:
        S = np.asarray(m['S']); assert S.shape[0] == len(pr['targets']) and S.shape[1] == n; tg = []
        for d in S:
            d = d.astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > floor)[0]
            a = dict(componentType=5126, count=n, type='VEC3', min=d.min(0).tolist(), max=d.max(0).tolist())
            if len(idx):
                small = n < 65536
                a['sparse'] = dict(count=int(len(idx)), indices=dict(bufferView=view(idx.astype('<u2' if small else '<u4').tobytes()), componentType=5123 if small else 5125), values=dict(bufferView=view(d[idx].astype('<f4').tobytes())))
            else:
                a['min'] = [0, 0, 0]; a['max'] = [0, 0, 0]; a['sparse'] = dict(count=1, indices=dict(bufferView=view(np.zeros(1, '<u4').tobytes()), componentType=5125), values=dict(bufferView=view(np.zeros((1, 3), '<f4').tobytes())))
            J['accessors'].append(a); tg.append(dict(POSITION=len(J['accessors']) - 1))
        if m.get('SN') is not None:                              # each shape's addition to the normals, sparse; every shape carries one (glTF asks the same attributes of every target)
            SN = np.asarray(m['SN']); assert SN.shape == S.shape
            for t, d in zip(tg, SN):
                d = d.astype(np.float32); idx = np.nonzero(np.abs(d).max(1) > floor)[0]; small = n < 65536
                if not len(idx): idx = np.zeros(1, np.int64)
                a = dict(componentType=5126, count=n, type='VEC3', sparse=dict(count=int(len(idx)), indices=dict(bufferView=view(idx.astype('<u2' if small else '<u4').tobytes()), componentType=5123 if small else 5125), values=dict(bufferView=view(d[idx].astype('<f4').tobytes()))))
                J['accessors'].append(a); t['NORMAL'] = len(J['accessors']) - 1
        pr['targets'] = tg
    B2 = _pack(J, blobs)
    return prune(J, B2)

def save(path, J, B):
    glbio.save(path, J, B)

def normals(P, T, weld_mm_in_units=1e-6):
    """a normal a point: the area-weighted mean over the triangles round every point that stands at its place"""
    fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    _, w = np.unique(np.round(P / weld_mm_in_units).astype(np.int64), axis=0, return_inverse=True); w = w.ravel(); acc_ = np.zeros((w.max() + 1, 3))
    for k in range(3): np.add.at(acc_, w[T[:, k]], fn)
    N = acc_[w]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-20)
