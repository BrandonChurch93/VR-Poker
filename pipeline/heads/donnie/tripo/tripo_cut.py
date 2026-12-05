"""tripo_cut.py: a generated bust (one mesh, one material, pictures) set in the game head's frame, its clothes cut off,
and reduced to the two tiers' triangle counts (lead's B970).  Runs in the system's Python (numpy, scipy, PIL,
fast_simplification).

    python3 tripo_cut.py --in BUST.glb --out DIR --points points.json [--film-triangles 50000 --rough-triangles 11500]

points.json holds the named points given by hand, in the file's own units and axes (y up, face to +z, +x his left):
  irisLeft, irisRight: [x, y] about the middle of each iris seen from the front (within `irisSearch` of it the tool finds
  the dark disc itself and takes its middle and its front);  and the rule that parts clothes from neck and hair.
What it writes into DIR: source.glb (his surface without the clothes, in the game head's frame and metres, his own
unwrapping and pictures, the material renamed), film.npz and rough.npz (points and triangles of the reduced surfaces,
no unwrapping yet), cut.json (every number).
"""
import argparse, io, json, struct, sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None

ap = argparse.ArgumentParser()
ap.add_argument('--in', dest='src', required=True); ap.add_argument('--out', required=True); ap.add_argument('--points', required=True)
ap.add_argument('--film-triangles', type=int, default=38000); ap.add_argument('--rough-triangles', type=int, default=9000)
ap.add_argument('--film-px', type=int, default=2048); ap.add_argument('--rough-px', type=int, default=1024)
ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--kinds', default='')
a = ap.parse_args()
PT = json.load(open(a.points))
IPD_MM = PT.get('irisesApartMm', 92.16)

f = open(a.src, 'rb').read()
jl = struct.unpack('<I', f[12:16])[0]; J = json.loads(f[20:20 + jl]); B = memoryview(f)[20 + jl + 8:]
def acc(i, dt, n):
    q = J['accessors'][i]; bv = J['bufferViews'][q['bufferView']]; o = bv.get('byteOffset', 0) + q.get('byteOffset', 0)
    return np.frombuffer(B, dt, q['count'] * n, o).reshape(-1, n)
prim = J['meshes'][0]['primitives'][0]
P = acc(prim['attributes']['POSITION'], '<f4', 3).astype(np.float64); N = acc(prim['attributes']['NORMAL'], '<f4', 3)
UV = acc(prim['attributes']['TEXCOORD_0'], '<f4', 2); T = acc(prim['indices'], '<u4', 1).reshape(-1, 3).astype(np.int64)
def image(i):
    bv = J['bufferViews'][J['images'][i]['bufferView']]; o = bv.get('byteOffset', 0)
    return bytes(B[o:o + bv['byteLength']])
mat = J['materials'][prim['material']]
tex = lambda ref: J['textures'][ref['index']]['source']
i_col = tex(mat['pbrMetallicRoughness']['baseColorTexture']); i_nrm = tex(mat['normalTexture'])
col = np.asarray(Image.open(io.BytesIO(image(i_col))).convert('RGB'))
H, W = col.shape[:2]
c = col[np.clip((UV[:, 1] * H).astype(int), 0, H - 1), np.clip((UV[:, 0] * W).astype(int), 0, W - 1)].astype(float)

# ---- the irises: the dark disc about each given point, among points that face the front
def iris(xy):
    r = PT.get('irisSearch', 0.012)
    near = (np.hypot(P[:, 0] - xy[0], P[:, 1] - xy[1]) < r) & (N[:, 2] > 0.3) & (P[:, 2] > 0)
    front = P[near][:, 2].max()
    near &= P[:, 2] > front - 0.03
    dark = near & (c.sum(1) < PT.get('irisDarkSum', 330))
    q = P[dark]
    return q.mean(0), float(q[:, 2].max()), int(dark.sum()), float(np.ptp(q[:, 0])), float(np.ptp(q[:, 1]))
(cl, zl, nl, wl, hl), (cr, zr, nr, wr, hr) = iris(PT['irisLeft']), iris(PT['irisRight'])
unit_mm = IPD_MM / float(np.linalg.norm(cl[:2] - cr[:2]))
roll = float(np.arctan2(cl[1] - cr[1], cl[0] - cr[0]))            # his left iris is at +x
yaw = float(np.arctan2(zl - zr, cl[0] - cr[0]))
mid = np.array([(cl[0] + cr[0]) / 2, (cl[1] + cr[1]) / 2, (zl + zr) / 2])
cr_, sr_ = np.cos(-roll), np.sin(-roll)
Rz = np.array([[cr_, -sr_, 0], [sr_, cr_, 0], [0, 0, 1]])
cy_, sy_ = np.cos(yaw), np.sin(yaw)
Ry = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]])
Rm = Ry @ Rz if PT.get('levelTheIrises', True) else np.eye(3)
front_mm = PT.get('irisFrontMm', 6.0)                              # where the game head's iris front stands, mm in front of its origin
Pm = ((P - mid) @ Rm.T) * unit_mm
Pm[:, 2] += front_mm
Nm = N.astype(np.float64) @ Rm.T

