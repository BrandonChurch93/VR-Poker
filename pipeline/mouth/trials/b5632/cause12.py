#!/usr/bin/env python3
"""cause12.py (WORDS_c12.md beside this file, pushed before the first run): four cuts by files and stills in hand; no fit, no draw, no bar."""
import sys, json, struct, math, numpy as np
from PIL import Image
from scipy import ndimage as ndi
LIT = "/dev/shm/mi/lit"; VH = "/dev/shm/mi/vh2"; box = (300, 330, 980, 719); S = 4; E8 = np.ones((3, 3)); x0, y0 = box[0], box[1]
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]
FILES = {"film": "/dev/shm/mi/vt96/made/vince-head.film.glb", "rough": "/dev/shm/mi/vt95/VT95r/vince-head.rough.glb"}; KN = ["showing skin", "skin behind the lips", "upper teeth", "lower teeth", "gums", "tongue", "lining", "other"]
def colours(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; pr = [x for x in j['meshes'] if x.get('name') == 'head'][0]['primitives'][0]
    a = j['accessors'][pr['attributes']['COLOR_0']]; v = j['bufferViews'][a['bufferView']]; dt = {5121: 'u1', 5123: '<u2', 5126: '<f4'}[a['componentType']]; nc = 4 if a['type'] == 'VEC4' else 3; assert not v.get('byteStride')
    C = np.frombuffer(bn, dt, count=a['count'] * nc, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, nc)[:, :3].astype(float)
    return (C / {5121: 255.0, 5123: 65535.0, 5126: 1.0}[a['componentType']]) * 255.0, a['componentType']
class Lay:
    def __init__(s, tier, pose):
        ns = {}; sys.argv = ["bar4s.py", "x", FILES[tier], f"{VH}/page_weights.{'laugh' if pose == 'laugh' else 'rest'}.{tier}.placed.json", f"{LIT}/shares_cull/{pose}.{tier}.fitted.npz"] + (["asthestill"] if pose == "laugh" else [])
        exec(HEAD, ns); s.K, s.tid, s.zf = ns["draw"](13.3, S, box)[:3]; s.T, s.kind, s.R, s.Pw, s.Z, s.eye = ns["T"], ns["kind"], ns["R"], ns["Pw"], ns["Z"], ns["eye"]; v, r, u = ns["v"], ns["r"], ns["u"]; t = math.tan(math.radians(13.3) / 2)
        s.X = (v @ r / s.Z / (t * 1280 / 720) + 1) / 2 * 1280 * S - x0 * S; s.Y = (1 - v @ u / s.Z / t) / 2 * 720 * S - y0 * S
        s.sh = np.stack([(s.K == k).reshape(s.K.shape[0] // S, S, s.K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2); s.C, s.ctype = colours(FILES[tier])
        s.F = np.asarray(Image.open(f"{LIT}/lmB_{tier[0]}13/vince_{tier}_cam_{'laugh' if pose == 'laugh' else 'aaWidest'}.png").convert("RGB")).astype(float)[box[1]:box[3] + 1, box[0]:box[2] + 1]; s.L = s.F @ np.array([0.2126, 0.7152, 0.0722])
        n = np.cross(s.Pw[s.T[:, 1]] - s.Pw[s.T[:, 0]], s.Pw[s.T[:, 2]] - s.Pw[s.T[:, 0]]); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); c = s.Pw[s.T].mean(1); e = s.eye - c; e /= np.linalg.norm(e, axis=1, keepdims=True); s.face = (n * e).sum(1)
    def cells(s, m, k):  # the cells of kind k inside the px mask m
        M = np.repeat(np.repeat(m, S, 0), S, 1) & (s.K == k); return M
    def tris(s, m, k): return np.unique(s.tid[s.cells(m, k)])
def where(m): ys, xs = np.where(m); return f"x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0}"
def boxmask(shape, xa, xb, ya, yb): m = np.zeros(shape, bool); m[ya - y0:yb - y0 + 1, xa - x0:xb - x0 + 1] = True; return m
def rgb(a): return "[" + ", ".join(f"{x:.0f}" for x in a) + "]"
def mm(R): return f"x {R[:, 0].min():.1f}..{R[:, 0].max():.1f}, y {R[:, 1].min():.1f}..{R[:, 1].max():.1f}, z {R[:, 2].min():.1f}..{R[:, 2].max():.1f} mm"
def p3mark(sh, L):
    lin = sh[:, :, 6] == 16; mark = np.zeros(lin.shape, bool); H, Wd = lin.shape
    for y, x in zip(*np.where(lin)):
        a, b, c, d = max(y - 20, 0), min(y + 21, H), max(x - 20, 0), min(x + 21, Wd); m = lin[a:b, c:d]
        if m.sum() < 100: continue
        ref = np.median(L[a:b, c:d][m]); mark[y, x] = L[y, x] >= 1.5 * ref and L[y, x] - ref >= 6
    return mark
print("cause12.py (WORDS_c12.md): four cuts; close 13.3 degrees, px x 300..980, y 330..719; the base tree's stills; no fit, no draw, no bar")
print("==== (A) THE LAUGH'S PEAK: the bright px in the lining, cut by the part masks")
for tier in ("film", "rough"):
    a = Lay(tier, "laugh"); mark = p3mark(a.sh, a.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; own = {}
    for k in range(7):
        m = a.sh[:, :, k] == 16
        if m.sum() >= 30: own[k] = np.median(a.F[m], 0)
    print(f"-- {tier}: bright px {int(mark.sum())} in {n} groups; each part's own px, middle red, green, blue: " + "; ".join(f"{KN[k]} {rgb(c)}" for k, c in own.items()))
    order = np.argsort(-sz) + 1; small = np.zeros(mark.shape, bool)
    for gi, k in enumerate(order):
        m = lab == k
        if gi >= 6: small |= m; continue
        ring = ndi.binary_dilation(m, structure=E8, iterations=2) & ~m; rk = np.bincount(a.sh[ring].argmax(1), minlength=8); c = a.F[m].mean(0); near = min(own, key=lambda q: np.linalg.norm(own[q] - c)); tr = a.tris(m, 6)
        byk = a.sh[m].sum(0) / 16.0; rows = np.unique(a.T[tr])
        print(f"group {gi + 1}: {int(m.sum())} px at {where(m)}; cells by the lay: " + ", ".join(f"{KN[q]} {byk[q]:.1f} px" for q in range(8) if byk[q] > 0) + f"; the ring 2 px around ({int(ring.sum())} px) by greatest kind: " + ", ".join(f"{KN[q]} {rk[q]}" for q in range(8) if rk[q]) +
              f"; mean colour {rgb(c)} (luminance {a.L[m].min():.0f}..{a.L[m].max():.0f}); nearest part by colour: {KN[near]} (off {np.linalg.norm(own[near] - c):.0f}; the lining's own off {np.linalg.norm(own[6] - c):.0f}); the lining's triangles under it {len(tr)}, rows {len(rows)}, at rest {mm(a.R[rows])}, stored colour middle {rgb(np.median(a.C[rows], 0))}, facing the eye {np.median(a.face[tr]):.2f}")
        print(f"   NAME by the cut: lining by the lay{' and by colour' if near == 6 else ', nearest ' + KN[near] + ' by colour: the two pull apart, UNKNOWN by the cut'}")
    if small.any():
        c = a.F[small].mean(0); near = min(own, key=lambda q: np.linalg.norm(own[q] - c)); print(f"the other {n - 6} groups together: {int(small.sum())} px, {where(small)}; mean colour {rgb(c)}; nearest part by colour: {KN[near]}")
print("==== (B) THE WIDEST SPEECH, rough: the lower row's two grey patches")
a = Lay("rough", "wide"); low = a.sh[:, :, 3] >= 1; lab, n = ndi.label(low, structure=E8); sz = np.bincount(lab.ravel())[1:]; main = 1 + int(sz.argmax()); trm = a.tris(lab == main, 3); rowm = np.unique(a.T[trm])
print(f"the lower teeth: px with a cell {int(low.sum())} in {n} groups; the main row {int(sz.max())} px, its triangles seen {len(trm)}, their rows {len(rowm)}, stored colour middle {rgb(np.median(a.C[rowm], 0))} (COLOR_0's type {a.ctype}); all triangles of the lower teeth in the file {int((a.kind == 3).sum())}")
for k in [q for q in np.argsort(-sz) + 1 if q != main]:
    m = lab == k; tr = a.tris(m, 3); rows = np.unique(a.T[tr]); sharedrows = np.isin(rows, rowm); ring = ndi.binary_dilation(m, structure=E8, iterations=2) & ~m; rk = np.bincount(a.sh[ring].argmax(1), minlength=8)
    print(f"patch: {int(m.sum())} px ({a.sh[:, :, 3][m].sum() / 16:.1f} in area) at {where(m)}; luminance {a.L[m].min():.0f}..{a.L[m].max():.0f}, mean colour {rgb(a.F[m].mean(0))}; triangles {len(tr)}: {tr.tolist()}; rows {len(rows)}: {rows.tolist()}; at rest {mm(a.R[rows])}; stored colour of each row: " + "; ".join(rgb(a.C[i]) for i in rows) +
          f"; rows that are also rows of a triangle seen in the main row: {int(sharedrows.sum())} of {len(rows)}; the patch's triangles facing the eye {np.median(a.face[tr]):.2f}; the ring 2 px around by greatest kind: " + ", ".join(f"{KN[q]} {rk[q]}" for q in range(8) if rk[q]))
print("==== (C) THE WIDEST SPEECH: the pale patch on film (x 737..752, y 429..452), and the same px on rough")
for tier in ("film", "rough"):
    a = a if tier == "rough" else Lay("film", "wide"); fl = a if tier == "film" else fl
    if tier == "film":
        mark = p3mark(a.sh, a.L); lab, n = ndi.label(mark, structure=E8); sz = np.bincount(lab.ravel())[1:]; patch = lab == 1 + int(sz.argmax())
    lin = a.sh[:, :, 6] == 16; sur = ndi.binary_dilation(patch, structure=E8, iterations=20) & ~patch & lin; pm = patch & (a.sh[:, :, 6] >= 1)
    tr = a.tris(patch, 6); ts = a.tris(sur, 6); ts = ts[~np.isin(ts, tr)]; rows = np.unique(a.T[tr]); rs = np.unique(a.T[ts]); rs = rs[~np.isin(rs, rows)]
    print(f"-- {tier}: the patch {int(patch.sum())} px at {where(patch)}; its px by the lay: " + ", ".join(f"{KN[q]} {a.sh[patch][:, q].sum() / 16:.1f} px" for q in range(8) if a.sh[patch][:, q].sum()) + f"; luminance middle {np.median(a.L[patch]):.1f} against the surround's all-lining px {np.median(a.L[sur]):.1f} ({int(sur.sum())} px); mean colour {rgb(a.F[patch].mean(0))} against {rgb(a.F[sur].mean(0))}")
    if len(tr): print(f"   the lining's triangles under it {len(tr)}, rows {len(rows)} ({rows.min()}..{rows.max()}), at rest {mm(a.R[rows])}; stored colour middle {rgb(np.median(a.C[rows], 0))} (least {rgb(a.C[rows].min(0))}, greatest {rgb(a.C[rows].max(0))}) against the surround's {len(rs)} rows' middle {rgb(np.median(a.C[rs], 0))} (least {rgb(a.C[rs].min(0))}, greatest {rgb(a.C[rs].max(0))}); facing the eye: the patch's middle {np.median(a.face[tr]):.2f} ({a.face[tr].min():.2f}..{a.face[tr].max():.2f}), the surround's {np.median(a.face[ts]):.2f}; depth from the eye: the patch {np.median(a.zf[a.cells(patch, 6)]) * 1000:.1f} mm, the surround {np.median(a.zf[a.cells(sur, 6)]) * 1000:.1f} mm")
print("==== (D) THE WIDEST SPEECH, film: the nick (x 650..651, y 502..506)")
a = fl; nick = boxmask(a.L.shape, 650, 651, 502, 506); cl = a.cells(nick, 6); side = ndi.binary_dilation(nick, structure=E8, iterations=1) & ~nick; ct = a.cells(side, 5); trl = np.unique(a.tid[cl]); rowsl = np.unique(a.T[trl])
print(f"the nick's px by the lay: " + ", ".join(f"{KN[q]} {a.sh[nick][:, q].sum() / 16:.1f} px" for q in range(8) if a.sh[nick][:, q].sum()) + f"; the lining's cells there {int(cl.sum())}: depth from the eye {a.zf[cl].min() * 1000:.1f}..{a.zf[cl].max() * 1000:.1f} mm (middle {np.median(a.zf[cl]) * 1000:.1f}); the tongue's cells in the px beside {int(ct.sum())}: depth {a.zf[ct].min() * 1000:.1f}..{a.zf[ct].max() * 1000:.1f} mm (middle {np.median(a.zf[ct]) * 1000:.1f}); the lining's triangles there {len(trl)}, rows at rest {mm(a.R[rowsl])}")
tt = a.T[a.kind == 5]; key = np.round(a.Pw * 1e6).astype(np.int64); _, weld = np.unique(key, axis=0, return_inverse=True); weld = weld.ravel(); ed = {}
for t3 in tt:
    for i, j in ((0, 1), (1, 2), (2, 0)):
        e = (min(weld[t3[i]], weld[t3[j]]), max(weld[t3[i]], weld[t3[j]])); ed.setdefault(e, []).append((t3[i], t3[j]))
opn = [v[0] for v in ed.values() if len(v) == 1]; near = 0; xa, xb, ya, yb = (650 - 2 - x0) * S, (651 + 3 - x0) * S, (502 - 2 - y0) * S, (506 + 3 - y0) * S; nr = []
for i, j in opn:
    ts_ = np.linspace(0, 1, 41); px_ = a.X[i] + ts_ * (a.X[j] - a.X[i]); py_ = a.Y[i] + ts_ * (a.Y[j] - a.Y[i])
    if ((px_ >= xa) & (px_ <= xb) & (py_ >= ya) & (py_ <= yb)).any(): near += 1; nr.append((int(i), int(j)))
print(f"the tongue's own mesh: triangles {len(tt)}, edges {len(ed)}, open edges (held by one triangle, points at one place counted once) {len(opn)}; open edges that cross within 2 px of the nick: {near} {nr[:8]}")
if near:
    rr = np.unique(np.array(nr).ravel()); print(f"   those edges' rows at rest {mm(a.R[rr])}; depth from the eye {a.Z[rr].min() * 1000:.1f}..{a.Z[rr].max() * 1000:.1f} mm")
