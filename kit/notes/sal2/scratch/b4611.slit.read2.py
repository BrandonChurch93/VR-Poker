# SCRATCH B4454, second print: why the dark px are dark. The normals the lights see (vertex normals) and the
# faces' own normals at the dark collar px and at the lit collar px beside them, against Sal's three spots.
#   python3 read2.py <dir> <tier> [x0 x1 y0 y1]   (DARK=lum, default 40)
import json, sys, os, numpy as np
from PIL import Image
d, tier = sys.argv[1], sys.argv[2]
x0, x1, y0, y1 = (int(a) for a in sys.argv[3:7]) if len(sys.argv) > 6 else (209, 257, 301, 313)
DARK = float(os.environ.get('DARK', '40'))
J = json.load(open(f'{d}/{tier}.names.json')); W, H = J['w'], J['h']; names = J['names']
still = np.asarray(Image.open(f'{d}/{tier}.still.png').convert('RGB')).astype(float)
def rd(n): return np.frombuffer(open(f'{d}/{tier}.{n}.rgba', 'rb').read(), np.uint8).reshape(H, W, 4)[::-1].astype(float)
ID, DE, WI, BI, NO, FL = rd('id'), rd('depth'), rd('wing'), rd('bind'), rd('normal'), rd('flat')
depth = (DE[..., 0] * 256 + DE[..., 1]) / 20000.0; wing = WI[..., 0] > 127
lum = 0.2126 * still[..., 0] + 0.7152 * still[..., 1] + 0.0722 * still[..., 2]
camM = np.array(J['camM']).reshape(4, 4).T; projI = np.array(J['projI']).reshape(4, 4).T; R = camM[:3, :3]; eye = camM[:3, 3]
def world(y, x):
    nx, ny = (x + 0.5) / W * 2 - 1, 1 - (y + 0.5) / H * 2
    v = projI @ np.array([nx, ny, 0.0, 1.0]); v = v[:3] / v[3]; v = v / -v[2] * depth[y, x]
    return R @ v + eye
def nrm(A, y, x):
    n = A[y, x, :3] / 255.0 * 2 - 1; n = n / max(1e-9, np.linalg.norm(n)); return R @ n
L = {l['name'].replace('world.light.', ''): l for l in J['lights'] if l['type'] == 'SpotLight' and ('sal' in l['name'] or l['name'].endswith('lamp'))}
def row(y, x):
    p = world(y, x); nv, nf = nrm(NO, y, x), nrm(FL, y, x); view = (eye - p) / np.linalg.norm(eye - p)
    out = {'p': p, 'nv': nv, 'nf': nf, 'vf': float(nf @ view), 'vn': float(nv @ view), 'between': float(np.degrees(np.arccos(np.clip(nv @ nf, -1, 1))))}
    for k, l in L.items():
        at = np.array(l['at']); to = at - p; dist = np.linalg.norm(to); to /= dist; ax = np.array(l['target']) - at; ax /= np.linalg.norm(ax)
        out[k] = (float(nv @ to), float(nf @ to), float(np.degrees(np.arccos(np.clip(-to @ ax, -1, 1)))), float(np.degrees(l['angle'])))
    b = BI[y, x, :3] / 255.0; out['file'] = (b[0] * 0.5 - 0.25, b[1] * 0.3 + 0.9, b[2] * 0.3 - 0.05)
    return out
dk = [(y, x) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) if lum[y, x] < DARK and wing[y, x]]
lit = [(y, x) for y in range(y0, y1 + 1) for x in range(x0 - 12, x1 + 13) if lum[y, x] > 180 and wing[y, x]]
print(f'{tier}, head {J["head"]}: dark collar px {len(dk)}, lit collar px (luma over 180, the box and 12 px each side) {len(lit)}')
print('lights:', {k: ('at', [round(a, 2) for a in l['at']], 'cone half angle %.1f deg' % np.degrees(l['angle']), 'shadows' if l['shadow'] else 'no shadows', 'intensity', round(l['intensity'], 2)) for k, l in L.items()})
def summ(tag, px):
    if not px: print(tag, 'none'); return
    rs = [row(y, x) for y, x in px]
    f = np.array([r['file'] for r in rs])
    print(f'{tag}: {len(px)} px; the wing\'s file place x {f[:,0].min():.3f} to {f[:,0].max():.3f}, y {f[:,1].min():.3f} to {f[:,1].max():.3f}, z {f[:,2].min():.3f} to {f[:,2].max():.3f}')
    a = lambda k: np.array([r[k] for r in rs])
    print('   vertex normal (what the lights see), mean:', np.array([r['nv'] for r in rs]).mean(0).round(2), '; the face\'s own normal, mean:', np.array([r['nf'] for r in rs]).mean(0).round(2), '; between the two %.0f to %.0f deg, middle %.0f' % (a('between').min(), a('between').max(), np.median(a('between'))))
    print('   toward the eye: vertex normal %.2f to %.2f, face %.2f to %.2f (1 = facing the eye, 0 = edge on)' % (a('vn').min(), a('vn').max(), a('vf').min(), a('vf').max()))
    for k in L:
        v = np.array([r[k] for r in rs])
        print(f'   {k}: N.L by vertex normal {v[:,0].min():.2f} to {v[:,0].max():.2f}, middle {np.median(v[:,0]):.2f}, px with N.L over 0: {int((v[:,0] > 0).sum())}; by the face {v[:,1].min():.2f} to {v[:,1].max():.2f}, over 0: {int((v[:,1] > 0).sum())}; off the light\'s axis {v[:,2].min():.1f} to {v[:,2].max():.1f} deg (cone {v[0,3]:.1f})')
summ('DARK', dk); summ('LIT', lit)
