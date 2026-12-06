"""The open eye and the skin under it under a mix, read from a built head file (his left eye). A work file (head_builder_ten).
   python3 pipeline/blender/look/trials/undereye.py <head.glb> name:mix ... [--profile] [--view=x,y,z (toward the viewer; default 0,0,1 = the front)]
   Frame of the file: x his left, y up, z front, metres. All numbers in mm, on the file's own size (mount scale 1).
   How: the skin near the eye is drawn into a depth map 0.25 mm fine along the view; the ball is seen where its own front is nearer than the skin.
   gap     : the height of the seen ball in the column through the ball's middle (2 mm wide).
   width   : the seen ball's width in the row through its middle... the widest row.
   line    : the lower lid's edge (the lowest seen ball) by thirds of the seen width (inner, middle, outer), over the ball's middle;
             arch = middle - mean(inner, outer)  (under 0: the line hangs like a U; 0: flat; over 0: it rises in the middle).
   pupil, iris: the share of each (10 and 25 degrees about the ball's own forward axis) that is seen; and how far the upper lid's edge is over
             the pupil's top (under 0: the lid cuts the pupil).
   profile : in the strip 3 mm each side of the ball's middle, the skin's front by height, every mm from the lower lid's edge to 45 mm under it.
             groove = the place of the most inward bend 6..28 mm under the lid; pouch = the most the front stands over the straight line from
             the lid's edge to the groove, with its place; mound = the most the front stands over the straight line from the groove to 45 mm."""
import sys, json, numpy as np
sys.path.insert(0, 'pipeline/blender/look/trials'); sys.path.insert(0, 'pipeline/blender/look')
from stretch_where import rd
import cigar_hold as CH
STEP = 0.00025

def setup(g):
    V, C, P, I, D = rd(g); j, bn = CH.load(g)
    n = [n for n in j['nodes'] if n.get('name', '') == 'eyeball_L'][0]
    c = np.array(n['translation']); R = 0.0
    for pr in j['meshes'][n['mesh']]['primitives']:
        R = max(R, float(np.linalg.norm(CH.acc(j, bn, pr['attributes']['POSITION']), axis=1).max()))
    sk = P == 0
    tris = I[sk[I[:, 0]]]
    return V, D, c, R, tris

def basis(w):
    w = np.array(w, float); w /= np.linalg.norm(w)
    u = np.cross([0, 1, 0], w); u /= np.linalg.norm(u); v = np.cross(w, u)
    return u, v, w

