"""scratch: the far frame's mouth drawn from the file by a small depth grid (class by part and the rest facing), to read the band between lip and teeth without the page."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, '/tmp/vh/cl/at'); sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo')
import lip_teeth_row as LT, at_still as A
def draw(g, pt, px, box, ss=3):
    x0, y0, x1, y1 = box; Wd = (x1 - x0) * ss; Ht = (y1 - y0) * ss; Z = np.full((Ht, Wd), 1e9); C = np.full((Ht, Wd), -1); TI = np.full((Ht, Wd), -1)
    part = g["part"]; tri = g["tri"]; sx = (px[:, 0] - x0) * ss; sy = (px[:, 1] - y0) * ss; z = px[:, 2]
    cls = np.where(part == 0, np.where(pt["sb"], 8, 0), part)            # 0 skin before the line, 8 skin behind the lips, 1 upper teeth, 2 lower, 3 tongue, 4 gums, 5 lining, 6 hair, 7 brow
    a, b, c = tri[:, 0], tri[:, 1], tri[:, 2]; mnx = np.minimum(np.minimum(sx[a], sx[b]), sx[c]); mxx = np.maximum(np.maximum(sx[a], sx[b]), sx[c]); mny = np.minimum(np.minimum(sy[a], sy[b]), sy[c]); mxy = np.maximum(np.maximum(sy[a], sy[b]), sy[c])
    for t in np.nonzero((mxx >= 0) & (mnx < Wd) & (mxy >= 0) & (mny < Ht))[0]:
        i, j, k = tri[t]; X0, X1 = max(int(np.floor(mnx[t])), 0), min(int(np.ceil(mxx[t])) + 1, Wd); Y0, Y1 = max(int(np.floor(mny[t])), 0), min(int(np.ceil(mxy[t])) + 1, Ht)
        if X1 <= X0 or Y1 <= Y0: continue
        gx, gy = np.meshgrid(np.arange(X0, X1) + 0.5, np.arange(Y0, Y1) + 0.5); d = (sy[j] - sy[k]) * (sx[i] - sx[k]) + (sx[k] - sx[j]) * (sy[i] - sy[k])
        if abs(d) < 1e-12: continue
        w0 = ((sy[j] - sy[k]) * (gx - sx[k]) + (sx[k] - sx[j]) * (gy - sy[k])) / d; w1 = ((sy[k] - sy[i]) * (gx - sx[k]) + (sx[i] - sx[k]) * (gy - sy[k])) / d; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = w0 * z[i] + w1 * z[j] + w2 * z[k]; sub = Z[Y0:Y1, X0:X1]; m = ins & (zz < sub)
        if not m.any(): continue
        sub[m] = zz[m]; cc = cls[i] if cls[i] == cls[j] == cls[k] else (0 if 0 in (cls[i], cls[j], cls[k]) and 8 in (cls[i], cls[j], cls[k]) else cls[i]); C[Y0:Y1, X0:X1][m] = cc; TI[Y0:Y1, X0:X1][m] = t
    return C, TI, Z
def facings(g, pt):
    P = g["P"]; t = g["tri"]; grp = pt["grp"]; f = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, grp[t[:, k]], f)
    N = N[grp]; return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
def band2(C, TI, Z, g, pt, px, box, ss, lit, paint=None):
    """the run over the upper teeth in each fine column up to the first px of skin before the line whose facing (rest, flat over the triangle's three points, the head's own y) is over `lit`"""
    N = g["N"]; tri = g["tri"]; ny = N[tri][:, :, 1].mean(1); cols = np.nonzero((C == 1).any(0))[0]; tall = []; blue = dark = 0
    for x in cols:
        t = np.nonzero(C[:, x] == 1)[0].min(); y = t - 1; r = 0
        while y >= 0 and t - y <= 40 * ss and not (C[y, x] == 0 and ny[TI[y, x]] > lit):
            if C[y, x] == 0: dark += 1
            elif C[y, x] == 8: blue += 1
            r += 1; y -= 1
        if r: tall.append(r / ss)
    return {"columns": round(len(cols) / ss, 1), "hold": round(len(tall) / ss, 1), "tallMeanPx": round(float(np.mean(tall)), 2) if tall else 0.0, "skinBehindTheLipsPx": round(blue / ss / ss), "skinBeforeTheLineFacingDownPx": round(dark / ss / ss)}
def band(C, ss):
    """per column (of the fine grid): px from the upper teeth's top up to the first px of skin before the line; returns counts by class in fine px / ss^2"""
    cols = np.nonzero((C == 1).any(0))[0]; n8 = n0 = 0; hold = 0; tall = []
    for x in cols:
        ys = np.nonzero(C[:, x] == 1)[0]; t = ys.min(); y = t - 1; r = 0
        while y >= 0 and C[y, x] != 0: r += 1; y -= 1
        if r: hold += 1; tall.append(r / ss)
    return len(cols) / ss, hold / ss, float(np.mean(tall)) if tall else 0.0
if __name__ == "__main__":
    pair, tier, wj = sys.argv[1:4]; w = json.load(open(wj)); g = LT.load("%s/vince-head.%s.glb" % (pair, tier)); pt = A.parts(g)
    g["N"] = facings(g, pt)
    cam = ",".join(str(v) for v in w["eye"] + w["aim"] + [13.3]); px = A.proj(A.lay(g, w["shapes"]), w["world"], cam)
    ut = px[g["part"] == 1]; print(tier, 'upper teeth px box', ut[:, 0].min().round(1), ut[:, 1].min().round(1), ut[:, 0].max().round(1), ut[:, 1].max().round(1))
    box = (540, 380, 760, 540); C, TI, Z = draw(g, pt, px, box); print('columns with the upper row %.1f, that hold a run of anything but skin before the line over the teeth %.1f, tall %.2f px' % band(C, 3))
    for lit in (-0.6, -0.4, -0.2, 0.0, 0.2): print('  lit over', lit, band2(C, TI, Z, g, pt, px, box, 3, lit))
    from PIL import Image
    pal = {-1: (40, 40, 40), 0: (200, 190, 190), 8: (0, 0, 255), 1: (255, 0, 0), 2: (0, 255, 0), 3: (255, 255, 0), 4: (255, 0, 255), 5: (255, 255, 255), 6: (0, 0, 0), 7: (0, 0, 0)}
    im = np.zeros(C.shape + (3,), np.uint8)
    for k, v in pal.items(): im[C == k] = v
    Image.fromarray(im).save('/tmp/vh/raster.%s.png' % tier)
    P = Image.open('/dev/shm/vh/work/a623004f/far_s/paint/vince_%s_cam13.3.png' % tier).convert('RGB').crop(box).resize((C.shape[1], C.shape[0]), Image.NEAREST)
    S = Image.new('RGB', (C.shape[1] * 2 + 8, C.shape[0])); S.paste(Image.fromarray(im), (0, 0)); S.paste(P, (C.shape[1] + 8, 0)); S.save('/tmp/vh/raster.%s.cmp.png' % tier)
