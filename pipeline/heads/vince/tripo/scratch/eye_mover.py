#!/usr/bin/env python3
"""eye_mover.py <head glb A> <head glb B>: print (lead's B4261 (2)). What differs between two head files in the eyes' white and in what stands over it: the eyeballs' nodes (place, turn),
their meshes' points, facings and uv, the eyes' picture (bytes, size, texels that differ, and the colour of the texels the open lids show), and the head's skin within 25 mm of each
ball's middle (rest places, stored normals, colours, uv, and the three pictures' texels under those points). Writes nothing."""
import sys, json, struct, io, hashlib, numpy as np
from PIL import Image
DT = {5126: '<f4', 5121: 'u1', 5123: '<u2', 5125: '<u4'}; W = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4, 'VEC2': 2}
def load(src):
    raw = open(src, 'rb').read(); jl = struct.unpack_from('<I', raw, 12)[0]; g = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    def acc(i):
        ac = g['accessors'][i]; n = ac['count']; w = W[ac['type']]; bv = g['bufferViews'][ac['bufferView']]
        return np.frombuffer(raw, DT[ac['componentType']], n * w, b0 + bv.get('byteOffset', 0) + ac.get('byteOffset', 0)).reshape(-1, w).astype(float)
    def img(i):
        bv = g['bufferViews'][g['images'][i]['bufferView']]; b = raw[b0 + bv.get('byteOffset', 0):][:bv['byteLength']]; return b, np.asarray(Image.open(io.BytesIO(b)).convert('RGB')).astype(float)
    out = {'g': g, 'nodes': {n.get('name'): n for n in g['nodes']}, 'img': {im['name']: img(i) for i, im in enumerate(g['images'])}}
    for nm in ('eyeball_L', 'eyeball_R', 'head'):
        pr = g['meshes'][out['nodes'][nm]['mesh']]['primitives'][0]; out[nm] = {k: acc(v) for k, v in pr['attributes'].items()}; out[nm]['tri'] = acc(pr['indices']).astype(int).reshape(-1, 3)
    return out
def rot(q):
    x, y, z, w = q; return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def tex(im, uv):
    h, w = im.shape[:2]; x = np.clip((uv[:, 0] % 1.0) * w, 0, w - 1).astype(int); y = np.clip((uv[:, 1] % 1.0) * h, 0, h - 1).astype(int); return im[y, x]
A, B = load(sys.argv[1]), load(sys.argv[2])
g = A['g']; par = {c: n.get('name') for n in g['nodes'] for c in n.get('children', [])}; print('nodes and their parents:', {n.get('name'): (par.get(i), n.get('translation')) for i, n in enumerate(g['nodes'])})
OFF = np.zeros(3)
print("A %s (%d B)\nB %s (%d B)" % (sys.argv[1], len(open(sys.argv[1], 'rb').read()), sys.argv[2], len(open(sys.argv[2], 'rb').read())))
for nm in [k for k in ('his_colour', 'his_normal', 'his_roughness', 'his_eyes') if k in A['img'] and k in B['img']]:
    (ba, ia), (bb, ib) = A['img'][nm], B['img'][nm]; same = ba == bb
    s = "the same bytes" if same else ("%d B -> %d B; size %s -> %s" % (len(ba), len(bb), ia.shape[:2], ib.shape[:2]))
    if not same and ia.shape == ib.shape:
        d = np.abs(ia - ib).max(2); s += "; texels that differ by over 8 levels in a channel: %d of %d (%.2f%%), greatest %d; mean colour (%.1f, %.1f, %.1f) -> (%.1f, %.1f, %.1f)" % ((d > 8).sum(), d.size, 100 * (d > 8).mean(), d.max(), *ia.reshape(-1, 3).mean(0), *ib.reshape(-1, 3).mean(0))
    print("picture %s: %s" % (nm, s))
