#!/usr/bin/env python3
"""upper_lip_red_4_sum.py sum            (the forecast sum and bar S2: no head file written)
upper_lip_red_4_sum.py make <depth>   (THE ONE MAKE of step two: the two head files into /tmp/vh/four/make, on no line)
Run from the clone, PYTHONDONTWRITEBYTECODE=1. The upper lip's red, fourth form (lead's B5916 (2)); bars
scratch/upper_lip_red_4.bars.txt (8937dde9), U1 to U10 (88113c80), V1 to V8 (89b7e8da), none reworded. A SUM DECIDES NOTHING.

THE FIELD, written before any number of it is read. Per tier, on the skin's colour picture (his_colour), a texel is ASKED when
 (a) its centre lies in a triangle of the head's skin of which NO corner is named behind the lips by the file and every corner
     is of the upper lip: it goes with the jaw by less than half (its fall at jawOpen 1 is less than half the greatest fall of
     any point), stands at rest no more than 40 mm from the middle and at z 40 mm or more;
 (b) weight = sideways (the third form's fall-off by the texel's rest place: 1 to 23 mm, straight to 0 at 31 mm) times upward
     (by the texel's row at the page's rest from seat1: 0 above the row 3.5 px over the lips' line's row, a smooth step to 1 at
     2.75 px over it, 1 below: the upper border; V4 lets nothing differ more than 4 px over the line's row) times a rim (0 at a
     texel that may not change, rising straight to 1 over 6 texels);
 (c) what may not change: a 16 by 16 block of the picture is changed only if neither it nor the 2 texels around it hold a
     texel that any OTHER triangle of the head reads (skin behind the lips for V7 and U6, the lower lip for U4, the skin above for
     V4, every other part) or a texel of (a) that stands above the row 3.5 px over the line's row. So no texel another triangle
     reads changes at all: the tool counts them after the writing and the count must be 0.
 A texel's G and B are multiplied by (255 - depth * weight) / 255; R is kept. Depths read: 83, 70, 57 (83 is S1's deepest).
 The writing is step one's (upper_lip_red_4_bytes.py: the change's DCT added to the stored numbers, 4 rounds, jpeglib 1.0.2).
THE FORECAST: line_dark_sum.py's rasters of the page's own reads (rest from seat1; the laugh by the 13.3 degree camera), each
 cell's texel taken from the written picture in place of the placed one, a px carried in linear light by the ratio of its
 cells' colour without light after to before; then the bars' own readers (upper_lip_red_row.py, lips_line_rest.py) and the
 third sum's V rules, copied word for word. The stills are today's placed pair's (film 4bcaaff2: drawB's; rough b8de1b3f). The
 rasters' pose files (/tmp/vh/pw) were read from the page under the film before today's; the sum says so and decides nothing.
 The sum takes each cell's nearest texel; the page blends texels (its smaller copies of the picture): NOT in the sum.
WHICH DEPTH THE MAKE TAKES, written before the run: the deepest of 83, 70, 57 at which the sum reads U1 to U4 MET on both tiers
 and film's first line no less than 0.583; if there is none, the depth with the fewest of U1 to U4 NOT MET over both tiers, the
 deepest at a tie. If U1 to U3 at rest read NOT MET by the sum at every depth, V7's own sentence holds (89b7e8da: "If the sum
 shows that this breaks U1 to U3 at rest, I mail the lead the sum's numbers before any make and reword nothing")."""
