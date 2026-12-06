"""What a camera sees of a head file beside Brandon's own file: which pixels the file draws that his file does not, and whose rows they are (B1397 (6)).

    python3 -B ear_view_px.py <head.glb> --his <his arrays folder> --frames frames.json --key sal.rough --cam x,y,z --at x,y,z --fov 16 --px 512
        [--yaw 0 --pitch 0 --pivot x,y,z] [--pieceAt firstPoint,firstRow --pieceRows n] [--win x0,y0,x1,y1] [--names r,r,..] [--notch 16] [--bothSides 1] [--out picture.png] [--json out.json]

Camera and aim in the head mesh's own frame, metres (x his left, y up, z forward); --fov is the upright field in degrees; the picture is square, --px wide.
--yaw / --pitch turn the head (deg, + to his left / + down, order yaw then pitch) about --pivot before it is drawn (the game's turns). Only triangles that
face the camera are drawn (the head's material is one-sided); the nearest wins. His file is drawn whole (collar and coat too) from its arrays.
Counted inside --win (px, default the whole picture): pixels the file draws and his file does not ("beyond his outline"), by piece and head, and by row for
the rows of --names (piece rows); pixels his file draws and the file does not. The picture (--out): his outline in white over the file's rows, the piece's
rows tinted, the named rows red, pixels beyond his outline yellow, notch pixels magenta.
notchPx: background pixels with a drawn pixel straight above and straight below within --notch px (a wedge or notch cut into the outline), in the file and in
his file; fileWhereHisDraws = those of the file's that his file fills. --bothSides 1 draws back faces too (as a Cycles still does).
"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); V = lambda k, d=None: np.array([float(v) for v in arg.get(k, d).split(',')])
cam = V('--cam'); at = V('--at'); fov = float(arg.get('--fov', 16)); N = int(arg.get('--px', 512)); yaw = np.radians(float(arg.get('--yaw', 0))); pit = np.radians(float(arg.get('--pitch', 0)))
piv = V('--pivot', '0,0,0'); F = json.load(open(arg['--frames']))[arg['--key']]; s = float(F['s']); t = np.array(F['t'])
Ry = np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]]); Rx = np.array([[1, 0, 0], [0, np.cos(pit), -np.sin(pit)], [0, np.sin(pit), np.cos(pit)]]); R = Ry @ Rx
f = at - cam; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); k = (N / 2) / np.tan(np.radians(fov) / 2)
BOTH = arg.get("--bothSides", "0") == "1"
def draw(P, T):
    """z-buffer of front-facing triangles: the row drawn at each pixel (-1 none)"""
    X = (P - piv) @ R.T + piv - cam; z = X @ f; x = X @ r / z * k + N / 2; y = N / 2 - X @ u / z * k
    A = np.stack([x, y, z], 1)[T]; e1 = A[:, 1, :2] - A[:, 0, :2]; e2 = A[:, 2, :2] - A[:, 0, :2]; area = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
    ok = ((area < 0) if not BOTH else (area != 0)) & (A[:, :, 2] > 0.01).all(1) & (A[:, :, 0].max(1) >= 0) & (A[:, :, 0].min(1) < N) & (A[:, :, 1].max(1) >= 0) & (A[:, :, 1].min(1) < N)      # y runs down: front faces are clockwise here
    Z = np.full((N, N), np.inf); I = np.full((N, N), -1, np.int64)
    for i in np.nonzero(ok)[0]:
        p = A[i]; x0 = max(int(np.floor(p[:, 0].min())), 0); x1 = min(int(np.ceil(p[:, 0].max())), N - 1); y0 = max(int(np.floor(p[:, 1].min())), 0); y1 = min(int(np.ceil(p[:, 1].max())), N - 1)
        if x1 < x0 or y1 < y0: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); d = area[i]
        w1 = ((gx - p[0, 0]) * e2[i, 1] - (gy - p[0, 1]) * e2[i, 0]) / d; w2 = ((gy - p[0, 1]) * e1[i, 0] - (gx - p[0, 0]) * e1[i, 1]) / d; w0 = 1 - w1 - w2
        m = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); zz = 1.0 / (w0 / p[0, 2] + w1 / p[1, 2] + w2 / p[2, 2]); sub = Z[y0:y1 + 1, x0:x1 + 1]; m &= zz < sub
        sub[m] = zz[m]; I[y0:y1 + 1, x0:x1 + 1][m] = i
    return I, Z
J, B = g.load(sys.argv[1]); M = g.read_mesh(J, B, 'head'); P = M['P']; T = M['T']; n0, r0 = [int(v) for v in arg.get('--pieceAt', '0,0').split(',')]; nr = int(arg.get('--pieceRows', 0)); names = [int(v) for v in arg['--names'].split(',')] if '--names' in arg else []
If, Zf = draw(P, T); H = arg['--his']; Ph = np.load(H + '/P.npy') * s + t; Ih = np.load(H + '/I.npy').astype(np.int64); Ib, Zb = draw(Ph, Ih)
x0, y0, x1, y1 = [int(v) for v in arg.get('--win', '0,0,%d,%d' % (N, N)).split(',')]; W = np.zeros((N, N), bool); W[y0:y1, x0:x1] = True
piece = (If >= r0) & (If < r0 + nr); beyond = (If >= 0) & (Ib < 0) & W; lack = (If < 0) & (Ib >= 0) & W; named = {n: int(((If == r0 + n) & W).sum()) for n in names}
nn = int(arg.get('--notch', 16))
def notch(I):
    """background pixels with a drawn pixel straight above AND straight below within --notch px: a notch (wedge) cut into the outline"""
    D = I >= 0; up = np.zeros_like(D); dn = np.zeros_like(D)
    for j in range(1, nn + 1): up[j:] |= D[:-j]; dn[:-j] |= D[j:]
    return ~D & up & dn & W
nf = notch(If); nb = notch(Ib)
rows, cnt = np.unique(If[beyond], return_counts=True); o = np.argsort(-cnt)
out = dict(tool='ear_view_px.py', file=os.path.basename(sys.argv[1]), cam=cam.tolist(), at=at.tolist(), fovDeg=fov, px=N, yawDeg=float(arg.get('--yaw', 0)), pitchDeg=float(arg.get('--pitch', 0)), win=[x0, y0, x1, y1],
           pxAMmAtTheAim=round(float(k / np.linalg.norm(at - cam) / 1000), 2), fileDrawsHisDoesNot=dict(all=int(beyond.sum()), piece=int((beyond & piece).sum()), head=int((beyond & ~piece).sum()),
           byRow=[dict(row=int(rows[i]), pieceRow=int(rows[i] - r0) if r0 <= rows[i] < r0 + nr else None, px=int(cnt[i])) for i in o[:12]]), hisDrawsFileDoesNot=int(lack.sum()), namedRowsDrawnPx=named, notchPx=dict(note='background px with a drawn px straight above and straight below within %d px' % nn, file=int(nf.sum()), his=int(nb.sum()), fileWhereHisDraws=int((nf & (Ib >= 0)).sum())),
           fileBeforeHisBy=dict(note='where both draw: the file nearer the camera than his file, mm', p95=round(float(np.percentile((Zb - Zf)[(If >= 0) & (Ib >= 0) & W] * 1000, 95)), 2) if ((If >= 0) & (Ib >= 0) & W).any() else None))
print(json.dumps(out))
if '--json' in arg: json.dump(out, open(arg['--json'], 'w'), indent=1)
if '--out' in arg:
    from PIL import Image
    im = np.zeros((N, N, 3), np.uint8); im[...] = (0, 60, 70); hd = (If >= 0) & ~piece; im[hd] = (150, 120, 110); sh = ((If * 37) % 40).astype(np.uint8); im[hd] = im[hd] - sh[hd][:, None]
    im[piece] = (215, 150, 130); im[piece] = im[piece] - sh[piece][:, None]
    for n in names: im[If == r0 + n] = (220, 30, 30)
    im[(If >= 0) & (Ib < 0)] = (255, 230, 0)
    b = Ib >= 0; edge = b & ~(np.roll(b, 1, 0) & np.roll(b, -1, 0) & np.roll(b, 1, 1) & np.roll(b, -1, 1)); im[edge] = (255, 255, 255)
    im[(If < 0) & b & ~edge] = (40, 40, 110); im[nf & ~edge] = (255, 0, 255)
    Image.fromarray(im).save(arg['--out'])
