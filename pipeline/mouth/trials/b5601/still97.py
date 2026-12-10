#!/usr/bin/env python3
"""still97.py (B5601 (5)(d)): BARS_t.md's reads on the lit stills and the rows, on BOTH trees (B = b581e6db, A = the light's 2b6474c1).
(T1) the tongue's FILM row, line 1, on the made file's close still at the widest speech: tintsum2.py's mask (bar4s.py's close lay, 4 x 4 a px) and line.
(T2) the 47 rows on each tree against B5577's read with VT96f on the same tree (/dev/shm/mi/lm/rows.{B,A}.json).
(L1) the px that differ from VT96f's still on the same tree (B5577's lm{B,A}_f13) by more than 2 of 255, inside and outside the mouth's box, close.
With no bar: the same count from the seat; the px that differ by part; the tongue's and the upper teeth's middle luma; the opening's three numbers from
the seat. The picture: each tree's close still at the widest speech, the mouth's box at 1 to 1 (no scaling): VT96f, the made file, the px that differ.
usage: still97.py <made film glb> <out picture>"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
made, outp = sys.argv[1:3]; L = "/dev/shm/mi/lit"; O = "/dev/shm/mi/vt97"; Wl = np.array([0.2126, 0.7152, 0.0722]); box = (300, 330, 980, 719); ok = lambda b: "MET" if b else "NOT MET"
TREE = {"B": "the base tree b581e6db", "A": "the light's tree 2b6474c1"}
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "VT97f", made, "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
S = 4; K = ns["draw"](13.3, S, box)[0]; sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
tg = (sh[:, :, 4] + sh[:, :, 5] + sh[:, :, 6] >= 8) & (sh[:, :, 4:7].argmax(2) == 1); tg96 = np.load("/dev/shm/mi/b5601/tg.vt96f.npy")
print(f"the tongue by part on the made file's lay: {int(tg.sum())} px; px where it differs from VT96f's mask (tintsum2.py's): {int((tg != tg96).sum())}")
im = lambda lab, p: np.asarray(Image.open(f"{L}/{lab}/vince_film_cam_{p}.png").convert("RGB")).astype(float); crop = lambda F: F[box[1]:box[3] + 1, box[0]:box[2] + 1]
def line1(F):
    rg = F[..., 0] / np.maximum(F[..., 1], 1); num = (F.max(2) - F.min(2)) / np.maximum(F.max(2), 1); m = tg & (rg >= 1.55) & (rg <= 2.60)
    return int(m.sum()), float(np.median(rg[m])), float(np.median(num[m])), float(np.median(num[tg])), int((tg & (rg < 1.55)).sum()), float(np.median(rg[tg]))
t1 = True; cells = {}
for k in "BA":
    W0, W1 = crop(im(f"lm{k}_f13", "aaWidest")), crop(im(f"v97{k}_f13", "aaWidest")); cells[k] = (W0, W1)
    for lab, F in (("VT96f", W0), ("the made file", W1)):
        n, r, nm, n2, lo, rall = line1(F); good = r >= 1.637 and 0.462 <= nm <= 0.694 and n2 <= 0.55
        print(f"(T1) {TREE[k]}, {lab}: line 1 on {n} px, the middle of R over G {r:.4f} (floor 1.637), the number's middle {nm:.4f} (0.462 to 0.694), line 2 by part {n2:.4f} (ceiling 0.55); the tongue's px under 1.55: {lo}; the whole part's middle of R over G {rall:.4f}; the tongue's mean R, G, B {np.round(F[tg].mean(0), 1).tolist()}: {ok(good)}")
        if lab != "VT96f": t1 = t1 and good
print(f"(T1) {ok(t1)} (both trees)")
t2 = True
for k in "BA":
    st = lambda f: {x["fullName"]: x["status"] for q in json.load(open(f))["testResults"] for x in q["assertionResults"]}; a, b = st(f"/dev/shm/mi/lm/rows.{k}.json"), st(f"{O}/rows.{k}.json")
    ch = sorted(n for n in set(a) | set(b) if a.get(n) != b.get(n)); v = list(b.values()); good = len(b) == 47 and not ch; t2 = t2 and good
    print(f"(T2) {TREE[k]}: rows {len(b)}, passed {v.count('passed')}, failed {v.count('failed')} (with VT96f: {list(a.values()).count('passed')} and {list(a.values()).count('failed')}); rows whose state differs: {len(ch)}: {ok(good)}" + "".join(f"\n    {n[:200]}: {a.get(n)} -> {b.get(n)}" for n in ch))
print(f"(T2) {ok(t2)} (both trees)")
l1 = True; NAME = {-1: "nothing of the head", 0: "skin that shows", 1: "skin behind the lips", 2: "upper teeth", 3: "lower teeth", 4: "gums", 5: "tongue", 6: "lining", 7: "hair or brow"}
for k in "BA":
    for p, pn in (("aaWidest", "the widest speech"), ("laugh", "the laugh's peak")):
        for v, vn, bx, bar in (("13", "close", box, True), ("70", "from the seat", (585, 340, 680, 400) if p == "laugh" else (595, 345, 695, 410), False)):
            A0, A1 = im(f"lm{k}_f{v}", p), im(f"v97{k}_f{v}", p); Dd = np.abs(A1 - A0).max(2); inb = np.zeros(Dd.shape, bool); inb[bx[1]:bx[3] + 1, bx[0]:bx[2] + 1] = True; m = Dd > 2; ys, xs = np.nonzero(Dd > 0); dm = (A1 - A0)[m].mean(0) if m.any() else np.zeros(3)
            good = int((m & ~inb).sum()) == 0
            if bar: l1 = l1 and good
            print(f"{'(L1)' if bar else '(no bar)'} {TREE[k]}, {pn}, {vn}, box x {bx[0]}..{bx[2]}, y {bx[1]}..{bx[3]}: px that differ from VT96f's still at all {int((Dd > 0).sum())}, over 2 of 255 {int(m.sum())} (inside the box {int((m & inb).sum())}, outside {int((m & ~inb).sum())})" + (f"; all lie in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {Dd.max():.0f}; mean change on the px over 2: R {dm[0]:+.1f}, G {dm[1]:+.1f}, B {dm[2]:+.1f}" if len(xs) else "") + (f": {ok(good)}" if bar else ""))
print(f"(L1) {ok(l1)} (both trees, close, both poses)")
for k in "BA":
    W0, W1 = cells[k]; Dd = np.abs(W1 - W0).max(2)
    for q in sorted(NAME):
        m = (K == q).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) >= 8
        if not m.any(): continue
        d = (W1 - W0)[m & (Dd > 2)]; lum = lambda F: float(np.median(F[m] @ Wl))
        print(f"(no bar) {TREE[k]}, the widest speech close, by part, {NAME[q]}: {int(m.sum())} px; differ at all {int((Dd[m] > 0).sum())}, over 2 of 255 {int((Dd[m] > 2).sum())}" + (f"; mean change R {d[:, 0].mean():+.1f}, G {d[:, 1].mean():+.1f}, B {d[:, 2].mean():+.1f}; greatest {Dd[m].max():.0f}" if len(d) else "") + f"; middle luma VT96f {lum(W0):.1f}, made {lum(W1):.1f}")
    for p, q, pn in (("laugh", "laugh", "the laugh's peak"), ("aaWidest", "wide", "the widest speech")):
        z = np.load(f"{L}/shares_cull/{q}.film.fitted.npz"); s2 = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; op = s2[:, :, 7] + s2[:, :, 8] + s2[:, :, 9] >= 32; r = []
        for lab in (f"lm{k}_f70", f"v97{k}_f70"):
            v = (im(lab, p) @ Wl)[y0:y1 + 1, x0:x1 + 1][op]; r.append(((v < 35).mean(), (v < 70).mean(), float(np.median(v))))
        print(f"(no bar) {TREE[k]}, {pn}, from the seat, the opening {int(op.sum())} px: share under 35 VT96f {r[0][0]:.4f}, made {r[1][0]:.4f}; share under 70 {r[0][1]:.4f}, {r[1][1]:.4f}; middle luma {r[0][2]:.4f}, {r[1][2]:.4f}")
H, Wd = cells["B"][0].shape[:2]; pad = 22; P = Image.new("RGB", (3 * Wd + 4 * 10, 2 * (H + pad) + 10), (24, 24, 24)); dr = ImageDraw.Draw(P)
for i, k in enumerate("BA"):
    W0, W1 = cells[k]; Dd = np.abs(W1 - W0).max(2); dv = (W1 * 0.35).astype(np.uint8); dv[(Dd > 0) & (Dd <= 2)] = (255, 220, 0); dv[Dd > 2] = (255, 0, 0)
    for j, (F, lab) in enumerate(((W0.astype(np.uint8), "VT96f fa3640d3"), (W1.astype(np.uint8), "the made file VT97f (tongueTint film green x 0.96)"), (dv, "px that differ: red over 2 of 255, yellow 1 to 2"))):
        x = 10 + j * (Wd + 10); y = 10 + i * (H + pad); dr.text((x, y), f"{TREE[k]}; the widest speech, close; {lab}; x 300..980, y 330..719, 1 to 1", fill=(230, 230, 230)); P.paste(Image.fromarray(F), (x, y + pad - 6))
P.save(outp); print(f"the picture: {outp}, {P.size[0]} x {P.size[1]} px, every cell at 1 to 1, no scaling, no filter")
