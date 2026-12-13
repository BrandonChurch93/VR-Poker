#!/usr/bin/env python3
"""B7274 (1), item 279: the cheek's patch read by file. No start, no make, no browser.

  python3 cheek_patch_cause_by_file.tool.py <film head .glb> <spoken still .png> <copy of F3 .png> <out .json>

R1 the texels (and the points' own colours) of the forehead and of each cheek in the head's one colour picture.
R2 the still's forehead and patch with the gain and the ACES curve of src/core/sampler.ts taken back.
R3 the same on the copy of the approved picture (a painted picture: a like-for-like ratio, no more).
R4 the cheek lit as the forehead is lit, dimmed by k, forwards through the curve and the gain.
R5 whether the page's low-light term opens on the cheek's normals, his head turned to the table's middle.
The approved picture is read only from the copy named on the command line.
"""
import sys, json, struct, io, hashlib, time
import numpy as np
from PIL import Image

GAIN = np.array([1.13, 0.93, 0.93])
IN = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
OUT = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
FORE_G = 144.8          # item 274: the still's forehead's mean G; the deep red bound is 0.6 of it
BOUND = 86.9
PATCH = np.array([162.4, 75.4, 53.6])   # item 277's mean of the joined patch


def sha8(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8]


def to_lin(s):
    s = np.asarray(s, float) / 255.0
    return np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(np.asarray(c, float), 0, 1)
    return 255.0 * np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def fit(v):
    return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)


def fit_back(y):
    # a/b = y  ->  (1 - 0.983729 y) v^2 + (0.0245786 - 0.4329510 y) v - (0.000090537 + 0.238081 y) = 0
    A = 1 - 0.983729 * y
    B = 0.0245786 - 0.4329510 * y
    C = -(0.000090537 + 0.238081 * y)
    return (-B + np.sqrt(B * B - 4 * A * C)) / (2 * A)


def forwards(lin):
    """Scene linear light -> the still's sRGB levels (sampler.ts: aces at exposure 1.0, then gain, then sRGB)."""
    c = OUT @ fit(IN @ (np.asarray(lin, float) / 0.6))
    return to_srgb(np.clip(c, 0, 1) * GAIN)


def backwards(srgb):
    """The still's sRGB levels -> scene linear light, the same sums backwards."""
    c = to_lin(srgb) / GAIN
    return np.linalg.solve(IN, fit_back(np.linalg.solve(OUT, c))) * 0.6