# ADDED after the first run read 0 texels asked (Report 195): the switch FOUR_BLOCKS_WHOLE=1 lifts (c): every block under an asked
# texel is written whole, the weights as (a) and (b) give them (the rim counted from the texels another triangle reads and from
# the texels above the border's row). Then texels outside the field move by the block's writing; the tool counts them and no
# longer stops on them. With the switch the tool makes NOTHING ('make' refuses): a sum for the lead, no more.
import sys, io, json, contextlib, subprocess, os, struct, hashlib, shutil, functools, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.fft import dctn
sys.path.insert(0, "/dev/shm/vh/pylib"); import jpeglib
print = functools.partial(print, flush=True)
MODE = sys.argv[1]; assert MODE in ("sum", "make"); LIFT = os.environ.get("FOUR_BLOCKS_WHOLE") == "1"; assert not (LIFT and MODE == "make"), "no make with (c) lifted"; DEPTHS = [83, 70, 57] if MODE == "sum" else [int(sys.argv[2])]
BOUND = 10000000; ROUNDS = 4; RIM = 6.0; AROUND = 2; OUT = "/tmp/vh/four"; tmp = "/dev/shm/vh/four"; os.makedirs(tmp, exist_ok=True); os.makedirs(OUT + "/w", exist_ok=True)
sh = lambda *a: subprocess.run(a, capture_output=True, text=True).stdout.strip(); blob = lambda b: hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest(); pad = lambda n: n + (-n % 4)
print("(c) LIFTED by FOUR_BLOCKS_WHOLE=1: blocks written whole; NO MAKE" if LIFT else "(c) in force"); print("upper_lip_red_4_sum.py %s %s | clone at %s, status lines %d | jpeglib %s" % (MODE, DEPTHS, sh("git", "rev-parse", "HEAD"), len([l for l in sh("git", "status", "--short").splitlines() if l]), jpeglib.__version__))
SRC = open("/tmp/vh/linedark/line_dark_sum.py").read(); ns = {}
with contextlib.redirect_stdout(io.StringIO()): exec(SRC[SRC.index("import sys, io, json"):SRC.index("# the sum's own error")], ns)
D = ns["D"]; LY = {"film": 366, "rough": 365}; RB = {"film": (586, 340, 694, 399), "rough": (586, 340, 694, 399)}; LB = (381, 331, 859, 649); BEH = [3, 4, 12]
STILLS = {"film": ("/tmp/vh/lower4/drawB/vince_film_seat_rest.png", "/tmp/vh/lower4/drawB/vince_film_close_laugh.png"), "rough": ("/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png", "/tmp/vh/normals/draw1_rough_placed/vince_rough_close_laugh.png")}
for t in STILLS:
    D[t]["W"] = np.asarray(Image.open(STILLS[t][0]).convert("RGB")); D[t]["LS"] = np.asarray(Image.open(STILLS[t][1]).convert("RGB")).astype(float)
    print("   %s stills: rest %s sha256 %s | laugh %s sha256 %s" % (t, STILLS[t][0], hashlib.sha256(open(STILLS[t][0], "rb").read()).hexdigest()[:16], STILLS[t][1], hashlib.sha256(open(STILLS[t][1], "rb").read()).hexdigest()[:16]))
lum = lambda v: 0.2126 * v[..., 0] + 0.7152 * v[..., 1] + 0.0722 * v[..., 2]; rg = lambda v: v[..., 0] / np.maximum(v[..., 1], 1)
ycc = lambda d: np.stack([0.299 * d[..., 0] + 0.587 * d[..., 1] + 0.114 * d[..., 2], -0.168735892 * d[..., 0] - 0.331264108 * d[..., 1] + 0.5 * d[..., 2], 0.5 * d[..., 0] - 0.418687589 * d[..., 1] - 0.081312411 * d[..., 2]], -1)
def raster(T, uv, vals, H, W):
    cov = np.zeros((H, W), bool); out = np.zeros((H, W, vals.shape[1]))
    for t in T:
        a, b, c = uv[t]; den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(den) < 1e-12: continue
        xa = max(int(np.floor(min(a[0], b[0], c[0]) - 0.5)), 0); xb = min(int(np.ceil(max(a[0], b[0], c[0]) - 0.5)), W - 1); ya = max(int(np.floor(min(a[1], b[1], c[1]) - 0.5)), 0); yb = min(int(np.ceil(max(a[1], b[1], c[1]) - 0.5)), H - 1)
        if xa > xb or ya > yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        w0 = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / den; w1 = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / den; w2 = 1 - w0 - w1
        m = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9)
        if m.any():
            sub = (slice(ya, yb + 1), slice(xa, xb + 1)); cov[sub][m] = True; out[sub][m] = (w0[..., None] * vals[t[0]] + w1[..., None] * vals[t[1]] + w2[..., None] * vals[t[2]])[m]
    return cov, out
