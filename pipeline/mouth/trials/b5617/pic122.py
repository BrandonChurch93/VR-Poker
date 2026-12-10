#!/usr/bin/env python3
"""pic122.py <out.png>: where the tongue's rings lie, close at the widest speech (13.3 degrees, the box x 300..980, y 330..719), by bar4s.py's lay of
VT96f (a lay, not a draw; 16 cells a px, averaged to the px) beside B5577's still of VT96f on the base tree. Four cells, each cut to the tongue's box
with 12 px around and shown x 2 nearest: (1) the still; (2) the stored green byte of VT96f, 0..43 laid black to white; (3) the REAL step of x 0.96
(VT97f's fit file): none grey, one step yellow, two steps red; (4) at x 0.90 by the spans: steps for certain green, one of two orange. No fit, no draw."""
import sys, json, struct, numpy as np
from PIL import Image, ImageDraw
OUT = sys.argv[1]; M96 = "/dev/shm/mi/vt96/made/vince-head.film.glb"; F97 = "/dev/shm/mi/vt97/VT97f/vince-head.film.glb"; box = (300, 330, 980, 719); S = 4
def col(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; pr = [x for x in j['meshes'] if x.get('name') == 'head'][0]['primitives'][0]
    a = j['accessors'][pr['attributes']['COLOR_0']]; v = j['bufferViews'][a['bufferView']]; assert a['componentType'] == 5121 and not v.get('byteStride'); nc = 4 if a['type'] == 'VEC4' else 3
    return np.frombuffer(bn, 'u1', count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, nc)[:, 1].astype(float)
g96, g97 = col(M96), col(F97)
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "x", M96, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", "/dev/shm/mi/lit/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
K, tid = ns["draw"](13.3, S, box)[:2]; T = ns["h"]["T"]; tg = K == 5; tri = T[np.where(tg, tid, 0)]
def px(a): return a.reshape(a.shape[0] // S, S, a.shape[1] // S, S).mean((1, 3))
cov = px(tg.astype(float)); den = np.maximum(cov, 1e-9)
G = px(np.where(tg, g96[tri].mean(-1), 0)) / den; ST = px(np.where(tg, (g96 - g97)[tri].mean(-1), 0)) / den
# x 0.90 by the spans narrowed by VT97f's byte: a row steps for certain when round(0.90 x hi) < g, is one of two when round(0.90 x lo) < g <= round(0.90 x hi)
lo, hi = np.maximum(g96 - .5, 0), g96 + .5
for i in np.unique(T[tid[tg]].ravel()):
    vs = np.linspace(lo[i], hi[i], 4001); ok = np.array([int(np.round(.96 * v)) == g97[i] for v in vs]); lo[i], hi[i] = vs[ok].min(), vs[ok].max()
cer = (np.round(.90 * hi) < g96).astype(float); two = ((np.round(.90 * lo) < g96) & (np.round(.90 * hi) >= g96)).astype(float)
CE = px(np.where(tg, cer[tri].mean(-1), 0)) / den; TW = px(np.where(tg, two[tri].mean(-1), 0)) / den
ys, xs = np.where(cov > 0); y0, y1, x0, x1 = max(ys.min() - 12, 0), min(ys.max() + 12, cov.shape[0] - 1), max(xs.min() - 12, 0), min(xs.max() + 12, cov.shape[1] - 1)
still = np.asarray(Image.open("/dev/shm/mi/lit/lmB_f13/vince_film_cam_aaWidest.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]
bg = np.full(cov.shape + (3,), 40.0); c = cov[..., None]
def lay(rgb): return (bg * (1 - c) + rgb * c)[y0:y1 + 1, x0:x1 + 1]
p2 = lay(np.repeat((G / 43 * 255)[..., None], 3, 2))
s1 = np.clip(ST, 0, 1)[..., None]; s2 = np.clip(ST - 1, 0, 1)[..., None]; p3 = lay(np.array([120., 120, 120]) * (1 - s1) + np.array([240., 210, 40]) * (s1 - s2) + np.array([230., 40, 40]) * s2)
p4 = lay(np.array([120., 120, 120]) * (1 - CE - TW)[..., None] + np.array([60., 200, 90]) * CE[..., None] + np.array([240., 150, 30]) * TW[..., None])
cells = [("(1) the still: VT96f, the base tree b581e6db", still[y0:y1 + 1, x0:x1 + 1]), ("(2) stored green byte, VT96f: 0 black to 43 white", p2), ("(3) the REAL step at x 0.96 (VT97f): none grey, one yellow, two red", p3), ("(4) at x 0.90 by the spans: for certain green, one of two orange", p4)]
h, w = p2.shape[:2]; Z = 2; pad = 8; out = Image.new("RGB", (2 * (w * Z) + 3 * pad, 44 + 2 * (h * Z + 20 + pad)), (24, 24, 24)); d = ImageDraw.Draw(out)
d.text((pad, 6), f"b5617 (3): the tongue's rings, close at the widest speech (13.3 deg); px x {x0 + box[0]}..{x1 + box[0]}, y {y0 + box[1]}..{y1 + box[1]}; cells (2)-(4) are bar4s.py's lay", fill=(230, 230, 230))
d.text((pad, 22), "(16 cells a px averaged to the px; not a draw), all four x 2 nearest. No fit, no draw.", fill=(230, 230, 230))
for k, (t, a) in enumerate(cells):
    X = pad + (k % 2) * (w * Z + pad); Y = 44 + (k // 2) * (h * Z + 20 + pad); d.text((X, Y), t, fill=(230, 230, 230)); out.paste(Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8)).resize((w * Z, h * Z), Image.NEAREST), (X, Y + 18))
out.save(OUT); print(out.size, "tongue px in area", round(float(cov.sum()), 1), "box", x0 + box[0], x1 + box[0], y0 + box[1], y1 + box[1])
