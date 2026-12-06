"""A hair-coloured plug under Brandon's hair where the head's own torn triangles were taken out (B1272 (4): the rough left ear's see-through).

    python3 -B ear_plug.py --ears <name>_ears.<tier>.npz --head <head>.glb --tris "hisLeft:2005,2011;hisRight:2109" --his <folder: P.npy I.npy kinds.npy>
        --frames frames.json --key vince.rough [--edge 6 --down 0.4 --hisHairKind 2 --capPart 6 --block 24 --json out.json]

MEASURED cause (Vince's rough head of merge 4, his left): the see-through over the helix's top front is not at the piece's rim (no rim edge lies within 2.5 mm
of it, so ear_skirt.py finds nothing to do): it is the hole left by the head's own triangles of hair and skin mixed that ear_shards.py --drop took out because
they stood over the ear's skin. Brandon's surface under that hole is his HAIR, which the piece (his skin) does not carry and the head's cap does not reach.
Putting the triangles back (ear_putback.py) closes the hole and lays a smear of hair and skin over the helix's front again.

Here each head triangle named in --tris is cut into small triangles (edges of --edge mm or less), every point of them is set on the nearest place of Brandon's
whole surface and --down mm under it, and a small triangle is kept only where all three of its points landed on his hair (kinds.npy = --hisHairKind): the plug
is hair under hair and never lies under the ear's skin. It takes his surface's normal there. Its colour is ONE colour: the median of the built head's own cap
paint (the triangles of --capPart) within 25 mm of the plug, painted as a --block px square in a free corner of the piece's tile (colour and a flat normal);
every plug point reads that square's middle. The new points are added the way ear_skirt.py's strip is (`skirt` true: welded to nothing, no rim).
Says the triangles named, the small triangles made and kept, the plug's area and its points' distances to his surface.
"""
import sys, os, io, json, numpy as np
from PIL import Image
from scipy import ndimage
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g, ear_surf
a = sys.argv[1:]; arg = dict(zip(a[0::2], a[1::2])); DOWN = float(arg.get('--down', 0.4)); EDGE = float(arg.get('--edge', 6.0)); HK = int(arg.get('--hisHairKind', 2)); CAP = int(arg.get('--capPart', 6)); BLK = int(arg.get('--block', 24))
E = dict(np.load(arg['--ears'])); said = json.loads(str(E['said'])); stem = arg['--ears'][:-4]
if 'plug' in said: raise SystemExit('this file has its plug already')
J, B = g.load(arg['--head']); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; part = M['part'][:, 0].astype(int); UV = M['UV']
fr = ear_surf.frame(arg['--key'], arg['--frames']); HP = ear_surf.to_head_mm(np.load(arg['--his'] + '/P.npy').astype(np.float64), fr); HI = np.load(arg['--his'] + '/I.npy').astype(np.int64).reshape(-1, 3); KI = np.load(arg['--his'] + '/kinds.npy')
named = {}
for part_ in arg['--tris'].split(';'):
    nm, _, lst = part_.partition(':'); named[nm] = [int(v) for v in lst.split(',') if v]
allp = np.concatenate([Q[T[t]] for v in named.values() for t in v]); lo = allp.min(0) - 20; hi = allp.max(0) + 20; hm = HP[HI].mean(1); reg = ((hm > lo) & (hm < hi)).all(1)
us, iv = np.unique(HI[reg], return_inverse=True); HT = iv.reshape(-1, 3); HIS = ear_surf.Surf(HP[us], HT); hk = KI[reg]; hp = HP[us][HT]; hn = np.cross(hp[:, 1] - hp[:, 0], hp[:, 2] - hp[:, 0]); hn /= np.maximum(np.linalg.norm(hn, axis=1), 1e-12)[:, None]
# the head's own cap paint near the plug: one colour
mi, pr = g.mesh(J, B, 'head'); tx = J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]; bv = J['bufferViews'][J['images'][tx['source']]['bufferView']]
PA = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB')).astype(int)
capT = np.nonzero((part[T] == CAP).all(1))[0]; cc = Q[T[capT]].mean(1); res = dict(tool='ear_plug.py', downMm=DOWN, edgeMm=EDGE, sides={})
key = {}; pts = []; src = []; tris = []; sides = []; kept_by = {}
def point(p, s):
    k = tuple(np.round(p * 1000).astype(np.int64))
    if k not in key: key[k] = len(pts); pts.append(p); sides.append(s)
    return key[k]
for nm, lst in named.items():
    s = 0 if nm == 'hisLeft' else 1; made = 0; small = []
    for t in lst:
        p = Q[T[t]]; n = max(1, int(np.ceil(max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[1]), np.linalg.norm(p[0] - p[2])) / EDGE)))
        gi = {(i, j): point(p[0] + (p[1] - p[0]) * i / n + (p[2] - p[0]) * j / n, s) for i in range(n + 1) for j in range(n + 1 - i)}
        for i in range(n):
            for j in range(n - i):
                small.append((gi[i, j], gi[i + 1, j], gi[i, j + 1])); made += 1
                if i + j < n - 1: small.append((gi[i + 1, j], gi[i + 1, j + 1], gi[i, j + 1])); made += 1
    kept_by[nm] = (lst, made, small)