for nm, who in (('eyeball_R', "his right eye, the viewer's left"), ('eyeball_L', "his left eye, the viewer's right")):
    na, nb = A['nodes'][nm], B['nodes'][nm]; Ra, Rb = rot(na['rotation']), rot(nb['rotation']); fa, fb = Ra[:, 2], Rb[:, 2]
    yaw = lambda f: np.degrees(np.arctan2(f[0], f[2])); pit = lambda f: np.degrees(np.arcsin(f[1])); roll = lambda R: np.degrees(np.arctan2(R[0, 1], R[1, 1]))
    print("%s (%s): place the same: %s; the ball's own forward: yaw %.2f -> %.2f degrees (plus is to his left), pitch %.2f -> %.2f (plus is up), the turn about its forward %.2f -> %.2f; the two forwards %.2f degrees apart" % (nm, who, na['translation'] == nb['translation'], yaw(fa), yaw(fb), pit(fa), pit(fb), roll(Ra), roll(Rb), np.degrees(np.arccos(np.clip(fa @ fb, -1, 1)))))
    ea, eb = A[nm], B[nm]
    for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'tri'):
        if ea[k].shape != eb[k].shape: print("   mesh %s: %s -> %s rows" % (k, ea[k].shape, eb[k].shape))
        elif np.array_equal(ea[k], eb[k]): print("   mesh %s: the same (%d rows)" % (k, len(ea[k])))
        else:
            d = np.linalg.norm(ea[k] - eb[k], axis=1); print("   mesh %s: %d of %d rows differ; greatest %.4f%s" % (k, (d > 0).sum(), len(d), d.max() * (1000 if k == 'POSITION' else 1), " mm" if k == 'POSITION' else ""))
    # the texels the open lids can show: the ball's points whose direction from its middle, turned by the node, lies within 30 degrees to the sides and 11 up or down of the head's forward
    for tag, e, R, P in (("A", ea, Ra, A), ("B", eb, Rb, B)):
        v = e['POSITION'] @ R.T; r = np.linalg.norm(v, axis=1); u = v / r[:, None]; m = (np.abs(np.degrees(np.arctan2(u[:, 0], u[:, 2]))) < 30) & (np.abs(np.degrees(np.arcsin(u[:, 1]))) < 11) & (u[:, 2] > 0)
        c = tex(P['img']['his_eyes'][1], e['TEXCOORD_0'][m]); wh = c[:, 1] > 150; lin = lambda s: np.where(s <= 10.31, s / 3294.6, ((s / 255 + 0.055) / 1.055) ** 2.4)
        print("   %s: ball radius %.2f mm (median); %d of its %d points stand in the lids' opening by direction; of them the picture's G is over 150 (the test's mark of the white) at %d; those points' mean colour in the picture (%.1f, %.1f, %.1f); G over R %.3f, B over R %.3f (linear)" % (tag, np.median(r) * 1000, m.sum(), len(m), wh.sum(), *(c[wh].mean(0) if wh.any() else (0, 0, 0)), *((lin(c[wh]).mean(0)[1:] / lin(c[wh]).mean(0)[0]) if wh.any() else (0, 0))))
    va, vb = ea['POSITION'] @ Ra.T, eb['POSITION'] @ Rb.T; ua = va / np.linalg.norm(va, axis=1)[:, None]; m = (np.abs(np.degrees(np.arctan2(ua[:, 0], ua[:, 2]))) < 30) & (np.abs(np.degrees(np.arcsin(ua[:, 1]))) < 11) & (ua[:, 2] > 0)
    dz = (vb - va)[m]; print("   the ball's points in the opening, B less A in the head's frame (mm): to his left %.3f, up %.3f, forward %.3f (means); forward least %.3f, greatest %.3f; over all its points forward least %.3f, greatest %.3f" % (*(dz.mean(0) * 1000), dz[:, 2].min() * 1000, dz[:, 2].max() * 1000, (vb - va)[:, 2].min() * 1000, (vb - va)[:, 2].max() * 1000))
    # the head's skin about the ball
    ha, hb = A['head'], B['head']; cen = np.array(na['translation']) + OFF + 0.028 * fa; near = np.linalg.norm(ha['POSITION'] - cen, axis=1) < 0.022
    print("   the head's points within 22 mm of the ball's front pole: %d" % near.sum())
    for k in ('POSITION', 'NORMAL', 'COLOR_0', 'TEXCOORD_0', '_PART'):
        d = np.linalg.norm(ha[k][near] - hb[k][near], axis=1)
        if k == 'NORMAL': d = np.degrees(np.arccos(np.clip((ha[k][near] * hb[k][near]).sum(1) / np.maximum(np.linalg.norm(ha[k][near], axis=1) * np.linalg.norm(hb[k][near], axis=1), 1e-12), -1, 1)))
        print("      %s: %d differ; greatest %.3f%s" % (k, (d > (1e-9 if k != 'NORMAL' else 0.01)).sum(), d.max() * (1000 if k == 'POSITION' else 1), {"POSITION": " mm", "NORMAL": " degrees"}.get(k, "")))
    for im in [k for k in ('his_colour', 'his_normal', 'his_roughness') if k in A['img']]:
        ta, tb = tex(A['img'][im][1], ha['TEXCOORD_0'][near]), tex(B['img'][im][1], hb['TEXCOORD_0'][near]); d = np.abs(ta - tb).max(1)
        print("      picture %s under those points: differs by over 8 levels at %d of %d; greatest %d; mean (%.1f, %.1f, %.1f) -> (%.1f, %.1f, %.1f)" % (im, (d > 8).sum(), len(d), d.max(), *ta.mean(0), *tb.mean(0)))
hd = [k for k in ('POSITION', 'NORMAL', 'COLOR_0', 'TEXCOORD_0') if not np.array_equal(A['head'][k], B['head'][k])]
for k in hd:
    d = np.linalg.norm(A['head'][k] - B['head'][k], axis=1); part = A['head']['_PART'].ravel().round().astype(int); m = d > 1e-9; P = A['head']['POSITION'][m]
    print("the head's %s over all: %d points differ; by part %s; their box x %.1f to %.1f, y %.1f to %.1f, z %.1f to %.1f mm" % (k, m.sum(), {int(p): int((m & (part == p)).sum()) for p in np.unique(part[m])}, *(np.array([P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max(), P[:, 2].min(), P[:, 2].max()]) * 1000)))