# ---- the third sum's readers, word for word (upper_lip_red_3_sum.py at 22200cdd) ----
def top_class(ns_, x0, y0, x1, y1):
    S = ns_['S']; r0, c0, tid, shows = ns['cells_of'](ns_, x0, y0, x1, y1); H, W = y1 - y0 + 1, x1 - x0 + 1
    sh_ = shows.reshape(H, S, W, S).transpose(0, 2, 1, 3).reshape(H, W, S * S); ok = (tid >= 0).reshape(H, S, W, S).transpose(0, 2, 1, 3).reshape(H, W, S * S)
    front = (np.isin(sh_, [1, 2]) & ok).sum(2); beh = (np.isin(sh_, BEH) & ok).sum(2); oth = ok.sum(2) - front - beh; n = ok.sum(2)
    k = np.full((H, W), -1); m = n > 0; k[m & (front >= beh) & (front >= oth)] = 0; k[m & (beh > front) & (beh >= oth)] = 1; k[m & (oth > front) & (oth > beh)] = 2; return k
def readers(film, rough):
    f = OUT + '/w/film.png'; r = OUT + '/w/rough.png'; Image.fromarray(film).save(f); Image.fromarray(rough).save(r)
    subprocess.run(['python3', '-B', '/tmp/vh/ulrow/upper_lip_red_row.py', f, r, OUT + '/w/u.json', 'sum', 'sum'], capture_output=True); subprocess.run(['python3', '-B', '/tmp/vh/lipline/lips_line_rest.py', f, r, OUT + '/w/r.json', 'sum', 'sum'], capture_output=True)
    u = json.load(open(OUT + '/w/u.json'))['rows']; q = json.load(open(OUT + '/w/r.json'))['rows']; o = {}; n_ = {}
    for n in ('film', 'rough'):
        a = u[n]; b = q[n]; o[n] = 'U1 %d | U2 %.1f | U3 %d and %.1f | U4 %.1f and %d | first line %.3f | second line %.1f | row y %d' % (a['U1_columnsWithNoUpperLipOfThe28'], a['U2_upperLipsMiddlePxHighOverThe28'], a['U3_columnsWithNoUpperLipOfThe11Middle'], a['U3_middlePxHighOverThe11Middle'], a['U4_lowerLipsMiddlePxHighOverThe28'], a['U4_lowerLipsGreatestOverThe28'], b['R1_shareOverThe11MiddleColumns'], b['R2_greatestOverTheMiddleValueOnTheLinesRow'], b['theLinesRowY'])
        n_[n] = dict(U1=a['U1_columnsWithNoUpperLipOfThe28'] <= 4, U2=2.0 <= a['U2_upperLipsMiddlePxHighOverThe28'] <= 4.0, U3=a['U3_columnsWithNoUpperLipOfThe11Middle'] <= 2 and a['U3_middlePxHighOverThe11Middle'] >= 1.0, U4=a['U4_lowerLipsMiddlePxHighOverThe28'] == 1.0 and a['U4_lowerLipsGreatestOverThe28'] <= 9, R1=b['R1_shareOverThe11MiddleColumns'], R2=b['R2_greatestOverTheMiddleValueOnTheLinesRow'])
    return o, n_
def v5rest(img, t):
    ly = LY[t]; lip = img[ly - 3:ly, 624:652].astype(float); sk = img[ly - 10:ly - 5, 624:652].astype(float); return rg(lip).mean() / rg(sk).mean()
