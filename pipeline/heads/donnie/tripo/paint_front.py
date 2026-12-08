#!/usr/bin/env python3
"""paint_front.py: the paint of a head file and of Brandon's file as it came, laid flat from the front with no light (reads only; numpy, PIL).

    python3 paint_front.py --head TIER.glb [--face NAME --shapes '{"jawOpen": 0.26, ..}'] [--his HIS.glb --place cut.json --kinds K.npz]
                           [--box x0,y0,x1,y1] [--step 0.25] [--dark 70] --out DIR --name N [--report r.json]

The head's frame, mm: x across (picture-right is +x), y up, z to the front. The box is in mm (default -52,-150,52,-44: under the nose to the chin).
THE HEAD FILE: every draw of the file (head, hair, mouth parts; the balls too) with the node's own move and, with --shapes, each named
shape at its weight on every draw that has it, drawn triangle by triangle, the nearest to the front kept. A place's paint is the glTF base
colour with no light: the colour picture at the point's UV (bilinear) times COLOR_0 where the draw has one, or COLOR_0 alone, said as sRGB
0 to 255. Each place also keeps its draw's name.
HIS FILE (never in git): his points placed by cut.json (his_surface.py); every triangle's three corners and middle are dropped on the grid,
the nearest to the front kept (his triangles are smaller than a grid place); paint = his colour picture at the UV; each place keeps the
kind of its triangle (donnie.kinds.tri.npz of the hair's builder). A place whose nearest drop lies more than 3 mm behind the nearest of
its 8 neighbours is a hole in the drops (a surface behind shows through) and is counted as not reached.
WRITES N.paint.png (the map, one px a place, no word in it), N.npz (rgb, depth, draw or kind), and with --his HIS.paint.png and his.npz.
SAYS (report): the dark paint on the head draw's triangles that own texels (TIER.json's fit.linings.trianglesThatOwnTexels, or --json; so
no lining and none of the mouth's parts: at this mouth that is the mustache) in the whole box: its places and mm2, its box, its width, how
high it stands on columns at set parts of its width and the mean over the middle half of the width. Also, for the places darker than --dark (Rec. 709 luminance of the sRGB values) in --dark-box (default -50,-112,50,-48: the
mustache's reach at rest): how many, their mean colour and luminance, in the head file and in his; and over his dark places the head
file's mean colour at the same places (only true at rest: a face moves the head's places and not his).
What it does not say: how a colour looks under the game's light.
"""
import argparse, hashlib, io, json, os, struct, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--face', default='rest'); ap.add_argument('--shapes', default='{}')
ap.add_argument('--his', default=''); ap.add_argument('--place', default=''); ap.add_argument('--kinds', default=''); ap.add_argument('--box', default='-52,-150,52,-44'); ap.add_argument('--dark-box', default='-50,-112,50,-48')
ap.add_argument('--step', type=float, default=0.25); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--out', required=True); ap.add_argument('--name', required=True); ap.add_argument('--report', default=''); ap.add_argument('--json', default='')
a = ap.parse_args(); x0, y0, x1, y1 = [float(v) for v in a.box.split(',')]; st = a.step; W = int(round((x1 - x0) / st)); H = int(round((y1 - y0) / st)); os.makedirs(a.out, exist_ok=True)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - 0.055)
def tex(im, uv):                                   # bilinear, glTF's UV (v down from the picture's top), repeat
    h, w = im.shape[:2]; u = uv[:, 0] * w - 0.5; v = uv[:, 1] * h - 0.5; u0 = np.floor(u).astype(int); v0 = np.floor(v).astype(int); fu = (u - u0)[:, None]; fv = (v - v0)[:, None]
    g = lambda r, c: im[r % h, c % w]
    return (g(v0, u0) * (1 - fu) + g(v0, u0 + 1) * fu) * (1 - fv) + (g(v0 + 1, u0) * (1 - fu) + g(v0 + 1, u0 + 1) * fu) * fv