def depth(Q, tris, c, B, box=(-0.022, 0.022, -0.062, 0.022)):
    """the skin's nearest depth on a grid about the ball's middle (u right, v up, along the view)"""
    u, v, w = B; q = Q - c; U = q @ u; Vv = q @ v; W = q @ w
    t = tris[(np.minimum.reduce(U[tris], axis=1) < box[1]) & (np.maximum.reduce(U[tris], axis=1) > box[0]) & (np.minimum.reduce(Vv[tris], axis=1) < box[3]) & (np.maximum.reduce(Vv[tris], axis=1) > box[2]) & (np.maximum.reduce(W[tris], axis=1) > -0.005)]
    nu = int(round((box[1] - box[0]) / STEP)); nv = int(round((box[3] - box[2]) / STEP))
    Z = np.full((nv, nu), -1.0)
    P3 = np.stack([U, Vv, W], 1)
    el = np.maximum.reduce([np.linalg.norm(P3[t[:, a], :2] - P3[t[:, b], :2], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))])
    need = np.ceil(el / STEP * 1.6).astype(int)
    for n in (8, 16, 32, 64, 128, 256):
        tt = t[(need <= n) & (need > n // 2 if n > 8 else True)] if n < 256 else t[need > 128]
        if not len(tt): continue
        bc = np.array([[a / n, b / n, 1 - a / n - b / n] for a in range(n + 1) for b in range(n + 1 - a)])
        S = np.einsum('kb,tbd->tkd', bc, P3[tt]).reshape(-1, 3)
        iu = np.floor((S[:, 0] - box[0]) / STEP).astype(int); iv = np.floor((S[:, 1] - box[2]) / STEP).astype(int)
        ok = (iu >= 0) & (iu < nu) & (iv >= 0) & (iv < nv)
        np.maximum.at(Z, (iv[ok], iu[ok]), S[ok, 2])
    # fill the few empty cells from their neighbours (3 passes)
    for _ in range(4):
        e = Z < -0.5
        if not e.any(): break
        Zp = np.pad(Z, 1, constant_values=-1.0); nb = np.maximum.reduce([Zp[:-2, 1:-1], Zp[2:, 1:-1], Zp[1:-1, :-2], Zp[1:-1, 2:]])
        Z[e] = nb[e]
    us = box[0] + (np.arange(nu) + 0.5) * STEP; vs = box[2] + (np.arange(nv) + 0.5) * STEP
    return Z, us, vs

def eye_read(Q, tris, c, R, B, fwd=(0, 0, 1), iris=25.0, pupil=10.0):
    Z, us, vs = depth(Q, tris, c, B)
    UU, VV = np.meshgrid(us, vs); d2 = UU ** 2 + VV ** 2
    ball = np.where(d2 < R * R, np.sqrt(np.maximum(R * R - d2, 0)), -1.0)
    seen = (d2 < R * R) & (ball > Z)
    out = {'Z': Z, 'us': us, 'vs': vs, 'seen': seen}
    if not seen.any():
        out.update(gap=0.0, width=0.0, thirds=[np.nan] * 3, arch=np.nan, pupil=0.0, iris=0.0, lid_over_pupil=np.nan, low_mid=np.nan, up_mid=np.nan); return out
    u, v, w = B; f = np.array(fwd, float); f /= np.linalg.norm(f)
    pt = (UU[..., None] * u + VV[..., None] * v + ball[..., None] * w) / R        # the ball's front point, unit, in the file's frame
    ang = np.degrees(np.arccos(np.clip(pt @ f, -1, 1))); onb = d2 < R * R
    out['pupil'] = float((seen & (ang < pupil)).sum() / max((onb & (ang < pupil)).sum(), 1))
    out['iris'] = float((seen & (ang < iris)).sum() / max((onb & (ang < iris)).sum(), 1))
    cols = np.where(seen.any(0))[0]; out['width'] = (us[cols[-1]] - us[cols[0]]) * 1000
    low = np.array([vs[np.where(seen[:, k])[0][0]] for k in cols]); up = np.array([vs[np.where(seen[:, k])[0][-1]] for k in cols])
    mid = np.abs(us[cols]) < 0.001
    out['gap'] = float((up[mid] - low[mid]).mean() * 1000) if mid.any() else 0.0
    out['low_mid'] = float(low[mid].mean() * 1000) if mid.any() else np.nan; out['up_mid'] = float(up[mid].mean() * 1000) if mid.any() else np.nan
    n3 = len(cols) // 3; th = [low[:n3].mean() * 1000, low[n3:2 * n3].mean() * 1000, low[2 * n3:].mean() * 1000]
    out['thirds'] = th; out['arch'] = th[1] - (th[0] + th[2]) / 2
    fu, fv = f @ u, f @ v; pc = np.abs(us[cols] - fu * R) < 0.001            # the column through the pupil's middle
    out['lid_over_pupil'] = float((up[pc].mean() - (fv * R + R * np.sin(np.radians(pupil)))) * 1000) if pc.any() else np.nan
    out['lid_over_iris_top'] = float((up[pc].mean() - (fv * R + R * np.sin(np.radians(iris)))) * 1000) if pc.any() else np.nan
    # the profile under the middle
    strip = np.abs(us) < 0.003; i0 = np.argmin(np.abs(vs - low[mid].mean())) if mid.any() else len(vs) - 1
    z = np.array([Z[max(i0 - 4 * k, 0), strip].max() for k in range(46)]) * 1000; okz = z > -400; z = np.interp(np.arange(46), np.where(okz)[0], z[okz])
    out['z'] = z
    zs = np.convolve(np.pad(z, 2, mode='edge'), np.ones(5) / 5, mode='valid')
    bend = zs[:-4] - 2 * zs[2:-2] + zs[4:]
    g0 = 6 + int(np.argmax(bend[4:27])); k = np.arange(0, g0 + 1); over = z[:g0 + 1] - (z[0] + (z[g0] - z[0]) * k / g0); ip = int(np.argmax(over))
    k2 = np.arange(g0, 46); over2 = z[g0:] - (z[g0] + (z[45] - z[g0]) * (k2 - g0) / (45 - g0)); im = g0 + int(np.argmax(over2))
    sm = int(np.argmax(z[:36])); run = np.maximum.accumulate(z[:sm + 1]); dip = run - z[:sm + 1]; di = int(np.argmax(dip))
    out.update(dip=float(dip[di]), dip_at=di, crest_at=int(np.argmax(z[:di + 1])), summit=float(z[sm] - z[0]), summit_at=sm)
    out.update(groove=g0, bend=float(bend[g0 - 2]), pouch=float(over[ip]), pouch_at=ip, mound=float(over2[im - g0]), mound_at=im)
    return out

if __name__ == '__main__':
    g = sys.argv[1]; V, D, c, R, tris = setup(g)
    view = [a for a in sys.argv if a.startswith('--view=')]; B = basis([float(x) for x in view[0][7:].split(',')] if view else [0, 0, 1])
    print('%s | ball middle x %.1f y %.1f z %.1f, radius %.1f' % (g, c[0] * 1000, c[1] * 1000, c[2] * 1000, R * 1000))
    print('  %-8s %5s %5s | %6s %6s %6s %6s | %5s %5s %6s | %s' % ('row', 'gap', 'width', 'inner', 'middle', 'outer', 'arch', 'pupil', 'iris', 'lid-pu', 'the roll under the lid (the deepest step back of the skin\'s front between the lid and the cheek\'s summit) | the cheek\'s summit'))
    for a in sys.argv[2:]:
        if a.startswith('--'): continue
        nm, mix = a.split(':', 1); M = np.zeros_like(V)
        for q in [q for q in mix.split(',') if q]:
            k, w = q.split('='); M = M + float(w) * D[k]
        o = eye_read(V + M, tris, c, R, B)
        if o['gap'] == 0: print('  %-8s shut' % nm); continue
        z = o['z']
        print('  %-8s %5.1f %5.1f | %6.1f %6.1f %6.1f %+6.1f | %5.2f %5.2f %+6.1f | roll: a dip of %4.1f mm at %2d mm under the lid (its crest at %2d) | summit %4.1f mm in front of the lid edge, %2d mm under it' % (
            nm, o['gap'], o['width'], o['thirds'][0], o['thirds'][1], o['thirds'][2], o['arch'], o['pupil'], o['iris'], o['lid_over_pupil'], o['dip'], o['dip_at'], o['crest_at'], o['summit'], o['summit_at']))
        if '--profile' in sys.argv: print('     front by mm under the lid:', ' '.join('%.1f' % v for v in z))
