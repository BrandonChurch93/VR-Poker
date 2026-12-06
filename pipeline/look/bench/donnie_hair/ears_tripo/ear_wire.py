"""A crop of an ear still (ear_seat.py) with the mesh's own edges drawn over it: which triangle makes a mark.

    python3 -B ear_wire.py <head with the piece>.glb --ears <piece>.npz --still <still>.png --json <seat json> --view side --at x,y --half 40 --zoom 10 --out crop.jpg
        --frames f.json --key sal.film --eye x,y,z [--pieceAt firstPoint,firstRow] [--reach 12] [--labels 1] [--plain 1]

Camera as ear_mark.py reads it from the still's json (the head's turn included). Drawn: edges of the triangles that face the eye and stand within --reach mm
(in depth) of the first surface met at --at; the piece's edges yellow, its strip orange, the head's own edges cyan; the piece's point numbers (--labels 1; the
head's points are written H<number>). --plain 1 writes the crop alone beside it (left the still, right the still with the edges).
"""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
a = sys.argv[2:]; arg = dict(zip(a[0::2], a[1::2])); J, B = g.load(sys.argv[1]); M = g.read_mesh(J, B, 'head'); Q = M['P'] * 1000.0; T = M['T']; E = np.load(arg['--ears'], allow_pickle=True); nE = len(E['tri']); nH = len(T) - nE; nP = len(Q) - len(E['co'])
if '--pieceAt' in arg: nP, nH = [int(v) for v in arg['--pieceAt'].split(',')]
skirt = E['skirt'] if 'skirt' in E.files else np.zeros(len(E['co']), bool); F = json.load(open(arg['--frames']))[arg['--key']]; E_ = (F['s'] * np.array([float(v) for v in arg['--eye'].split(',')]) + np.array(F['t'])) * 1000.0
rec = json.load(open(arg['--json'])); K = rec['framePx'][0] // 510; st = rec['stills'][arg.get('--view', 'side')]; seat = np.array(st['seatM']) * 1000.0; yaw = math.radians(st['headsTurnInTheRoomDeg']['yawToHisLeft']); pit = math.radians(st['headsTurnInTheRoomDeg']['pitchDown'])
cy, sy, cx, sx = math.cos(yaw), math.sin(yaw), math.cos(pit), math.sin(pit); Rh = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]); pivot = E_ + np.array([0, -20.0, -80.0]); C = pivot + Rh.T @ ((E_ + seat) - pivot); up = Rh.T @ np.array([0, 1, 0.0])
f = (pivot - C) / np.linalg.norm(pivot - C); r = np.cross(f, up); r /= np.linalg.norm(r); u = np.cross(r, f); th = 200.0 / np.linalg.norm(seat); b = st['border']; x0 = round(b[0] * 510 * K); ytop = round((1 - b[3]) * 600 * K)
def px(p):
    d = p - C; dep = d @ f; return np.stack([(0.5 + (d @ r) / dep / (2 * th * 510 / 600)) * 510 * K - x0 - 0.5, (1 - (0.5 + (d @ u) / dep / (2 * th))) * 600 * K - ytop - 0.5], -1), dep
X, Y = [int(v) for v in arg['--at'].split(',')]; half = int(arg.get('--half', 40)); Z = int(arg.get('--zoom', 10)); reach = float(arg.get('--reach', 12)); S, dep = px(Q); p = Q[T]; n = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); faces = (n * (p.mean(1) - C)).sum(1) < 0
s = S[T]; inbox = ((s[:, :, 0].max(1) > X - half) & (s[:, :, 0].min(1) < X + half) & (s[:, :, 1].max(1) > Y - half) & (s[:, :, 1].min(1) < Y + half)); cand = np.nonzero(inbox & faces)[0]; d0 = dep[T[cand]].mean(1).min() if len(cand) else 0; cand = cand[dep[T[cand]].mean(1) < d0 + reach]
im = Image.open(arg['--still']).convert('RGB'); crop = im.crop((X - half, Y - half, X + half, Y + half)).resize((2 * half * Z, 2 * half * Z), Image.LANCZOS); wire = crop.copy(); dr = ImageDraw.Draw(wire); to = lambda q: ((q[0] - (X - half) + 0.5) * Z, (q[1] - (Y - half) + 0.5) * Z); seen = set()
for t in sorted(cand, key=lambda t: nH <= t < nH + nE):
    own = nH <= t < nH + nE; col = ((255, 150, 0) if skirt[T[t] - nP].any() else (255, 255, 0)) if own else (0, 255, 255)
    for i, j in ((0, 1), (1, 2), (2, 0)): dr.line([to(S[T[t, i]]), to(S[T[t, j]])], fill=col, width=1)
    if arg.get('--labels', '1') == '1':
        for v in T[t]:
            if v in seen: continue
            seen.add(v); q = to(S[v])
            if 0 <= q[0] < 2 * half * Z and 0 <= q[1] < 2 * half * Z: dr.text((q[0] + 2, q[1] + 2), str(v - nP) if own else 'H%d' % v, fill=(255, 255, 255) if own else (160, 255, 255))
if arg.get('--plain', '1') == '1': o = Image.new('RGB', (4 * half * Z + 6, 2 * half * Z), (0, 0, 0)); o.paste(crop, (0, 0)); o.paste(wire, (2 * half * Z + 6, 0))
else: o = wire
o.save(arg['--out'], quality=90); print(arg['--out'], o.size, 'triangles drawn', len(cand), 'of them the piece\'s', int(((cand >= nH) & (cand < nH + nE)).sum()))
