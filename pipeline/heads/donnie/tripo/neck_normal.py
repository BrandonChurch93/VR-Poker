#!/usr/bin/env python3
"""neck_normal.py: B1395 (6)(i)(ii)(iii): the neck's own skin under the line where Brandon's file's paint ends takes the file's
shaded normal on downward and lets it go over --reach mm, instead of going flat at the line (numpy, scipy, PIL). Only texels of
the head's NORMAL picture change; no point, no triangle, no colour.

  python3 neck_normal.py --glb IN.glb --out OUT.glb --own N [--reach 20] [--src 2,6] [--edge 1.6] [--smooth 4] [--lean 60] [--report r.json]

WHY (measured on the head of 900b8e93): bake_normal.py gives a skin texel with none of his file's surface in reach a FLAT
normal (the tier's own smooth one). Above the line the texels hold his file's shaded normal, which under the jaw faces down;
under the line they are flat and face outward. The points' own normals are smooth across the line (no row differs from its
twin), so the hard edge the seat sees there, its dark side and its teeth, is this step in the normal picture, not the form
and not the colour picture.
  the line      neck_read.py's, read on the head's colour picture (PAINT is not the fill 199,128,122; FILL is).
  the source    PAINT texels --src A,B mm above the line. Each one's normal is taken as the page shades it: the triangle's
                frame (bake_normal.py's frame(), three's own for a file with no tangents), the texel, the material's scale.
                With --smooth S each source takes the mean of the (up to 400) sources round it, weighed by exp(-dist^2 /
                (2 S^2)): without it his file's grain along the line is drawn out downward in streaks.
  the carry     a FILL texel d mm under the line, d < --reach, takes  unit(w * C + (1 - w) * N)  where C is the mean of the 16
                nearest source normals at rest, weighed by exp(-(dist - nearest)^2 / (2 * 3 mm^2)) and by how far the source's
                own tier normal agrees with the texel's (cos^4; a source leaning over --lean degrees is left out), N is the tier's own smooth
                normal at the texel, and w = 1 - smoothstep(d / reach). That normal is written back through the texel's
                own triangle's frame. A texel whose frame is degenerate, or whose answer would lean over 84 degrees, stays flat.
  --edge E      the PAINT texels within E mm of the line take the carry whole (w = 1). Measured on the head of 900b8e93: the last
                texel row of his paint holds a normal half-way to flat (about 131,196,235 where the rows above hold 131,240,187):
                the bake's own mix at its border, not his file's normal; left as it is it shows as light dashes on the line.
  the border    texels no triangle of the draw covers, within 2 texels of a changed one, take the nearest changed texel.
The picture is written back in its own format (a JPEG with the file's own quantisation tables and sampling); the report says
how many texels outside the change differ after the second encoding and by how much.
"""
import sys, os, io, json, hashlib, argparse
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbedit, neck_read as nr
from PIL import Image

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-20)
def sstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)

def frame(e1, e2, d1, d2, N):
    """bake_normal.py's frame(): three's getTangentFrame with the screen's two steps replaced by the triangle's two edges"""
    q1p = np.cross(e2, N); q0p = np.cross(N, e1); T = q1p * d1[:, :1] + q0p * d2[:, :1]; Bt = q1p * d1[:, 1:] + q0p * d2[:, 1:]
    det = np.maximum((T * T).sum(1), (Bt * Bt).sum(1)); s = np.where(det > 0, 1.0 / np.sqrt(np.where(det > 0, det, 1.0)), 0.0)
    return T * s[:, None], Bt * s[:, None]

