#!/usr/bin/env python3
# read2_b7118.py (B7118 (2); WORDS_b7118.md pushed first): by file, no page. The px of part 5 in c1 by b6374's kept paint stills (px_b7035.py's
# own rule), read in the new plain and in the lift still of /dev/shm/mi/b7118/draw. Rows (B0) to (B5). It names no cause.
import re, json, hashlib, numpy as np
from PIL import Image
from scipy import ndimage
O = "/dev/shm/mi/b7118/draw"; d = json.load(open("/dev/shm/mi/b6374/draw/print.json")); c = [x for x in d["cells"] if x["key"] == "c1_seat"][0]
ld = lambda f: np.asarray(Image.open(f).convert("RGB")).astype(int); gm = lambda M: np.minimum(M[..., 1] - M[..., 0], M[..., 1] - M[..., 2])
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()[:16]; lum = lambda A: 0.299 * A[..., 0] + 0.587 * A[..., 1] + 0.114 * A[..., 2]
wall = int(re.search(r"the run: exit \d+ .*, (\d+) s", open("/dev/shm/mi/b7118/stage_d_draw.out").read()).group(1))   # the chain's own wall; the forecast's clock
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
A0 = ld(c["plain"]); H, W = A0.shape[:2]; own = np.zeros((H, W), int)
for k in sorted(c["parts"]):
    rule = (gm(ld(c["parts"][k]["file"])) >= 40) & ~(gm(A0) >= 40); own[rule & (own == 0)] = int(k)
U = own > 0; lab, n = ndimage.label(U, structure=np.ones((3, 3), int)); size = ndimage.sum(U, lab, range(1, n + 1)); Op = lab == int(np.argmax(size)) + 1
ys, xs = np.where(Op); x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1; lin = own == 5
p = json.load(open(f"{O}/print.json")); w = p["w6"][0]; ex = open(f"{O}/exit").read().strip(); lift = [o for o in w["outs"] if "lift" in (o.get("file") or "") or "colour" in o.get("what", "")]
print(f"the run: exit {ex}; seconds {p.get('seconds')}; the cell {w['key']}, px {w['px']}; outs {len(w['outs'])}; left {p.get('left')}")
row("B0", ex == "0" and 264 <= wall <= 285, "exit 0, 264 to 285 s", f"exit {ex}, {wall} s by the chain's wall, {p.get('seconds')} s by the drawer's own clock")
A = ld(w["plain"]); L = lum(A); ll = L[lin]
row("B1", sha(w["plain"]) == sha(c["plain"]) and int(lin.sum()) == 144 and int((ll < 12).sum()) == 128 and int((A[lin] == 0).all(axis=1).sum()) == 2, "the new plain's bytes are b6374's c1 plain's; 144 px, 128 under luma 12, 2 of [0, 0, 0]",
    f"new plain {sha(w['plain'])}, b6374's {sha(c['plain'])}; part 5's px {int(lin.sum())}, under luma 12 {int((ll < 12).sum())}, of [0, 0, 0] {int((A[lin] == 0).all(axis=1).sum())}; luma least {ll.min():.1f}, middle {np.median(ll):.1f}, greatest {ll.max():.1f}; the opening {int(Op.sum())} px, x {x0}..{x1 - 1}, y {y0}..{y1 - 1}")
if not lift or not lift[0].get("file"):
    print(f"NO LIFT STILL: {json.dumps(lift)[:900]}"); raise SystemExit(1)
o = lift[0]; print(f"the lift still's own print: {json.dumps({k: v for k, v in o.items() if k != 'file'})[:1400]}")
row("B2", o.get("theColourIsBack") is True and o.get("pointsSet") == 419 and w["back"].get("sha256") == w["plainSha256"], "theColourIsBack true; 419 points set; the back still has the plain's bytes", f"theColourIsBack {o.get('theColourIsBack')}; points set {o.get('pointsSet')}; the back {str(w['back'].get('sha256'))[:16]}, the plain {w['plainSha256'][:16]}; the lift still's bytes are the plain's: {o.get('theSameBytesAsThePlain')}")
B = ld(o["file"]); LB = lum(B); lb = LB[lin]
row("B3", int((lb < 12).sum()) < 64, "in the lift still fewer than 64 of the 144 px lie under luma 12", f"{int((lb < 12).sum())} of {int(lin.sum())} (the plain: {int((ll < 12).sum())}); luma least {lb.min():.1f}, middle {np.median(lb):.1f}, greatest {lb.max():.1f}; of [0, 0, 0]: {int((B[lin] == 0).all(axis=1).sum())}; px of the 144 whose colour changed: {int((A[lin] != B[lin]).any(axis=1).sum())}; whose luma rose: {int((lb > ll).sum())}, fell: {int((lb < ll).sum())}")
two = [(498, 531), (579, 532)]
row("B4", all(B[y, x].any() for x, y in two), "the 2 px are no longer [0, 0, 0]", "; ".join(f"({x}, {y}) plain {A[y, x].tolist()} -> lift {B[y, x].tolist()}, part by the paint {int(own[y, x])}" for x, y in two))
D = (A != B).any(axis=2); dy, dx = np.where(D); box = np.zeros((H, W), bool); box[max(y0 - 4, 0):min(y1 + 4, H), max(x0 - 4, 0):min(x1 + 4, W)] = True
row("B5", int(D.sum()) > 0 and int((D & ~box).sum()) == 0, "the px that differ lie in the opening; none farther than 4 px outside its box", f"px that differ {int(D.sum())} of {H * W}: in the opening {int((D & Op).sum())}, in the box grown 4 px {int((D & box).sum())}, outside it {int((D & ~box).sum())}" + (f"; x {int(dx.min())}..{int(dx.max())}, y {int(dy.min())}..{int(dy.max())}" if D.any() else "") + f"; by part of the paint (0 none, 1 to 5): {[int((D & (own == k)).sum()) for k in range(6)]}")
blk = (B == 0).all(axis=2) & box; print(f"px of [0, 0, 0] in the opening's box grown 4 px: plain {int(((A == 0).all(axis=2) & box).sum())}, lift {int(blk.sum())}; the lift's: {[(int(a), int(b)) for b, a in zip(*np.where(blk))][:12]}")
dk = lin & (LB < 12); print(f"the px of part 5 still under luma 12 in the lift still (place, plain, lift), first 16: {[((int(a), int(b)), A[b, a].tolist(), B[b, a].tolist()) for b, a in zip(*np.where(dk))][:16]}")