def picture(J, B, mat):
    t = mat.get('pbrMetallicRoughness', {}).get('baseColorTexture')
    if t is None: return None
    im = J['images'][J['textures'][t['index']]['source']]; bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    return lin(np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')).astype(np.float64) / 255.0)
# ---- the head file
J, B = glbio.load(a.head); w = json.loads(a.shapes); rgb = np.zeros((H, W, 3)); dep = np.full((H, W), -1e9); who = np.full((H, W), -1, np.int16); tri = np.full((H, W), -1, np.int32); names = []; took = {}
for n in J['nodes']:
    if 'mesh' not in n: continue
    m = J['meshes'][n['mesh']]; d = glbio.read_mesh(J, B, m['name']); P = d['P'] * 1000 + np.array(n.get('translation', [0, 0, 0]), float) * 1000
    for k, v in w.items():
        if k in d['names'] and v: P = P + d['S'][d['names'].index(k)] * 1000 * v; took.setdefault(k, []).append(m['name'])
    pic = picture(J, B, J['materials'][J['meshes'][n['mesh']]['primitives'][0]['material']]); names.append(m['name']); di = len(names) - 1; T = d['T']
    A_, B_, C_ = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_)
    for t in np.nonzero((hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]:
        pa, pb, pc = A_[t], B_[t], C_[t]; c0 = max(0, int(np.floor((lo[t, 0] - x0) / st))); c1 = min(W - 1, int(np.ceil((hi[t, 0] - x0) / st))); r0 = max(0, int(np.floor((y1 - hi[t, 1]) / st))); r1 = min(H - 1, int(np.ceil((y1 - lo[t, 1]) / st)))
        if c1 < c0 or r1 < r0: continue
        cc, rr = np.meshgrid(np.arange(c0, c1 + 1), np.arange(r0, r1 + 1)); X = x0 + (cc + 0.5) * st; Y = y1 - (rr + 0.5) * st
        den = (pb[1] - pc[1]) * (pa[0] - pc[0]) + (pc[0] - pb[0]) * (pa[1] - pc[1])
        if abs(den) < 1e-12: continue
        l0 = ((pb[1] - pc[1]) * (X - pc[0]) + (pc[0] - pb[0]) * (Y - pc[1])) / den; l1 = ((pc[1] - pa[1]) * (X - pc[0]) + (pa[0] - pc[0]) * (Y - pc[1])) / den; l2 = 1 - l0 - l1
        ins = (l0 >= -1e-9) & (l1 >= -1e-9) & (l2 >= -1e-9)
        if not ins.any(): continue
        z = l0 * pa[2] + l1 * pb[2] + l2 * pc[2]; ins &= z > dep[rr, cc]
        if not ins.any(): continue
        L = np.stack([l0[ins], l1[ins], l2[ins]], 1); col = np.ones((len(L), 3))
        if pic is not None and 'UV' in d: col = tex(pic, L @ d['UV'][T[t]])
        if 'C' in d: col = col * (L @ d['C'][T[t]][:, :3])
        rgb[rr[ins], cc[ins]] = col; dep[rr[ins], cc[ins]] = z[ins]; who[rr[ins], cc[ins]] = di; tri[rr[ins], cc[ins]] = t
S8 = np.round(np.clip(srgb(rgb), 0, 1) * 255); S8[who < 0] = 128; Image.fromarray(S8.astype(np.uint8)).save(os.path.join(a.out, a.name + '.paint.png')); np.savez_compressed(os.path.join(a.out, a.name + '.npz'), rgb=S8.astype(np.uint8), depth=dep, draw=who, triangle=tri, names=np.array(names))
lum = lambda s: 0.2126 * s[..., 0] + 0.7152 * s[..., 1] + 0.0722 * s[..., 2]; bx0, by0, bx1, by1 = [float(v) for v in a.dark_box.split(',')]
cols = x0 + (np.arange(W) + 0.5) * st; rows = y1 - (np.arange(H) + 0.5) * st; inb = ((cols >= bx0) & (cols <= bx1))[None, :] & ((rows >= by0) & (rows <= by1))[:, None]
def told(S, mask): return dict(places=int(mask.sum()), mm2=round(float(mask.sum()) * st * st, 1), meanColour=[int(round(v)) for v in S[mask].mean(0)] if mask.any() else None, meanLuminance=round(float(lum(S[mask]).mean()), 1) if mask.any() else None)
headDraw = names.index('head') if 'head' in names else -1; mine = inb & (who == headDraw) & (lum(S8) < a.dark)
tj = a.json or a.head[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels'] if os.path.exists(tj) else None
skinDark = (who == headDraw) & (lum(S8) < a.dark) & (tri < own) if own is not None else None     # dark paint on the head draw's triangles that own texels: not a lining, not the mouth's parts
def reach(mask):                                                                                 # how the dark skin paint lies: its box, its width, and how high it stands on columns at set parts of its width
    if mask is None or not mask.any(): return None
    cs = np.nonzero(mask.any(0))[0]; rs = np.nonzero(mask.any(1))[0]; cx = (cs.min() + cs.max()) / 2.0; wd = cs.max() - cs.min() + 1
    return dict(told(S8, mask), boxMm=[round(x0 + cs.min() * st, 2), round(y1 - (rs.max() + 1) * st, 2), round(x0 + (cs.max() + 1) * st, 2), round(y1 - rs.min() * st, 2)], widthMm=round(wd * st, 2),
                heightMmOnColumnsAtPartsOfTheWidthFromItsMiddle={str(o): round(float(mask[:, int(round(cx + o * wd))].sum()) * st, 2) for o in (-0.35, -0.25, -0.15, -0.07, 0.07, 0.15, 0.25, 0.35)},
                meanHeightMmOverTheMiddleHalfOfTheWidth=round(float(mask[:, int(round(cx - wd / 4)):int(round(cx + wd / 4)) + 1].sum(0).mean()) * st, 2))
out = dict(tool='pipeline/heads/donnie/tripo/paint_front.py', head=os.path.basename(a.head), headSha256=sha(a.head), face=a.face, shapes=w, drawsThatTookEachShape=took, boxMm=[x0, y0, x1, y1], stepMm=st, darkBoxMm=[bx0, by0, bx1, by1], darkUnderLuminance=a.dark,
           headFile=dict(placesByDraw={names[i]: int((who == i).sum()) for i in range(len(names))}, darkPlacesOfTheHeadDrawInTheDarkBox=told(S8, mine), trianglesThatOwnTexels=own,
                         darkPaintOnTheHeadDrawsTrianglesThatOwnTexelsInTheWholeBox=reach(skinDark)))
# ---- his file
if a.his:
    import his_surface
    Pm, T, how = his_surface.placed(a.his, a.place); f = open(a.his, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; HJ = json.loads(f[20:20 + jl]); HB = memoryview(f)[20 + jl + 8:]
    p = HJ['meshes'][0]['primitives'][0]; q = HJ['accessors'][p['attributes']['TEXCOORD_0']]; bv = HJ['bufferViews'][q['bufferView']]; UV = np.frombuffer(HB, '<f4', q['count'] * 2, bv.get('byteOffset', 0) + q.get('byteOffset', 0)).reshape(-1, 2).astype(np.float64)
    im = HJ['images'][HJ['textures'][HJ['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = HJ['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
    hp = np.asarray(Image.open(io.BytesIO(bytes(HB[o:o + bv['byteLength']]))).convert('RGB')).astype(np.float64); kind = np.load(a.kinds)['kind'] if a.kinds else np.zeros(len(T), np.int8)
    A_, B_, C_ = Pm[T[:, 0]], Pm[T[:, 1]], Pm[T[:, 2]]; lo = np.minimum(np.minimum(A_, B_), C_); hi = np.maximum(np.maximum(A_, B_), C_); sel = np.nonzero((hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1))[0]
    hr = np.zeros((H, W, 3)); hd = np.full((H, W), -1e9); hk = np.full((H, W), -1, np.int16)
    for wts in ((1 / 3, 1 / 3, 1 / 3), (0.8, 0.1, 0.1), (0.1, 0.8, 0.1), (0.1, 0.1, 0.8), (0.45, 0.45, 0.1), (0.45, 0.1, 0.45), (0.1, 0.45, 0.45)):
        Q = wts[0] * Pm[T[sel, 0]] + wts[1] * Pm[T[sel, 1]] + wts[2] * Pm[T[sel, 2]]; uv = wts[0] * UV[T[sel, 0]] + wts[1] * UV[T[sel, 1]] + wts[2] * UV[T[sel, 2]]
        c = np.floor((Q[:, 0] - x0) / st).astype(int); r = np.floor((y1 - Q[:, 1]) / st).astype(int); ok = (c >= 0) & (c < W) & (r >= 0) & (r < H); idx = np.nonzero(ok)[0]; order = idx[np.argsort(Q[idx, 2])]   # the nearest is written last
        col = tex(hp, uv[order]); keep = Q[order, 2] > hd[r[order], c[order]]; o2 = order[keep]; hr[r[o2], c[o2]] = col[keep]; hd[r[o2], c[o2]] = Q[o2, 2]; hk[r[o2], c[o2]] = kind[sel[o2]]
    pad = np.pad(hd, 1, constant_values=-1e9); near = np.max(np.stack([pad[1 + dy:1 + dy + H, 1 + dx:1 + dx + W] for dy in (-1, 0, 1) for dx in (-1, 0, 1)]), 0); hk[hd < near - 3.0] = -1
    HS = np.round(hr); HS[hk < 0] = 128; Image.fromarray(HS.astype(np.uint8)).save(os.path.join(a.out, 'his.paint.png')); np.savez_compressed(os.path.join(a.out, 'his.npz'), rgb=HS.astype(np.uint8), depth=hd, kind=hk)
    hisDark = inb & (hk >= 0) & (lum(HS) < a.dark); both = hisDark & (who == headDraw)
    out['his'] = dict(how, placesByKind={int(k): int((hk == k).sum()) for k in np.unique(hk)}, placesNotReached=int((hk < 0).sum()), darkPlacesInTheDarkBox=told(HS, hisDark), kindsOfThem={int(k): int((hk[hisDark] == k).sum()) for k in np.unique(hk[hisDark])} if hisDark.any() else {},
                      theHeadFilesPaintAtHisDarkPlaces=dict(told(S8, both), hisAtTheSamePlaces=told(HS, both), headLessHisMeanLuminance=round(float((lum(S8[both]) - lum(HS[both])).mean()), 1) if both.any() else None,
                                                             saysOnlyAtRest='a face moves the head file\'s places; his file has no face'))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('head', 'face')} | dict(headDark=out['headFile']['darkPlacesOfTheHeadDrawInTheDarkBox'], his=(out.get('his') or {}).get('darkPlacesInTheDarkBox'), headAtHisDark=(out.get('his') or {}).get('theHeadFilesPaintAtHisDarkPlaces'))))