# ---- the clothes: by colour, under a height; then only the pieces of it that are large or reach the bottom
CR = PT['clothes']
y = Pm[:, 1]
ratio = c[:, 1] / np.maximum(c[:, 0], 1)
dark = c[:, 0] < CR['darkRedUnder']
light = (c[:, 0] > CR['lightRedOver']) & (ratio > CR['lightGreenOverRedOver'])
gold = (c[:, 0] > 150) & (ratio > 0.7) & (c[:, 2] / np.maximum(c[:, 0], 1) < 0.62)
cloth_v = ((dark | light | gold) & (y < CR['underMm'])) | (y < CR['allUnderMm'])
cloth_t = cloth_v[T].all(1) | (y[T].max(1) < CR['allUnderMm'])
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def pieces(tris, n):
    e = np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]]])
    g = coo_matrix((np.ones(len(e), np.int8), (e[:, 0], e[:, 1])), shape=(n, n))
    return connected_components(g, directed=False)[1]
# weld by place, so the unwrapping's seams do not part a piece
_, weld = np.unique(np.round(P, 6), axis=0, return_inverse=True); weld = weld.ravel(); nw = int(weld.max()) + 1
Tw = weld[T]
lab = pieces(Tw[cloth_t], nw)
tl = lab[Tw[cloth_t][:, 0]]
size = np.bincount(tl, minlength=lab.max() + 1)
lowest = np.full(lab.max() + 1, np.inf); np.minimum.at(lowest, tl, y[T[cloth_t]].min(1))
big = (size > CR['pieceTrianglesOver']) | (lowest < CR['allUnderMm'])
gone = np.zeros(len(T), bool); gone[np.nonzero(cloth_t)[0]] = big[tl]
if a.kinds:
    # the hair's builder's reading of each triangle (agent/head-donnie-hair f810ca74): 7 cloth, 8 chain, 9 not told
    # (loose scraps inside the head) go; the colour rule above is then not used
    kind = np.load(a.kinds)['kind']
    assert len(kind) == len(T), 'the kinds are not of this file'
    gone = np.isin(kind, PT.get('kindsCut', [7, 8, 9]))
keep = ~gone
lab2 = pieces(Tw[keep], nw)
tl2 = lab2[Tw[keep][:, 0]]
main = np.bincount(tl2).argmax()
k2 = np.zeros(len(T), bool); k2[np.nonzero(keep)[0]] = tl2 == main
Tk = T[k2]
used = np.unique(Tk); remap = np.full(len(P), -1, np.int64); remap[used] = np.arange(len(used))
Ps, Ns, UVs, Ts = Pm[used] * 0.001, Nm[used], UV[used], remap[Tk]

# ---- source.glb
def glb(path, Pq, Nq, UVq, Tq, images, material):
    chunks = []; views = []
    def view(raw, target=None):
        off = sum(len(x) for x in chunks); pad = (-len(raw)) % 4
        chunks.append(raw + b'\x00' * pad); v = {'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)}
        if target: v['target'] = target
        views.append(v); return len(views) - 1
    Pf = Pq.astype('<f4'); Nf = Nq.astype('<f4'); Uf = UVq.astype('<f4'); If = Tq.astype('<u4')
    acs = [dict(bufferView=view(Pf.tobytes(), 34962), componentType=5126, count=len(Pf), type='VEC3', min=Pf.min(0).tolist(), max=Pf.max(0).tolist()),
           dict(bufferView=view(Nf.tobytes(), 34962), componentType=5126, count=len(Nf), type='VEC3'),
           dict(bufferView=view(Uf.tobytes(), 34962), componentType=5126, count=len(Uf), type='VEC2'),
           dict(bufferView=view(If.tobytes(), 34963), componentType=5125, count=If.size, type='SCALAR')]
    imgs = [dict(bufferView=view(raw), mimeType=mime, name=name) for name, raw, mime in images]
    Jo = dict(asset=dict(version='2.0', generator='tripo_cut.py'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(name='head', mesh=0)],
              meshes=[dict(name='head', primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2), indices=3, material=0)])],
              materials=[dict(name=material, pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicFactor=0, roughnessFactor=0.72), normalTexture=dict(index=1))],
              textures=[dict(source=0, sampler=0), dict(source=1, sampler=0)], samplers=[dict(magFilter=9729, minFilter=9987)], images=imgs,
              accessors=acs, bufferViews=views, buffers=[dict(byteLength=sum(len(x) for x in chunks))])
    js = json.dumps(Jo, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4)
    body = b''.join(chunks)
    with open(path, 'wb') as o:
        o.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(body)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(body), 0x004E4942) + body)
