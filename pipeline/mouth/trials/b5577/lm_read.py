"""lm_read.py (B5577 (4)): the two carried scratch trials (film VT96f fa3640d3, rough VT95r 27ea6640) over the light's builder's scratch mend.
BEFORE = tree b581e6db, AFTER = tree 2b6474c1 (ee7df22c with 2b6474c1 on agent/world-light-b5554-vince-mouth-crease), chainlm.sh's runs and stills.
(R) the faces' 47 rows with both trial heads in place: passed and failed on each tree, and every row whose state changes.
(P) the px that differ between the two trees' lit draws on the views (film and rough; the laugh's peak and the widest speech; from the seat at 70 degrees
    and close at 13.3 degrees): at all and by more than 2 of 255, inside and outside the mouth's box (close x 300..980, y 330..719; the seat, widest speech
    x 595..695, y 345..410; the seat, laugh x 585..680, y 340..400), where, the greatest, the mean change of R, G, B on the px over 2, and how many are darker
    and lighter in luma by more than 2.
(W) my own lines read on each tree, no bar written here: the opening's three numbers of W1 from the seat (w3.py's read and masks: share under 35, share
    under 70, middle luma), film and rough; and the tongue's row, line 1, on film (still96.py's read: the tongue by part on bar4s.py's close lay, px with R
    over G 1.55 to 2.60, the middle of R over G; the row's floor is 1.637 and stands as it was).
usage: lm_read.py <out picture>"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
L = "/dev/shm/mi/lit"; O = "/dev/shm/mi/lm"; Wl = np.array([0.2126, 0.7152, 0.0722]); out = sys.argv[1]
rb, ra = (json.load(open(f"{O}/rows.{k}.json")) for k in "BA"); st = lambda d: {x["fullName"]: x["status"] for x in d["testResults"][0]["assertionResults"]}; sb, sa = st(rb), st(ra)
for k, d in (("before (b581e6db)", rb), ("after (2b6474c1)", ra)): print(f"(R) {k}: rows {d['numTotalTests']}, passed {d['numPassedTests']}, failed {d['numFailedTests']}, skipped {d.get('numPendingTests', 0)}")
ch = sorted(n for n in set(sb) | set(sa) if sb.get(n) != sa.get(n)); print(f"(R) rows whose state changes between the two trees: {len(ch)}" + "".join(f"\n    {n}: {sb.get(n)} -> {sa.get(n)}" for n in ch))
img = lambda k, tier, v, p: np.asarray(Image.open(f"{L}/lm{k}_{tier[0]}{v}/vince_{tier}_cam_{p}.png").convert("RGB")).astype(float); keep = {}; tot_out = 0
for tier in ("film", "rough"):
    for p, pn in (("laugh", "the laugh's peak"), ("aaWidest", "the widest speech")):
        for v, vn, box in (("70", "from the seat (70 degrees)", (585, 340, 680, 400) if p == "laugh" else (595, 345, 695, 410)), ("13", "close (13.3 degrees)", (300, 330, 980, 719))):
            B, A = img("B", tier, v, p), img("A", tier, v, p); D = np.abs(A - B).max(2); inb = np.zeros(D.shape, bool); inb[box[1]:box[3] + 1, box[0]:box[2] + 1] = True; dl = A @ Wl - B @ Wl; m = D > 2; ys, xs = np.nonzero(D > 0); keep[(tier, p, v)] = (B, A, D)
            tot_out += int((m & ~inb).sum()); dm = (A - B)[m].mean(0) if m.any() else np.zeros(3); mi = m & inb; mo = m & ~inb
            print(f"(P) {tier}, {pn}, {vn}, box x {box[0]}..{box[2]}, y {box[1]}..{box[3]}: px that differ at all {int((D > 0).sum())} (inside the box {int(((D > 0) & inb).sum())}, outside {int(((D > 0) & ~inb).sum())}); by more than 2 of 255: {int(m.sum())} (inside {int(mi.sum())}, outside {int(mo.sum())})"
                  + (f"; all lie in x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}; greatest {D.max():.0f} levels; on the px over 2 the mean change after less before is R {dm[0]:+.1f}, G {dm[1]:+.1f}, B {dm[2]:+.1f}; darker in luma by more than 2 on {int((m & (dl < -2)).sum())} px, lighter on {int((m & (dl > 2)).sum())} px; inside the box the greatest {D[inb].max():.0f}, outside {D[~inb].max():.0f}" if len(xs) else ""))
print(f"(P) px over 2 of 255 outside the mouth's box, the eight views of each tier summed: {tot_out}")
for tier in ("film", "rough"):
    for p, q, pn in (("laugh", "laugh", "the laugh's peak"), ("aaWidest", "wide", "the widest speech")):
        z = np.load(f"{L}/shares_cull/{q}.{tier}.fitted.npz"); sh = z["share"]; x0, y0, x1, y1 = [int(v) for v in z["box"]]; op = sh[:, :, 7] + sh[:, :, 8] + sh[:, :, 9] >= 32; r = []
        for k in (0, 1):
            v = (keep[(tier, p, "70")][k] @ Wl)[y0:y1 + 1, x0:x1 + 1][op]; r.append((len(v), (v < 35).mean(), (v < 70).mean(), float(np.median(v))))
        Dm = keep[(tier, p, "70")][2][y0:y1 + 1, x0:x1 + 1]
        print(f"(W) {tier}, {pn}, from the seat, the opening {r[0][0]} px (the mask's box x {x0}..{x1}, y {y0}..{y1}): share under 35 before {r[0][1]:.4f}, after {r[1][1]:.4f}; share under 70 before {r[0][2]:.4f}, after {r[1][2]:.4f}; middle luma before {r[0][3]:.4f}, after {r[1][3]:.4f}; px of the opening that differ at all {int((Dm[op] > 0).sum())}, over 2 of 255 {int((Dm[op] > 2).sum())}; px of the mask's box off the opening that differ at all {int((Dm[~op] > 0).sum())}, over 2 {int((Dm[~op] > 2).sum())}")
SRC = open("/dev/shm/mi/bar4/bar4s.py").read(); HEAD = SRC[:SRC.index('print(f"==== {label}')]; ns = {}
sys.argv = ["bar4s.py", "VT96f", "/dev/shm/mi/vt96/made/vince-head.film.glb", "/dev/shm/mi/vh2/page_weights.rest.film.placed.json", f"{L}/shares_cull/wide.film.fitted.npz"]; exec(HEAD, ns)
S = 4; box = (300, 330, 980, 719); K = ns["draw"](13.3, S, box)[0]; sh = np.stack([(K == k).reshape(K.shape[0] // S, S, K.shape[1] // S, S).sum((1, 3)) for k in range(8)], 2)
tg = (sh[:, :, 4] + sh[:, :, 5] + sh[:, :, 6] >= 8) & (sh[:, :, 4:7].argmax(2) == 1)
for k, kn in ((0, "before"), (1, "after")):
    F = keep[("film", "aaWidest", "13")][k][box[1]:box[3] + 1, box[0]:box[2] + 1]; rg = F[..., 0] / np.maximum(F[..., 1], 1); m1 = tg & (rg >= 1.55) & (rg <= 2.60)
    print(f"(W) film, the tongue's row, line 1, the widest speech close, {kn}: the tongue by part {int(tg.sum())} px; line 1 on {int(m1.sum())} px, R over G middle {np.median(rg[m1]):.4f}; against the row's floor 1.637: {'MET' if np.median(rg[m1]) >= 1.637 else 'NOT MET'}")
Dt = keep[("film", "aaWidest", "13")][2][box[1]:box[3] + 1, box[0]:box[2] + 1]; print(f"(W) film, px of the tongue by part that differ between the trees at all: {int((Dt[tg] > 0).sum())}; over 2 of 255: {int((Dt[tg] > 2).sum())}")
# the picture: each tier's close views, before, after, and the px that differ (red over 2 of 255, yellow 1..2), x 300..980, y 330..719, 1 to 1 (no scaling, no filter)
cw, chh = 681, 390; W = Image.new("RGB", (cw * 3 + 40, (chh + 22) * 4 + 10), (25, 25, 25)); dr = ImageDraw.Draw(W); y = 5
for tier in ("film", "rough"):
    for p, pn in (("laugh", "laugh's peak"), ("aaWidest", "widest speech")):
        B, A, D = keep[(tier, p, "13")]; mk = np.zeros(D.shape + (3,), np.uint8); mk[D > 0] = (255, 255, 0); mk[D > 2] = (255, 0, 0)
        for i, (im, t) in enumerate(((B, "before b581e6db"), (A, "after 2b6474c1"), (mk, "px that differ: red over 2 of 255, yellow 1..2"))):
            W.paste(Image.fromarray(np.asarray(im).astype(np.uint8)).crop((300, 330, 981, 720)), (10 + i * (cw + 10), y + 16)); dr.text((10 + i * (cw + 10), y + 2), f"{tier}, {pn}, close 13.3 deg, x 300..980, y 330..719, 1 to 1: {t}", fill=(255, 255, 255))
        y += chh + 22
W.save(out); print(f"picture {out}: {W.size[0]} x {W.size[1]} px")