P0 = np.array(pts); d, cp, ht = HIS.closest(P0); onHair = hk[ht] == HK; N = hn[ht]; out = np.sign(P0[:, 0])[:, None] * np.array([1.0, 0, 0]); flip = (N * out).sum(1) < 0     # his triangles wind outward; said if any does not
P1 = cp - DOWN * N; use = np.zeros(len(P0), bool); ntri = []
for nm, (lst, made, small) in kept_by.items():
    keep = [q for q in small if onHair[list(q)].all()]; area = 0.0
    for q in keep:
        q = list(q); nn = np.cross(P1[q[1]] - P1[q[0]], P1[q[2]] - P1[q[0]]); area += np.linalg.norm(nn) / 2
        if nn @ N[q].sum(0) < 0: q = [q[0], q[2], q[1]]
        ntri.append(q); use[q] = True
    res['sides'][nm] = dict(headTrianglesNamed=lst, smallTrianglesMade=made, ofThoseKeptAllThreePointsOnHisHair=len(keep), plugAreaMm2=round(float(area), 1))
if not ntri: raise SystemExit('no small triangle landed on his hair: nothing added ' + json.dumps(res))
idx = np.nonzero(use)[0]; re = -np.ones(len(P0), np.int64); re[idx] = np.arange(len(idx)); ntri = re[np.array(ntri)]; nco = P1[idx] / 1000.0; nno = N[idx]; nsd = np.array(sides)[idx]; n = len(idx)
near = capT[np.linalg.norm(cc[:, None] - P1[idx][None].mean(1), axis=1) < 25] if False else capT[(np.abs(cc - P1[idx].mean(0)) < 25).all(1)]
uvc = UV[T[near]].mean(1); col = np.median(PA[np.clip((uvc[:, 1] * PA.shape[0]).astype(int), 0, PA.shape[0] - 1), np.clip((uvc[:, 0] * PA.shape[1]).astype(int), 0, PA.shape[1] - 1)], axis=0).astype(int)
# a free square of the tile
C = np.asarray(Image.open(stem + '.colour.png').convert('RGBA')).copy(); Nn = np.asarray(Image.open(stem + '.normal.png').convert('RGBA')).copy(); TH, TW = C.shape[:2]
dist = ndimage.distance_transform_edt(C[:, :, 3] == 0); dist[:BLK, :] = 0; dist[-BLK:, :] = 0; dist[:, :BLK] = 0; dist[:, -BLK:] = 0; y, x = np.unravel_index(np.argmax(dist), dist.shape)
if dist[y, x] < BLK * 0.75 + 4: raise SystemExit('no free square of %d px in the tile (freest %.1f px)' % (BLK, dist[y, x]))
h = BLK // 2; C[y - h:y + h, x - h:x + h] = [col[0], col[1], col[2], 255]; Nn[y - h:y + h, x - h:x + h] = [128, 128, 255, 255]
Image.fromarray(C).save(stem + '.colour.png'); Image.fromarray(Nn).save(stem + '.normal.png')
had = len(E['co']); skirt = E['skirt'] if 'skirt' in E else np.zeros(had, bool)
E['co'] = np.r_[E['co'], nco].astype(E['co'].dtype); E['no'] = np.r_[E['no'], nno].astype(E['no'].dtype); E['uv'] = np.r_[E['uv'], np.tile([(x + 0.0) / TW, (y + 0.0) / TH], (n, 1))].astype(E['uv'].dtype)
E['tri'] = np.r_[E['tri'], ntri + had].astype(E['tri'].dtype); E['side'] = np.r_[E['side'], nsd].astype(E['side'].dtype); E['chart'] = np.r_[E['chart'], np.zeros(n)].astype(E['chart'].dtype); E['rim'] = np.r_[E['rim'], np.zeros(n, bool)]
E['under'] = np.r_[E['under'], np.full(n, DOWN)].astype(E['under'].dtype); E['weld'] = np.r_[E['weld'], np.full(n, -1)].astype(E['weld'].dtype); E['weldToHis'] = np.r_[E['weldToHis'], np.zeros(n, bool)]; E['skirt'] = np.r_[skirt, np.ones(n, bool)]
dd = HIS.closest(nco * 1000.0)[0]
res.update(pointsAdded=int(n), trianglesAdded=int(len(ntri)), pointsAfter=int(len(E['co'])), trianglesAfter=int(len(E['tri'])), plugPointsToHisSurfaceMm_mean_most=[round(float(dd.mean()), 3), round(float(dd.max()), 3)],
           hisTrianglesThereThatDoNotWindOutward=int(flip[idx].sum()), colour=dict(rgb=[int(v) for v in col], fromTheHeadsCapTrianglesWithin25Mm=int(len(near)), squareAtPx=[int(x - h), int(y - h)], squarePx=BLK, freeRoundItPx=round(float(dist[y, x]), 1)))
said['plug'] = res; E['said'] = json.dumps(said); np.savez(arg['--ears'], **E); print(json.dumps(res))
if '--json' in arg: json.dump(res, open(arg['--json'], 'w'), indent=1)