glb(a.out + '/source.glb', Ps, Ns, UVs, Ts, [('colour', image(i_col), J['images'][i_col]['mimeType']), ('normal', image(i_nrm), J['images'][i_nrm]['mimeType'])], a.material)

# ---- the two tiers' surfaces: welded by place, then reduced
import fast_simplification, xatlas
_, w2 = np.unique(np.round(Ps, 7), axis=0, return_inverse=True); w2 = w2.ravel()
first = np.zeros(int(w2.max()) + 1, np.int64); first[w2[::-1]] = np.arange(len(w2))[::-1]
Pw = Ps[first]; Tw2 = w2[Ts]
Tw2 = Tw2[(Tw2[:, 0] != Tw2[:, 1]) & (Tw2[:, 1] != Tw2[:, 2]) & (Tw2[:, 0] != Tw2[:, 2])]
out = {}
for tier, n in (('film', a.film_triangles), ('rough', a.rough_triangles)):
    V, F = fast_simplification.simplify(Pw.astype(np.float32), Tw2.astype(np.int32), target_count=n, agg=5)
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]).astype(np.float64)        # area-weighted normals at the points
    N = np.zeros((len(V), 3)); [np.add.at(N, F[:, k], fn) for k in range(3)]
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-20)
    at = xatlas.Atlas(); at.add_mesh(V.astype(np.float32), F.astype(np.uint32))
    co = xatlas.ChartOptions(); co.max_cost = 30.0; co.normal_deviation_weight = 0.5; co.max_iterations = 2
    po = xatlas.PackOptions(); po.padding = 4; po.bilinear = True; po.resolution = a.film_px if tier == 'film' else a.rough_px
    at.generate(co, po)
    vm, Fq, uv = at[0]
    uv = np.stack([uv[:, 0], 1.0 - uv[:, 1]], 1)                                                # glTF's v runs down
    np.savez(a.out + '/%s.npz' % tier, V=V[vm], N=N[vm], UV=uv, F=Fq)
    out[tier] = dict(points=int(len(vm)), triangles=int(len(Fq)), pointsBeforeTheSeams=int(len(V)), charts=int(at.chart_count), atlasPx=[int(at.width), int(at.height)], filled=round(float(at.utilization), 3))
info = dict(file=a.src.split('/')[-1], points=int(len(P)), triangles=int(len(T)),
            irises=dict(left=dict(middle=[round(float(v), 5) for v in cl], front=round(zl, 5), darkPoints=nl, widthUnits=round(wl, 5), heightUnits=round(hl, 5)),
                        right=dict(middle=[round(float(v), 5) for v in cr], front=round(zr, 5), darkPoints=nr, widthUnits=round(wr, 5), heightUnits=round(hr, 5))),
            mmAUnit=round(unit_mm, 3), rollDeg=round(float(np.degrees(roll)), 3), yawDeg=round(float(np.degrees(yaw)), 3), levelled=bool(PT.get('levelTheIrises', True)),
            originInTheFilesUnits=[round(float(v), 5) for v in mid], irisFrontMm=front_mm,
            boxMm=dict(min=[round(float(v), 1) for v in Pm.min(0)], max=[round(float(v), 1) for v in Pm.max(0)]),
            clothes=dict(rule=('kinds ' + str(PT.get('kindsCut', [7, 8, 9])) + ' of ' + a.kinds.split('/')[-1]) if a.kinds else PT['clothes'], pointsOfClothColour=int(cloth_v.sum()), trianglesCutAsClothes=int(gone.sum()), trianglesOfClothColourKept=int(cloth_t.sum() - gone.sum()),
                         trianglesDroppedAsLoosePieces=int(keep.sum() - k2.sum())),
            source=dict(points=int(len(Ps)), triangles=int(len(Ts)), boxMm=dict(min=[round(float(v) * 1000, 1) for v in Ps.min(0)], max=[round(float(v) * 1000, 1) for v in Ps.max(0)])),
            tiers=out)
json.dump(info, open(a.out + '/cut.json', 'w'), indent=1)
print(json.dumps(info, indent=1))