def v1rest(img, t):
    ly = LY[t]; a = img[ly - 3:ly].astype(float); m = rg(a[:, 637:648]).mean(); return m / rg(a[:, 624:637]).mean(), m / rg(a[:, 648:652]).mean()
def _ext(L_):
    S_ = L_['S']; return (-(-L_['x0b'] // S_), -(-L_['y0b'] // S_), (L_['x0b'] + L_['tid'].shape[1]) // S_ - 1, (L_['y0b'] + L_['tid'].shape[0]) // S_ - 1)
_e = [_ext(D[t]['L']) for t in ('film', 'rough')]; LB = (max(LB[0], *[e[0] for e in _e]), max(LB[1], *[e[1] for e in _e]), min(LB[2], *[e[2] for e in _e]), min(LB[3], *[e[3] for e in _e]))
KL = {t: top_class(D[t]['L'], *LB) for t in ('film', 'rough')}; BAND = {'film': 12, 'rough': 12}
def laugh_read(t, pic, tag):
    d = D[t]; A = d['LS']; x0, y0, x1, y1 = LB; a = A[y0:y1 + 1, x0:x1 + 1]; b = pic[y0:y1 + 1, x0:x1 + 1].astype(float); k = KL[t]
    dif = (a != b).any(2); red = (b[..., 1] < a[..., 1]) | (b[..., 2] < a[..., 2]); drop = a[..., 1] - b[..., 1]
    v7n = int((red & (k == 1)).sum())
    H, W = k.shape; hts = []; inband = np.zeros((H, W), bool); cols = []
    for x in range(W):
        col = k[:, x]; nz = np.nonzero((col == 1) | (col == 2))[0]
        if not len(nz): continue
        top = nz.min(); yy = top - 1; h = 0
        while yy >= 0 and col[yy] == 0 and drop[yy, x] >= 3: h += 1; yy -= 1
        yy2 = top - 1
        while yy2 >= 0 and col[yy2] == 0 and (top - 1 - yy2) < BAND[t]: inband[yy2, x] = True; yy2 -= 1
        hts.append(h); cols.append(x + x0)
    hts = np.array(hts); off = int((dif & ~inband).sum())
    s = '%s %s | laugh: px that differ %d | V7 px that show skin behind the lips made redder %d | V2 height of the redder px up from the opening, middle %.1f, least %d, greatest %d, over %d columns (x %d..%d), columns with none %d | V6 px that differ outside the band of %d px: %d (of them showing skin %d, behind %d, other %d)' % (t, tag, int(dif.sum()), v7n, np.median(hts) if len(hts) else 0, hts.min() if len(hts) else 0, hts.max() if len(hts) else 0, len(hts), min(cols), max(cols), int((hts == 0).sum()), BAND[t], off, int((dif & ~inband & (k == 0)).sum()), int((dif & ~inband & (k == 1)).sum()), int((dif & ~inband & (k == 2)).sum()))
    return s, drop, inband, v7n, off
# ---- the forecast's carry, by texel ----
def carry_tex(still, r, box, new, Cb):
    x0, y0, x1, y1 = box; gy, gx, tr, B, tex, N = ns['pre'](r, x0, y0, x1, y1); UV = r['UV']; Hh, Ww = r['img'].shape[:2]; uv = (B[:, :, None] * UV[tr]).sum(1)
    ty = np.clip((uv[:, 1] * Hh).astype(int), 0, Hh - 1); tx = np.clip((uv[:, 0] * Ww).astype(int), 0, Ww - 1); col = (B[:, :, None] * (Cb[tr] / 255.0)).sum(1); a0 = tex * col; a1 = ns['lin'](new[ty, tx]) * col
    A0 = np.zeros(N.shape + (3,)); A1 = np.zeros(N.shape + (3,)); np.add.at(A0, (gy, gx), a0); np.add.at(A1, (gy, gx), a1); S2 = r['S'] ** 2
    mean0 = A0 / np.maximum(N, 1)[:, :, None]; den = A0 + (S2 - N)[:, :, None] * mean0; num = A1 + (S2 - N)[:, :, None] * mean0
    ratio = np.where((N[:, :, None] > 0) & (den > 1e-12), num / np.maximum(den, 1e-12), 1.0)
    out = still.astype(float).copy(); out[y0:y1 + 1, x0:x1 + 1] = ns['enc'](ns['lin'](out[y0:y1 + 1, x0:x1 + 1]) * ratio); return np.clip(np.round(out), 0, 255).astype('uint8')
print("today, the placed pair by the readers:", readers(D['film']['W'], D['rough']['W'])[0])
for t in ('film', 'rough'): print("   %s placed | V5 at rest %.4f (the second form's, the bar: film 1.3503, rough 1.2368) | V1 at rest %.3f, %.3f (the copy's greater: 0.968)" % ((t, v5rest(D[t]['W'], t)) + v1rest(D[t]['W'], t)))
W_ = {}; PICS = {}
for t in ("film", "rough"):
    R = D[t]["R"]; T0 = R["T0"]; S = R["S"]; nP = len(R["part"]); part = R["part"]; num = R["num"]; beh = R["behind"]; P0 = R["h"]["P"] * 1000.0; UV = R["UV"]; Jm = R["Jm"]; ly = LY[t]
    f = "public/assets/men/vince-head.%s.glb" % t; raw = open(f, "rb").read(); jl = struct.unpack_from("<I", raw, 12)[0]; G = json.loads(raw[20:20 + jl]); b0 = 20 + jl + 8
    assert json.dumps(G, separators=(",", ":")).encode() == raw[20:20 + jl].rstrip(b" ")
    pr = G["meshes"][[n for n in G["nodes"] if n.get("name") == "head"][0]["mesh"]]["primitives"][0]; ti = G["materials"][pr.get("material", 0)]["pbrMetallicRoughness"]["baseColorTexture"]["index"]; vi = G["images"][G["textures"][ti]["source"]]["bufferView"]; bv = G["bufferViews"][vi]; o0 = b0 + bv.get("byteOffset", 0); pic = raw[o0:o0 + bv["byteLength"]]
    NP = np.asarray(Image.open(io.BytesIO(pic)).convert("RGB")).astype(float); H, Wd = NP.shape[:2]; assert (NP == R["img"]).all()
    Ys = (R["Y"][:nP] + R["y0b"]) / S; jw = Jm[:, 1] / Jm[:, 1].min(); skin = part == num["skin"]; ax = np.abs(P0[:, 0])
    okp = skin & ~beh & (jw < 0.5) & (ax <= 40.0) & (P0[:, 2] >= 40.0); candT = okp[T0].all(1) & (ax[T0].min(1) <= 31.0) & (Ys[T0].max(1) >= ly - 3.5) & (Ys[T0].min(1) <= ly + 8); TA = T0[candT]
    uv = UV * [Wd, H]; vals = np.stack([Ys, P0[:, 0]], 1); cov, out = raster(TA, uv, vals, H, Wd); ys_, xs_ = np.nonzero(cov); bb = (xs_.min() - 40, ys_.min() - 40, xs_.max() + 40, ys_.max() + 40)
    tu = uv[T0]; near = (tu[..., 0].max(1) >= bb[0]) & (tu[..., 0].min(1) <= bb[2]) & (tu[..., 1].max(1) >= bb[1]) & (tu[..., 1].min(1) <= bb[3]) & ~candT
    covo, _ = raster(T0[near], uv, vals[:, :1], H, Wd); covb, _ = raster(T0[near & beh[T0].any(1)], uv, vals[:, :1], H, Wd)
    yscr = out[..., 0]; above = cov & (yscr < ly - 3.5); keep = covo | above; keepd = ndimage.binary_dilation(keep, structure=np.ones((2 * AROUND + 1, 2 * AROUND + 1), bool))
    blocked = keepd.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)); nblocked = int((cov.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)) & blocked).sum()); blocked = blocked & (not LIFT); blockedt = np.repeat(np.repeat(blocked, 16, 0), 16, 1); dist = ndimage.distance_transform_edt(~(blockedt | keep))
    s_ = np.clip((yscr - (ly - 3.5)) / 0.75, 0, 1); up = s_ * s_ * (3 - 2 * s_); fall = np.clip((31.0 - np.abs(out[..., 1])) / 8.0, 0, 1); Wt = np.where(cov & ~blockedt & ~covo & ~above, fall * up * np.clip(dist / RIM, 0, 1), 0.0); Wt[Wt < 0.02] = 0.0
    a3 = 0.5 * np.linalg.norm(np.cross(P0[TA[:, 1]] - P0[TA[:, 0]], P0[TA[:, 2]] - P0[TA[:, 0]]), axis=1).sum(); pxmm = np.median(np.abs(np.diff(Ys[TA], axis=1)).max(1) / np.maximum(np.abs(np.diff(P0[TA][:, :, 1], axis=1)).max(1), 1e-9))
    print("== %s | %s git blob %s, %d B | points %d, behind the lips %d | the field's triangles %d (rest |x| 0..%.1f mm, y %.1f..%.1f, z %.1f..%.1f) | their texels %d, %.1f texels to a mm | of them above the border's row %d, read by another triangle too %d | other triangles reading nearby %d (with a corner behind the lips %d)" % (
        t, f, blob(raw), len(raw), nP, int(beh.sum()), len(TA), ax[TA].max(), P0[TA][..., 1].min(), P0[TA][..., 1].max(), P0[TA][..., 2].min(), P0[TA][..., 2].max(), int(cov.sum()), np.sqrt(cov.sum() / max(a3, 1e-9)), int(above.sum()), int((cov & covo).sum()), int(near.sum()), int((near & beh[T0].any(1)).sum())))
    print("   blocks of 16 by 16 holding a texel of the field's triangles %d | of them not to be changed %d | texels asked (weight 0.02 or more) %d, with weight 0.98 or more %d, in %d blocks | asked texels by the row they stand in at rest from seat1 (row over the line's row: count): %s" % (
        int(cov.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)).sum()), nblocked, int((Wt > 0).sum()), int((Wt >= 0.98).sum()), int((Wt > 0).reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)).sum()),
        ", ".join("%d: %d (of the field's %d)" % (k, int(((Wt > 0) & (np.floor(yscr) == ly + k)).sum()), int((cov & (np.floor(yscr) == ly + k)).sum())) for k in range(-4, 4))))
    open(tmp + "/in.jpg", "wb").write(pic); J = jpeglib.read_dct(tmp + "/in.jpg"); assert J.Y.shape == (H // 8, Wd // 8, 8, 8) and J.Cb.shape == (H // 16, Wd // 16, 8, 8) and list(J.quant_tbl_no) == [0, 1, 1]
    Y0c, Cb0, Cr0 = J.Y.copy(), J.Cb.copy(), J.Cr.copy(); qY, qC = J.qt[0].astype(float), J.qt[1].astype(float)
    def decoded(Yn, Bn, Rn):
        J.Y, J.Cb, J.Cr = Yn, Bn, Rn; J.write_dct(tmp + "/out.jpg"); b_ = open(tmp + "/out.jpg", "rb").read(); return b_, np.asarray(Image.open(io.BytesIO(b_)).convert("RGB")).astype(float)
    def filed(newpic):
        delta = pad(len(newpic)) - pad(bv["byteLength"]); binl = struct.unpack_from("<I", raw, 20 + jl)[0]; b = raw[b0:b0 + binl]; a0 = bv.get("byteOffset", 0); a1 = a0 + pad(bv["byteLength"]); nb = b[:a0] + newpic + b"\0" * (pad(len(newpic)) - len(newpic)) + b[a1:]; G2 = json.loads(raw[20:20 + jl])
        for v in G2["bufferViews"]:
            if v.get("byteOffset", 0) > a0: v["byteOffset"] = v["byteOffset"] + delta
        G2["bufferViews"][vi]["byteLength"] = len(newpic); G2["buffers"][0]["byteLength"] = G2["buffers"][0]["byteLength"] + delta; js = json.dumps(G2, separators=(",", ":")).encode(); js += b" " * (-len(js) % 4); nb += b"\0" * (-len(nb) % 4)
        new = b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(nb)) + struct.pack("<I", len(js)) + b"JSON" + js + struct.pack("<I", len(nb)) + b"BIN\0" + nb; c0 = 20 + len(js) + 8; same = 0
        for k_, (va, vb) in enumerate(zip(G["bufferViews"], G2["bufferViews"])):
            if k_ != vi and raw[b0 + va.get("byteOffset", 0): b0 + va.get("byteOffset", 0) + va["byteLength"]] == new[c0 + vb.get("byteOffset", 0): c0 + vb.get("byteOffset", 0) + vb["byteLength"]]: same += 1
        return new, same, len(G["bufferViews"]) - 1
    assert filed(pic)[0] == raw
    for depth in DEPTHS:
        asked = Wt > 0; WANT = NP.copy(); WANT[..., 1:] = NP[..., 1:] * ((255.0 - depth * Wt) / 255.0)[..., None]
        mcu = asked.reshape(H // 16, 16, Wd // 16, 16).any(axis=(1, 3)); assert not (mcu & blocked).any(); mcut = np.repeat(np.repeat(mcu, 16, 0), 16, 1); ym = np.repeat(np.repeat(mcu, 2, 0), 2, 1)
        FY = Y0c.astype(float) * qY; FB = Cb0.astype(float) * qC; FR = Cr0.astype(float) * qC; NEW = NP.copy(); newpic = pic
        for rnd in range(ROUNDS):
            lack = np.where(mcut[..., None], WANT - NEW, 0.0); d_ = ycc(lack); dc = d_[..., 1:].reshape(H // 2, 2, Wd // 2, 2, 2).mean(axis=(1, 3))
            for br, bc in zip(*np.nonzero(mcu)):
                for a_, b_ in ((0, 0), (0, 1), (1, 0), (1, 1)): FY[2 * br + a_, 2 * bc + b_] += dctn(d_[(2 * br + a_) * 8:(2 * br + a_) * 8 + 8, (2 * bc + b_) * 8:(2 * bc + b_) * 8 + 8, 0], norm="ortho")
                FB[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 0], norm="ortho"); FR[br, bc] += dctn(dc[br * 8:br * 8 + 8, bc * 8:bc * 8 + 8, 1], norm="ortho")
            Yn, Bn, Rn = Y0c.copy(), Cb0.copy(), Cr0.copy(); Yn[ym] = np.rint(FY[ym] / qY).astype(Yn.dtype); Bn[mcu] = np.rint(FB[mcu] / qC).astype(Bn.dtype); Rn[mcu] = np.rint(FR[mcu] / qC).astype(Rn.dtype)
            newpic, NEW = decoded(Yn, Bn, Rn)
        nf, same, nv = filed(newpic); chg = (NEW != NP).any(2); sp = BOUND - len(nf)
        print("   -- %s depth %d | S2: the picture %d B -> %d B (%+d) | the file %d B -> %d B (%+d), git blob %s%s | texels changed %d; of them read by another triangle %d, of the field's above the border's row %d (both must be 0) | asked texels off what was asked %.1f on the mean | %d of %d other views hold the bytes they held" % (
            t, depth, len(pic), len(newpic), len(newpic) - len(pic), len(raw), len(nf), len(nf) - len(raw), blob(nf), (" | film's spare %d B -> %d B %s" % (BOUND - len(raw), sp, "INSIDE" if sp >= 0 else "OVER")) if t == "film" else "", int(chg.sum()), int((chg & covo).sum()), int((chg & above).sum()), float(np.abs(NEW - WANT).max(-1)[asked].mean()), same, nv))
        assert LIFT or (not (chg & covo).any() and not (chg & above).any()); assert same == nv
        if LIFT:
            dl = np.abs(NEW - NP).max(-1); dg = (NEW - NP)[..., 1]; oth = covo & ~covb & mcut
            for nm_, m_ in (("read by a triangle with a corner behind the lips", covb & mcut), ("read by another triangle not behind the lips", oth), ("of the field's triangles above the border's row", above & mcut), ("of the field's triangles with weight 0 otherwise", cov & ~above & ~covo & ~asked & mcut), ("read by no triangle", mcut & ~cov & ~covo)):
                print("        (c) lifted, texels of the written blocks %s: %d | changed %d | greatest change %.0f, mean %.2f | G lower on %d, by %.2f on the mean of all of them" % (nm_, int(m_.sum()), int((chg & m_).sum()), dl[m_].max() if m_.any() else 0, dl[m_].mean() if m_.any() else 0, int((dg[m_] < 0).sum()), -dg[m_].mean() if m_.any() else 0))
        PICS[(t, depth)] = NEW
        if MODE == "make":
            os.makedirs(OUT + "/make", exist_ok=True); p = "%s/make/vince-head.%s.glb" % (OUT, t); open(p, "wb").write(nf); print("   THE MAKE: %s, %d B, git blob %s, sha256 %s" % (p, len(nf), blob(nf), hashlib.sha256(nf).hexdigest()))
for depth in DEPTHS:
    pic = {}; lp = {}
    for t in ("film", "rough"):
        d = D[t]; pic[t] = carry_tex(d["W"], d["R"], RB[t], PICS[(t, depth)], d["Cb"]); lp[t] = carry_tex(d["LS"].astype("uint8"), d["L"], LB, PICS[(t, depth)], d["Cb"])
    o, n_ = readers(pic["film"], pic["rough"]); print("== THE FORECAST at depth %d (a sum; it decides nothing)" % depth); bad = 0
    for t in ("film", "rough"):
        d = D[t]; ly = LY[t]; dW = (d["W"].astype(int) != pic[t].astype(int)).any(2); ys, xs = np.nonzero(dW); nm = [k for k in ("U1", "U2", "U3", "U4") if not n_[t][k]]; bad += len(nm)
        print("   %s rest: %s | U1 to U4 NOT MET by the sum: %s | px that differ %d %s | V4 px more than 4 above the line's row: %d | V5 %.4f | V1 %.3f, %.3f" % ((t, o[t], ", ".join(nm) or "none", len(ys), ("rows y %d..%d, x %d..%d" % (ys.min(), ys.max(), xs.min(), xs.max())) if len(ys) else "", int((ys < ly - 4).sum()), v5rest(pic[t], t)) + v1rest(pic[t], t)))
        print("   " + laugh_read(t, lp[t], "by the sum")[0])
    print("   at depth %d: of U1 to U4 over both tiers NOT MET by the sum: %d | film's first line %.3f (U5: no less than 0.583), rough's %.3f (0.484) | second line film %.1f (56), rough %.1f (13)" % (depth, bad, n_["film"]["R1"], n_["rough"]["R1"], n_["film"]["R2"], n_["rough"]["R2"]))
shutil.rmtree(tmp); shutil.rmtree(OUT + "/w"); print("the pictures in %s deleted%s" % (tmp, "; no head file written" if MODE == "sum" else ""))