def texel_tris(UV, T, rows, W):
    """per texel middle: the triangle (its row in the draw) that covers it and the place in it; -1 where none does"""
    tid = np.full((W, W), -1, np.int64); bc = np.zeros((W, W, 3))
    for r in rows:
        t = T[r]; uv = UV[t] * W; x0 = max(int(np.floor(uv[:, 0].min())) - 1, 0); x1 = min(int(np.ceil(uv[:, 0].max())) + 1, W - 1)
        y0 = max(int(np.floor(uv[:, 1].min())) - 1, 0); y1 = min(int(np.ceil(uv[:, 1].max())) + 1, W - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); a, b, c = uv
        den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        u = ((b[1] - c[1]) * (gx - c[0]) + (c[0] - b[0]) * (gy - c[1])) / den; v = ((c[1] - a[1]) * (gx - c[0]) + (a[0] - c[0]) * (gy - c[1])) / den; w = 1 - u - v
        e = 1.0 / max(1e-9, min(np.linalg.norm(a - b), np.linalg.norm(b - c), np.linalg.norm(c - a)))
        strict = (u >= 0) & (v >= 0) & (w >= 0); near = (u >= -e) & (v >= -e) & (w >= -e)
        st = tid[y0:y1 + 1, x0:x1 + 1]; sb = bc[y0:y1 + 1, x0:x1 + 1]; take = strict | (near & (st < 0)); st[take] = r; sb[take] = np.stack([u, v, w], -1)[take]
    return tid, bc

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--own', type=int, required=True)
    ap.add_argument('--reach', type=float, default=20.0); ap.add_argument('--src', default='2,6'); ap.add_argument('--edge', type=float, default=1.6); ap.add_argument('--lean', type=float, default=60.0); ap.add_argument('--smooth', type=float, default=4.0); ap.add_argument('--down', type=float, default=None); ap.add_argument('--report'); o = ap.parse_args(); s0, s1 = [float(v) for v in o.src.split(',')]
    J, B = glbedit.load(o.glb); sha0 = hashlib.sha256(open(o.glb, 'rb').read()).hexdigest(); m = glbedit.read(J, B, 'head')
    P = m['P'].astype(np.float64) * 1000.0; N = unit(m['N'].astype(np.float64)); UV = m['UV'].astype(np.float64); T = m['T']
    mat = next(x for x in J['materials'] if x['name'] == 'donnie_clay_face'); nt = mat['normalTexture']; scale = float(nt.get('scale', 1.0)); ii = J['textures'][nt['index']]['source']
    bv = J['bufferViews'][J['images'][ii]['bufferView']]; o0 = bv.get('byteOffset', 0); im = Image.open(io.BytesIO(B[o0:o0 + bv['byteLength']])); fmt = im.format
    pic = np.array(im.convert('RGB')).astype(np.float64) / 255.0; W = pic.shape[0]
    L = nr.the_line(o.glb, o.own); assert L['W'] == W, 'the colour picture and the normal picture differ in size'
    sd = L['sd']; pos = L['pos']; fill = L['fill']; paint = L['paint']
    nk = np.nonzero((P[T[:o.own]][:, :, 1] < -120.0).any(1))[0]; tid, bc = texel_tris(UV, T, nk, W)
    e1 = P[T[:, 1]] - P[T[:, 0]]; e2 = P[T[:, 2]] - P[T[:, 0]]; d1 = UV[T[:, 1]] - UV[T[:, 0]]; d2 = UV[T[:, 2]] - UV[T[:, 0]]
    def at(mask):
        ys, xs = np.nonzero(mask); t = tid[ys, xs]; b = bc[ys, xs]; No = unit((N[T[t]] * b[:, :, None]).sum(1)); Tr, Br = frame(e1[t], e2[t], d1[t], d2[t], No); return ys, xs, No, Tr, Br
    # the source: his file's shaded normals just above the line
    src = paint & (sd >= s0) & (sd <= s1) & (tid >= 0); ys, xs, No, Tr, Br = at(src); mm_ = pic[ys, xs] * 2 - 1
    S = unit(Tr * (mm_[:, :1] * scale) + Br * (mm_[:, 1:2] * scale * -1.0) + No * mm_[:, 2:3]); okf = (Tr * Tr).sum(1) > 1e-12; S[~okf] = No[~okf]
    lean_src = np.degrees(np.arccos(np.clip((S * No).sum(1), -1, 1))); keep = lean_src <= o.lean; ys, xs, S, No_s = ys[keep], xs[keep], S[keep], No[keep]; tree = cKDTree(pos[ys, xs])   # a source that leans more than --lean from the tier's own normal is not his skin's shading there (an edge of his mesh)
    if o.smooth > 0:                                              # the source evened along the line: each takes the mean of the sources round it (his file's grain is not drawn out downward in streaks)
        kk = min(len(S), 400); ds, js = tree.query(pos[ys, xs], k=kk); ws = np.exp(-ds ** 2 / (2 * o.smooth ** 2)); S = unit((S[js] * ws[..., None]).sum(1))
    # the carry
    ch = ((fill & (sd > -o.reach)) | (paint & (sd < o.edge))) & (tid >= 0); ys, xs, No, Tr, Br = at(ch); d = np.maximum(-sd[ys, xs], 0.0); n_edge = int((paint & (sd < o.edge) & (tid >= 0)).sum())
    dist, idx = tree.query(pos[ys, xs], k=16); agree = np.clip((No_s[idx] * No[:, None, :]).sum(2), 0, 1) ** 4            # a source on a surface that faces another way (the skin under his hair, an ear) counts little
    wk = np.exp(-(dist - dist[:, :1]) ** 2 / (2 * 3.0 ** 2)) * agree; has = wk.sum(1) > 1e-3; C = np.where(has[:, None], unit((S[idx] * wk[..., None]).sum(1)), No)
    w = (1 - sstep(d / o.reach)) * np.clip(wk.sum(1) / 4.0, 0, 1); want = unit(C * w[:, None] + No * (1 - w)[:, None])
    n_down = 0
    if o.down is not None:                                        # B1453 (3): the carry puts no black further down the fill. On the fill a carried normal faces down no more than --down degrees under level,
        f = -np.sin(np.radians(o.down)); lim = np.minimum(f, No[:, 1]); dn = (d > 0) & (want[:, 1] < lim - 1e-6); lo = np.zeros(len(ys)); hi = np.ones(len(ys))   # or than the tier's own normal there does, whichever is lower
        for _ in range(24):
            t = (lo + hi) / 2; y_ = unit(want * (1 - t)[:, None] + No * t[:, None])[:, 1]; ok_ = y_ >= lim; hi = np.where(ok_, t, hi); lo = np.where(ok_, lo, t)
        want = np.where(dn[:, None], unit(want * (1 - hi)[:, None] + No * hi[:, None]), want); n_down = int(dn.sum())
    M = np.stack([Tr, Br, No], axis=2); good = np.abs(np.linalg.det(M)) > 1e-6; abc = np.zeros((len(ys), 3)); abc[:, 2] = 1.0
    abc[good] = np.linalg.solve(M[good], want[good][:, :, None])[:, :, 0]; abc[:, 1] *= -1.0; over = abc[:, 2] < 0.1; abc[over] = (0.0, 0.0, 1.0); abc[:, :2] /= scale; abc = unit(abc)
    new = pic.copy(); new[ys, xs] = abc * 0.5 + 0.5
    back_ = np.round(new[ys, xs] * 255) / 255 * 2 - 1; got = unit(Tr * (back_[:, :1] * scale) + Br * (back_[:, 1:2] * scale * -1.0) + No * back_[:, 2:3])
    err = np.degrees(np.arccos(np.clip((got * want).sum(1), -1, 1))); lean = np.degrees(np.arccos(np.clip((want * No).sum(1), -1, 1)))
    # the border
    allt, _ = texel_tris(UV, T, np.arange(len(T)), W); changed = np.zeros((W, W), bool); changed[ys, xs] = True
    dd, (iy, ix) = ndi.distance_transform_edt(~changed, return_indices=True); border = (allt < 0) & (dd <= 2); new[border] = new[iy[border], ix[border]]
    out8 = np.clip(np.rint(new * 255), 0, 255).astype(np.uint8); buf = io.BytesIO()
    if fmt == 'PNG': Image.fromarray(out8).save(buf, 'PNG', optimize=True)
    else: Image.fromarray(out8).save(buf, 'JPEG', qtables=im.quantization, subsampling=0, optimize=True)
    back = np.array(Image.open(io.BytesIO(buf.getvalue())).convert('RGB')).astype(int); untouched = ~(changed | border); diff = np.abs(back - np.rint(pic * 255).astype(int)).max(2)
    blobs = glbedit._views(J, B); bvi = J['images'][ii]['bufferView']; was = len(blobs[bvi]); blobs[bvi] = buf.getvalue(); B2 = glbedit._pack(J, blobs); glbedit.save(o.out, J, B2)
    blk = np.zeros((W // 8 + 1, W // 8 + 1), bool); cy, cx = np.nonzero(changed | border); blk[cy // 8, cx // 8] = True; inblk = np.kron(blk, np.ones((8, 8), bool))[:W, :W]
    far = untouched & ~inblk
    q = lambda v: [round(float(x), 1) for x in np.quantile(v, [0.5, 0.9, 1.0])]
    rep = dict(tool='pipeline/heads/donnie/tripo/neck_normal.py', glb=os.path.basename(o.glb), sha256Before=sha0, sha256After=hashlib.sha256(open(o.out, 'rb').read()).hexdigest(), bytesAfter=os.path.getsize(o.out),
               picture=dict(image=int(ii), format=fmt, px=[W, W], bytesBefore=was, bytesAfter=len(buf.getvalue()), scale=scale), own=o.own, reachMm=o.reach, sourceMmAboveTheLine=[s0, s1], sourceEvenedOverMm=o.smooth,
               edgeMm=o.edge, leanDeg=o.lean, fillFacesDownNoMoreThanDeg=o.down, fillTexelsHeldByThat=n_down, texels=dict(source=int(src.sum()), sourceKept=int(keep.sum()), changed=int(len(ys)), ofThemPaintAtTheEdge=n_edge, leftFlatFrame=int((~good).sum()), leftFlatLeaning=int(over.sum()), border=int(border.sum())),
               sourceLeansFromTheTiersOwnNormalDeg_50_90_100=q(lean_src), changedLeanDeg_50_90_100=q(lean), writtenBackErrorDeg_50_90_100=q(err[~over & good]),
               texelsOutsideTheChangeThatDifferAfterEncoding=dict(count=int((diff[untouched] > 0).sum()), most=int(diff[untouched].max()), over2=int((diff[untouched] > 2).sum()),
                                                                  outsideThe8x8BlocksThatHoldAChangedTexel=dict(count=int((diff[far] > 0).sum()), most=int(diff[far].max()), over2=int((diff[far] > 2).sum()))))
    if o.report: json.dump(rep, open(o.report, 'w'), indent=1)
    print(json.dumps(rep))

if __name__ == '__main__':
    main()