def acc(j, b, off, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32, 5122: np.int16, 5120: np.int8}[a['componentType']]
    start = off + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', 0)
    size = np.dtype(dt).itemsize * n
    if stride and stride != size:
        raw = np.frombuffer(b, np.uint8, count=stride * (a['count'] - 1) + size, offset=start)
        idx = (np.arange(a['count'])[:, None] * stride + np.arange(size)[None, :]).ravel()
        arr = np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], n)
    else:
        arr = np.frombuffer(b, dt, count=a['count'] * n, offset=start).reshape(a['count'], n)
    arr = arr.astype(float)
    if a.get('normalized'):
        arr = arr / {np.uint8: 255.0, np.uint16: 65535.0, np.int8: 127.0, np.int16: 32767.0}[dt]
    return arr


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def main():
    t0 = time.time()
    glb, still, f3, outp = sys.argv[1:5]
    b = open(glb, 'rb').read()
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    off = 20 + n + 8
    mesh = [m for m in j['meshes'] if m['name'] == 'head'][0]
    assert len(mesh['primitives']) == 1
    p = mesh['primitives'][0]
    mat = j['materials'][p['material']]
    P = acc(j, b, off, p['attributes']['POSITION'])
    N = acc(j, b, off, p['attributes']['NORMAL'])
    UV = acc(j, b, off, p['attributes']['TEXCOORD_0'])
    COL = acc(j, b, off, p['attributes']['COLOR_0'])[:, :3]
    tex = j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]
    img = j['images'][tex['source']]
    bv = j['bufferViews'][img['bufferView']]
    jpg = b[off + bv.get('byteOffset', 0): off + bv.get('byteOffset', 0) + bv['byteLength']]
    pic = np.asarray(Image.open(io.BytesIO(jpg)).convert('RGB')).astype(float)
    H, W = pic.shape[:2]
    u = np.clip(np.floor((UV[:, 0] % 1.0) * W).astype(int), 0, W - 1)
    v = np.clip(np.floor((UV[:, 1] % 1.0) * H).astype(int), 0, H - 1)   # glTF: v runs down the picture
    texel = pic[v, u]
    tl = to_lin(texel)
    Nn = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)

    boxes = {
        'forehead': (np.abs(P[:, 0]) <= 0.030) & (P[:, 1] >= 0.050) & (P[:, 1] <= 0.075) & (Nn[:, 2] >= 0.7),
        'cheekHisLeft': (P[:, 0] >= 0.040) & (P[:, 0] <= 0.085) & (P[:, 1] >= -0.065) & (P[:, 1] <= -0.020) & (Nn[:, 2] >= 0.2),
        'cheekHisRight': (P[:, 0] <= -0.040) & (P[:, 0] >= -0.085) & (P[:, 1] >= -0.065) & (P[:, 1] <= -0.020) & (Nn[:, 2] >= 0.2),
    }
    R1 = {'picture': {'name': img.get('name'), 'mime': img.get('mimeType'), 'bytes': bv['byteLength'], 'sha256_8': hashlib.sha256(jpg).hexdigest()[:8], 'size': [W, H]},
          'pointColours': {'points': int(len(COL)), 'allOnes': bool(np.all(COL > 0.999)), 'least': [round(float(x), 4) for x in COL.min(0)], 'mean': [round(float(x), 4) for x in COL.mean(0)]}}
    prod = {}
    for k, m in boxes.items():
        tx = tl[m].mean(0)
        pr = (tl[m] * COL[m]).mean(0)
        prod[k] = pr
        R1[k] = {'points': int(m.sum()),
                 'texelMeanLinear': [round(float(x), 4) for x in tx], 'texelMeanAsLevels': [round(float(x), 1) for x in to_srgb(tx)],
                 'pointColourMean': [round(float(x), 4) for x in COL[m].mean(0)],
                 'productMeanLinear': [round(float(x), 4) for x in pr], 'productMeanAsLevels': [round(float(x), 1) for x in to_srgb(pr)],
                 'redOverGreenLinear': {'texel': round(float(tx[0] / tx[1]), 3), 'product': round(float(pr[0] / pr[1]), 3)}}
    for k in ('cheekHisLeft', 'cheekHisRight'):
        R1[k]['overForeheadByChannel'] = [round(float(x), 3) for x in prod[k] / prod['forehead']]
        R1[k]['redOverGreenTimesTheForeheads'] = round(float((prod[k][0] / prod[k][1]) / (prod['forehead'][0] / prod['forehead'][1])), 3)

    # R2: the still
    S = np.asarray(Image.open(still).convert('RGB')).astype(float)
    fb = S[235:266, 1690:1751].reshape(-1, 3)
    pb = S[337:391, 1771:1857].reshape(-1, 3)
    deep = (pb[:, 0] - pb[:, 1] >= 60) & (pb[:, 1] < BOUND)
    fmean, pmean = fb.mean(0), pb[deep].mean(0)
    Lf, Lp = backwards(fmean), backwards(pmean)
    R2 = {'forehead': {'box': [1690, 1750, 235, 265], 'meanLevels': [round(float(x), 1) for x in fmean], 'sceneLinear': [round(float(x), 4) for x in Lf]},
          'patch': {'box': [1771, 1856, 337, 390], 'deepRedPx': int(deep.sum()), 'meanLevels': [round(float(x), 1) for x in pmean], 'sceneLinear': [round(float(x), 4) for x in Lp],
                    'papersMean': [float(x) for x in PATCH]},
          'patchOverForeheadByChannel': [round(float(x), 3) for x in Lp / Lf],
          'redOverGreen': {'forehead': round(float(Lf[0] / Lf[1]), 3), 'patch': round(float(Lp[0] / Lp[1]), 3), 'patchTimesTheForeheads': round(float((Lp[0] / Lp[1]) / (Lf[0] / Lf[1])), 3)},
          'checkForwardsOfBackwards': [round(float(x), 2) for x in forwards(Lf)]}

    # R3: the copy of the approved picture
    A = np.asarray(Image.open(f3).convert('RGB')).astype(float)
    af = A[250:291, 540:661].reshape(-1, 3).mean(0)
    R3 = {'forehead': {'box': [540, 660, 250, 290], 'meanLevels': [round(float(x), 1) for x in af]}}
    Laf = backwards(af)
    for name, (c0, c1, r0, r1) in (('cheekAtThePicturesLeft', (420, 560, 390, 500)), ('cheekAtThePicturesRight', (640, 780, 390, 500))):
        am = A[r0:r1 + 1, c0:c1 + 1].reshape(-1, 3).mean(0)
        La = backwards(am)
        R3[name] = {'box': [c0, c1, r0, r1], 'meanLevels': [round(float(x), 1) for x in am], 'overForeheadByChannel': [round(float(x), 3) for x in La / Laf],
                    'redOverGreenTimesTheForeheads': round(float((La[0] / La[1]) / (Laf[0] / Laf[1])), 3),
                    'countsDeepRedByItsOwnForehead': bool(am[0] - am[1] >= 60 and am[1] < 0.6 * af[1])}

    # R4: the cheek lit as the forehead is lit, dimmed by k
    light = Lf / prod['forehead']
    R4 = {'lightAtTheForeheadByChannel': [round(float(x), 4) for x in light], 'patchLevels': [round(float(x), 1) for x in pmean], 'deepRedRule': 'R - G >= 60 and G < %.1f' % BOUND}
    ks = np.arange(0.05, 2.0001, 0.005)
    classes = {}
    for k in ('cheekHisLeft', 'cheekHisRight'):
        rows = {}
        for kk in (1.0, 0.5, 0.25, 0.125):
            c = forwards(prod[k] * light * kk)
            rows['k=%g' % kk] = {'levels': [round(float(x), 1) for x in c], 'deepRed': bool(c[0] - c[1] >= 60 and c[1] < BOUND)}
        d = np.array([np.abs(forwards(prod[k] * light * kk) - pmean).max() for kk in ks])
        kb = float(ks[d.argmin()])
        cb = forwards(prod[k] * light * kb)
        off_by = cb - pmean
        deep1 = rows['k=1']['deepRed']
        deepb = bool(cb[0] - cb[1] >= 60 and cb[1] < BOUND)
        if deep1:
            cls = 'TEXTURE'
        elif deepb and np.abs(off_by).max() <= 15:
            cls = 'SHADE AND CURVE'
        elif deepb:
            cls = "SHADE'S OWN COLOUR (%s)" % ', '.join(n_ for n_, o in zip('RGB', off_by) if abs(o) > 15)
        else:
            cls = 'NOT NAMED'
        classes[k] = cls
        rows['best'] = {'k': round(kb, 3), 'levels': [round(float(x), 1) for x in cb], 'lessThePatch': [round(float(x), 1) for x in off_by], 'deepRed': deepb}
        # the least k (from 1 downwards) at which it first counts deep red, and the greatest k at which it still does
        dr = np.array([(lambda c: c[0] - c[1] >= 60 and c[1] < BOUND)(forwards(prod[k] * light * kk)) for kk in ks])
        rows['deepRedAtK'] = {'from': round(float(ks[dr].min()), 3), 'to': round(float(ks[dr].max()), 3)} if dr.any() else None
        rows['class'] = cls
        R4[k] = rows
    R4['class'] = classes['cheekHisLeft'] if classes['cheekHisLeft'] == classes['cheekHisRight'] else 'NOT NAMED (the two cheeks disagree)'

    # R5: the page's low-light term's gate on the cheek, his head turned to the table's middle from (0.79, 1.25, 0)
    to_felt_world = np.array([0.0, 0.72, 0.0]) - np.array([0.79, 1.25, 0.0])
    to_felt_world /= np.linalg.norm(to_felt_world)
    # head's frame: z forward = world (-1, 0, 0); y up; x his left = world (0, 0, 1)
    to_felt_head = np.array([to_felt_world[2], to_felt_world[1], -to_felt_world[0]])
    R5 = {'directionToTheFeltInTheHeadsFrame': [round(float(x), 3) for x in to_felt_head], 'approximation': 'his head turned to the table\'s middle; no pose held'}
    for k in ('cheekHisLeft', 'cheekHisRight', 'forehead'):
        g = smoothstep(0.20, 0.64, Nn[boxes[k]] @ to_felt_head)
        R5[k] = {'meanGate': round(float(g.mean()), 3), 'pointsOpenOver0': int((g > 0).sum()), 'points': int(boxes[k].sum())}

    out = {'what': 'B7274 (1), item 279: the cheek\'s patch read by file; no start, no make',
           'files': {'filmHead': {'file': glb, 'sha256_8': sha8(glb), 'bytes': len(b)}, 'still': {'file': still, 'sha256_8': sha8(still)}, 'approvedCopy': {'file': f3, 'sha256_8': sha8(f3)}},
           'R1_theHeadsPicture_MEASURED': R1, 'R2_theStill_meansMEASURED_takingBackMODEL': R2, 'R3_theApprovedCopy_meansMEASURED_takingBackMODEL': R3,
           'R4_theCheekLitAsTheForehead_MODEL': R4, 'R5_theLowLightTermsGate_MODEL': R5, 'seconds': round(time.time() - t0, 2)}
    json.dump(out, open(outp, 'w'), indent=1)
    print(json.dumps(out, indent=1))


if __name__ == '__main__':
    main()
