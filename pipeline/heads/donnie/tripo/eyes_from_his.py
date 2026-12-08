"""eyes_from_his.py: his painted iris and white read onto the two eyeballs of a tier's file. Nothing else in the file changes: the balls' points, normals and
point colours are written back in place (same counts; the file is as long as before but for the padding of its JSON), and with --coat the eye material's
clear coat number.
The ball turns with the look, so what is read is what stays true when it turns: for each ring of the ball about its own forward axis, the middle (median)
colour of HIS PICTURE (read through his own UVs at places spread over each triangle of his painted eye) at that distance from the middle of his painted
dark disc, left and right of it (above and below it his lids cover it). His iris's edge is found along rays from the disc where his picture crosses
half-way between his iris and his white, and a circle is laid through the crossings. The ball's rings under --free-under-deg are slid along the ball to
where straight runs of colour from ring to ring lie nearest his picture's own run; the ball's axis is turned to pass through the middle of his disc.
A painted point of light is not read: the median of a ring leaves it out.
    python3 eyes_from_his.py --src DIR(the arrays of source_arrays.py) --his-file his.glb --glb in.glb --out out.glb [--coat 0] --report r.json
"""
import argparse, json, os, sys, hashlib
import numpy as np
from scipy.optimize import least_squares
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser()
for k in ('src', 'glb', 'out', 'report'): ap.add_argument('--' + k, required=True)
ap.add_argument('--coat', type=float, default=None); ap.add_argument('--sector-deg', type=float, default=35.0)
ap.add_argument('--free-under-deg', type=float, default=36.0); ap.add_argument('--his-file', required=True); ap.add_argument('--per-triangle', type=int, default=4)
a = ap.parse_args()
from PIL import Image
import io, struct
with open(a.his_file, 'rb') as _f:                                                        # his base colour picture, straight out of his file
    _h = _f.read(20); _j = json.loads(_f.read(struct.unpack('<I', _h[12:16])[0])); _f.read(8); _b = _f.tell()
    _v = _j['bufferViews'][_j['images'][_j['textures'][_j['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']]; _f.seek(_b + _v.get('byteOffset', 0)); PIC = np.asarray(Image.open(io.BytesIO(_f.read(_v['byteLength']))).convert('RGB'))
UV = np.load(a.src + '/src_UV.npy').astype(float)
_g = a.per_triangle; BW = np.array([[(i + 1 / 3) / _g, (j + 1 / 3) / _g, 1 - (i + j + 2 / 3) / _g] for i in range(_g) for j in range(_g - i)] + [[(i + 2 / 3) / _g, (j + 2 / 3) / _g, 1 - (i + j + 4 / 3) / _g] for i in range(_g - 1) for j in range(_g - 1 - i)])
P = np.load(a.src + '/src_P.npy').astype(float); col = np.load(a.src + '/src_col.npy').astype(float); T = np.load(a.src + '/src_T.npy'); kt = np.load(a.src + '/src_kt.npy')
lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.maximum(l, 0) ** (1 / 2.4) - 0.055)
LUM = np.array([0.2126, 0.7152, 0.0722])
J, B = glbio.load(a.glb); rep = dict(tool='eyes_from_his.py', file=os.path.basename(a.glb), hisFile=os.path.basename(a.his_file), hisFileSha256=hashlib.sha256(open(a.his_file, 'rb').read()).hexdigest(), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), eyes={})
for nm, sgn in (('eyeball_L', 1.0), ('eyeball_R', -1.0)):
    node = [n for n in J['nodes'] if n.get('name') == nm][0]; c = np.array(node['translation']) * 1000.0; pr = J['meshes'][node['mesh']]['primitives'][0]
    # his picture read through his own UVs at places spread over each triangle of his painted eye (the texels themselves, not his points' colours)
    Te = T[kt == 5]; Te = Te[P[Te[:, 0], 0] * sgn > 0]; ep = (P[Te][:, None, :, :] * BW[None, :, :, None]).sum(2).reshape(-1, 3); uv = (UV[Te][:, None, :, :] * BW[None, :, :, None]).sum(2).reshape(-1, 2)
    ec = PIC[np.clip((uv[:, 1] * PIC.shape[0]).astype(int), 0, PIC.shape[0] - 1), np.clip((uv[:, 0] * PIC.shape[1]).astype(int), 0, PIC.shape[1] - 1)].astype(float); lum = ec @ LUM
    dk = ep[ec.sum(1) < 200].mean(0); d = ep[:, :2] - dk[:2]; rho = np.linalg.norm(d, axis=1); ang = np.degrees(np.arctan2(d[:, 1], d[:, 0])); side = np.abs(np.degrees(np.arctan2(d[:, 1], np.abs(d[:, 0])))) < a.sector_deg
    iris_l = float(np.median(lum[rho < 5])); white_l = float(np.median(lum[side & (rho > 10.5) & (rho < 12.5)])); mid = 0.5 * (iris_l + white_l); span = white_l - iris_l
    # his iris's edge: along rays from the dark disc's middle, every 4 degrees, the distance at which his picture's middle luma crosses half-way between
    # his iris and his white; a ray counts only where his white lies beyond the crossing (above and below it his lids cut the disc). A circle through
    # the crossings (least squares) gives the disc's middle and its radius
    Bp = []
    for a0_ in np.arange(-180, 180, 4.0):
        k = np.abs((ang - a0_ + 180) % 360 - 180) < 4.0
        if k.sum() < 50: continue
        bins = np.arange(5.0, 13.0, 0.1); which = np.digitize(rho[k], bins); med = np.array([np.median(lum[k][which == i]) if (which == i).sum() >= 3 else np.nan for i in range(1, len(bins))])
        over = np.nonzero(med > mid)[0]
        if len(over) == 0 or over[0] == 0 or np.isnan(med[over[0] - 1]): continue
        i = over[0]; beyond = med[i + 4:i + 12]
        if np.isnan(beyond).all() or np.nanmedian(beyond) < mid + 0.3 * span: continue
        r_ = bins[i] + 0.1 * (mid - med[i - 1]) / max(med[i] - med[i - 1], 1e-6); Bp.append(dk[:2] + r_ * np.array([np.cos(np.radians(a0_)), np.sin(np.radians(a0_))]))
    Bp = np.array(Bp); fitc = least_squares(lambda p: np.hypot(Bp[:, 0] - p[0], Bp[:, 1] - p[1]) - p[2], [dk[0], dk[1], 9.0], loss='soft_l1', f_scale=0.3)
    ic = fitc.x[:2]; edge = float(fitc.x[2]); off_edge = np.abs(fitc.fun)
    d = ep[:, :2] - ic; rho = np.linalg.norm(d, axis=1); side = np.abs(np.degrees(np.arctan2(d[:, 1], np.abs(d[:, 0])))) < a.sector_deg
    def his_at(r_):
        """the middle colour (linear) of his picture at distance r_ from his disc's middle, left and right of it (where his lids do not cut it)"""
        for w in (0.12, 0.25, 0.5, 1.0, 2.0, 4.0):
            q = side & (np.abs(rho - r_) < w)
            if q.sum() >= 40: return np.median(lin(ec[q] / 255.0), axis=0), int(q.sum())
        return np.median(lin(ec[side] / 255.0), axis=0), int(side.sum())
    far = float(rho[side].max()) - 0.5
    Pb = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000.0; Nb = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); Cb = glbio.acc(J, B, pr['attributes']['COLOR_0']).astype(float) / 65535.0
    rr = np.linalg.norm(Pb, axis=1); th = np.arctan2(np.linalg.norm(Pb[:, :2], axis=1), Pb[:, 2]); ph = np.arctan2(Pb[:, 1], Pb[:, 0])
    rings = np.unique(np.round(np.degrees(th), 2)); ring_of = np.array([int(np.argmin(np.abs(rings - v))) for v in np.degrees(th)])
    ring_l = np.array([float((Cb[ring_of == i, :3] @ LUM).mean()) for i in range(len(rings))]); ring_r = np.array([float(rr[ring_of == i].mean()) for i in range(len(rings))])
    front = rings < 60; cut = 0.5 * (ring_l[front].min() + ring_l[front].max()); i_w = int(np.argmax(ring_l > cut)); i_d = i_w - 1      # the ball's own last dark and first white ring
    free = np.radians(a.free_under_deg); new = np.radians(rings).copy()
    # the rings under --free-under-deg are slid along the ball to where a straight run of colour from ring to ring lies nearest his picture's own run from
    # the disc's middle outward (his edge is about a mm soft, with a darker rim inside it): the best places on a 0.1 mm grid, found by trying them all
    # (dynamic programme), the error being the squared difference in sRGB luma at every 0.05 mm
    stay = [i for i in range(len(rings)) if np.radians(rings[i]) >= free - 1e-9][0]; r_end = float(ring_r[stay] * np.sin(free)); fine = np.arange(0, r_end + 1e-9, 0.05)
    prof = np.array([his_at(min(r_, far))[0] for r_ in fine]); pl = srgb(prof) @ LUM * 255.0; cand = np.arange(0, len(fine), 2); cand[-1] = len(fine) - 1; nc = len(cand)
    cost = np.full((nc, nc), np.inf)
    for i_ in range(nc):
        for j_ in range(i_ + 1, nc):
            a_, b_ = cand[i_], cand[j_]; t_ = (np.arange(a_, b_ + 1) - a_) / (b_ - a_); seg = prof[a_][None] * (1 - t_[:, None]) + prof[b_][None] * t_[:, None]
            cost[i_, j_] = float(((srgb(seg) @ LUM * 255.0 - pl[a_:b_ + 1]) ** 2).sum())
    best = np.full((stay + 1, nc), np.inf); back = np.zeros((stay + 1, nc), int); best[0, 0] = 0.0
    for k_ in range(1, stay + 1):
        tot = best[k_ - 1][:, None] + cost; back[k_] = np.argmin(tot, axis=0); best[k_] = tot[back[k_], np.arange(nc)]
    knots = [nc - 1]
    for k_ in range(stay, 0, -1): knots.append(int(back[k_, knots[-1]]))
    knots = knots[::-1]; fit_rms = float(np.sqrt(best[stay, nc - 1] / len(fine)))
    for i in range(1, stay): new[i] = np.arcsin(np.clip(fine[cand[knots[i]]] / ring_r[i], 0, 1))
    rows = []
    for i in range(len(rings)):
        k = ring_of == i; t0 = th[k]; t1 = np.full(k.sum(), new[i]); r_ = rr[k]
        Pb[k] = np.stack([r_ * np.sin(t1) * np.cos(ph[k]), r_ * np.sin(t1) * np.sin(ph[k]), r_ * np.cos(t1)], 1)
        # the normal turns in its meridian plane by as much as its ring slid
        n = Nb[k]; e_r = np.stack([np.cos(ph[k]), np.sin(ph[k]), np.zeros(k.sum())], 1); n_r = (n * e_r).sum(1); n_z = n[:, 2]; n_t = n - n_r[:, None] * e_r - n_z[:, None] * np.array([0, 0, 1.0])
        dt = t1 - t0; Nb[k] = (n_r * np.cos(dt) + n_z * np.sin(dt))[:, None] * e_r + (n_z * np.cos(dt) - n_r * np.sin(dt))[:, None] * np.array([0, 0, 1.0]) + n_t
        rho_new = float(ring_r[i] * np.sin(new[i])) if new[i] < np.pi / 2 else None
        cl, n_ = his_at(min(rho_new, far) if (rho_new is not None and new[i] < np.radians(75)) else far); Cb[k, :3] = cl   # the ball's back, never seen through his lids: his white as it is at his eye's corners
        rows.append(dict(ringDegWas=float(rings[i]), ringDegIs=round(float(np.degrees(new[i])), 2), mmFromTheAxisFromTheFront=None if rho_new is None else round(rho_new, 2),
                         colourSrgb255=[int(round(float(v) * 255)) for v in srgb(cl)], hisTexelsRead=n_))
    Nb /= np.maximum(np.linalg.norm(Nb, axis=1, keepdims=True), 1e-9)
    # the ball's own forward axis is turned (the least turn) to pass through the middle of his disc as seen from the front; the node keeps looking down +z
    R_ = float(ring_r[len(rings) // 2 + 2] if False else np.median(rr)); o_ = ic - c[:2]; ax = np.array([o_[0], o_[1], np.sqrt(R_ * R_ - o_ @ o_)]) / R_
    v_ = np.cross([0, 0, 1.0], ax); s_ = np.linalg.norm(v_); c_ = ax[2]; K = np.array([[0, -v_[2], v_[1]], [v_[2], 0, -v_[0]], [-v_[1], v_[0], 0]])
    Rm = np.eye(3) + K + K @ K * ((1 - c_) / max(s_ * s_, 1e-18)); Pb = Pb @ Rm.T; Nb = Nb @ Rm.T
    glbio.put(J, B, pr['attributes']['POSITION'], Pb / 1000.0); glbio.put(J, B, pr['attributes']['NORMAL'], Nb)
    Cq = np.round(np.clip(Cb, 0, 1) * 65535.0); glbio.put(J, B, pr['attributes']['COLOR_0'], Cq)
    rep['eyes'][nm] = dict(ballsMiddleMm=[round(float(v), 2) for v in c], hisDarkDiscsMiddleMm=[round(float(v), 2) for v in dk[:2]], hisEyeTriangles=int(len(Te)), placesReadOnHisPicture=int(len(ep)),
                           hisIrisLuma255=round(iris_l, 1), hisWhiteLuma255=round(white_l, 1), hisDiscsMiddleByItsEdgeMm=[round(float(v), 2) for v in ic], hisIrisEdgeMmFromThatMiddle=round(edge, 2), hisIrisWidthMm=round(2 * edge, 2),
                           raysWithAnEdge=int(len(Bp)), edgePlacesOffTheCircleMm=dict(middle=round(float(np.median(off_edge)), 3), nineInTen=round(float(np.percentile(off_edge, 90)), 3)),
                           ballsAxisTurnedDeg=dict(toHisLeft=round(float(np.degrees(np.arcsin(ax[0]))), 2), up=round(float(np.degrees(np.arcsin(ax[1]))), 2)), ballsIrisEdgeWasMmFromItsAxis=round(float(0.5 * (ring_r[i_d] * np.sin(np.radians(rings[i_d])) + ring_r[i_w] * np.sin(np.radians(rings[i_w])))), 2),
                           ringsRunOffHisPicturesRunLuma255Rms=round(fit_rms, 2), rings=rows)
mat = [m_ for m_ in J['materials'] if m_['name'] == 'donnie_clay_eye'][0]; cc = mat.get('extensions', {}).get('KHR_materials_clearcoat')
rep['eyeMaterial'] = dict(roughness=mat['pbrMetallicRoughness'].get('roughnessFactor'), clearCoatWas=None if cc is None else cc.get('clearcoatFactor'))
if a.coat is not None and cc is not None: cc['clearcoatFactor'] = a.coat
rep['eyeMaterial']['clearCoatIs'] = None if cc is None else cc.get('clearcoatFactor')
glbio.save(a.out, J, B); rep['bytes'] = os.path.getsize(a.out); rep['bytesBefore'] = os.path.getsize(a.glb); rep['sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
json.dump(rep, open(a.report, 'w'), indent=1); print(json.dumps({k: {kk: vv for kk, vv in v.items() if kk != 'rings'} for k, v in rep['eyes'].items()})); print(rep['eyeMaterial'], rep['bytesBefore'], rep['bytes'])
