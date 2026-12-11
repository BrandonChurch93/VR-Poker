#!/usr/bin/env python3
"""wedge_b6379.py (WORDS_b6379.md, pushed before this tool): B6379 (2)(a), the read by file of the two near-black wedges at the corners of
Vince's mouth in read K's five stills (the tip's own rough head cf2fda54). No draw, no build, no fit, no bar; nothing written but this print.
The lay is bar4s.py's own (one side, 8 x 8 cells a px), of the same head file, posed by the page's weights and place of Dec 9
(/dev/shm/mi/vh2/page_weights.laugh.rough.placed.json); (L1) checks the lay against the still. For each px of exactly [0, 0, 0] and each px
under luma 12 in read K's box: the part (the kind with the most of its 64 cells) and which way it faces: the posed triangle's normal in the
room (y over 0 is up), the file's stored NORMAL turned into the room (not moved by the shapes), the cosine to the eye, and the cells where the
back of a skin triangle lies nearer than the nearest front face."""
import sys, os, math, time, hashlib, warnings, numpy as np
from PIL import Image
t0 = time.time(); warnings.simplefilter("ignore")
D = os.path.dirname(os.path.abspath(__file__)); src = open(f"{D}/../b5632/cause12.py").read(); exec(src[:src.index('print("cause12.py')])
GLB = "/dev/shm/mi/b6338k/vince_tip.rough.glb"; PWJ = f"{VH}/page_weights.laugh.rough.placed.json"; S8 = 8; NAMES = ["NONE"] + KN
sha = hashlib.sha256(open(GLB, "rb").read()).hexdigest(); ns = {}
sys.argv = ["bar4s.py", "x", GLB, PWJ, f"{LIT}/shares_cull/laugh.rough.fitted.npz", "asthestill"]; exec(HEAD, ns)
T, kind, Pw, eye, part, g, Mw = ns["T"], ns["kind"], ns["Pw"], ns["eye"], ns["part"], ns["g"], ns["Mw"]
j = g["json"]; nd = [n_ for n_ in j["nodes"] if n_.get("name") == "head"][0]; at = j["meshes"][nd["mesh"]]["primitives"][0]["attributes"]
N = g["acc"](at["NORMAL"]).astype(float); Nw = N @ Mw[:3, :3].T; Nw /= np.maximum(np.linalg.norm(Nw, axis=1, keepdims=True), 1e-12); C, _ = colours(GLB)
gn = np.cross(Pw[T[:, 1]] - Pw[T[:, 0]], Pw[T[:, 2]] - Pw[T[:, 0]]); area = np.linalg.norm(gn, axis=1) / 2 * 1e6; gn /= np.maximum(np.linalg.norm(gn, axis=1, keepdims=True), 1e-12)
cen = Pw[T].mean(1); e = eye - cen; e /= np.linalg.norm(e, axis=1, keepdims=True); cosE = (gn * e).sum(1); sn = Nw[T].sum(1); sn /= np.maximum(np.linalg.norm(sn, axis=1, keepdims=True), 1e-12)
print(f"wedge_b6379.py | the head {GLB}: {os.path.getsize(GLB):,} B, sha256 {sha[:16]}, {len(part):,} rows, {len(T):,} triangles | the weights {PWJ} (the page's of Dec 9; 'points' {ns['d'].get('points')})")
print(f"   the stored NORMAL is the file's at rest turned into the room by the head's place; the posed triangle's normal is of the posed places. Eye {eye.tolist()}.")
found = {}; red = 0; flipsaid = False
def v3(a): return "(" + ", ".join(f"{x:+.2f}" for x in a) + ")"
for ang, lab in ((70, "r70"), (35, "r35"), (30, "r30"), (40, "r40"), (13.3, "r133")):
    p = f"{LIT}/b6338k_{lab}/vince_rough_cam_laugh.png"; A = np.asarray(Image.open(p).convert("RGB")).astype(int); H, W = A.shape[:2]
    ppm = 360 / math.tan(math.radians(ang / 2)) / 1.243; x0, x1, y0, y1 = [int(round(q)) for q in (640 - 0.11 * ppm, 640 + 0.07 * ppm, 360 - 0.04 * ppm, 360 + 0.06 * ppm)]
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H); Hb, Wb = y1 - y0, x1 - x0; B = A[y0:y1, x0:x1]; L = 0.299 * B[..., 0] + 0.587 * B[..., 1] + 0.114 * B[..., 2]
    K, tid, zf, zs, zb = ns["draw"](ang, S8, (x0, y0, x1 - 1, y1 - 1))
    def cells(a): return a.reshape(Hb, S8, Wb, S8).transpose(0, 2, 1, 3).reshape(Hb, Wb, S8 * S8)
    Kc, tc, bk = cells(K), cells(tid), cells(zb < zf); has = tc >= 0; tt = np.where(has, tc, 0); cnt = np.stack([(Kc == k).sum(2) for k in range(-1, 8)], 2); maj = cnt.argmax(2) - 1
    if not flipsaid:
        fs = float((cosE[tt[has]] > 0).mean()); flipsaid = True
        if fs < 0.5: gn = -gn; cosE = -cosE
        print(f"   the lay's front faces whose normal (second row less first, crossed with third less first) looks to the eye: {fs:.3f} of the cells" + ("; so the normal is turned over for every triangle" if fs < 0.5 else ""))
    gy, sy, ce = gn[tt, 1], sn[tt, 1], cosE[tt]; blk = (B == 0).all(2); dark = L < 12; allup = cnt[:, :, 3] == 64; allskin = cnt[:, :, 1] == 64
    xs_ = np.where(allup)[1]; mid = float(np.median(xs_)) if len(xs_) else Wb / 2; left = np.arange(Wb)[None, :] < mid + np.zeros((Hb, 1))
    l1 = float((L[allup] >= 100).mean()) if allup.any() else float("nan")
    print(f"==== {ang} degrees | {p} | the box x {x0} to {x1}, y {y0} to {y1} | px of [0, 0, 0] {int(blk.sum())}; under luma 12 {int(dark.sum())}; the middle of the lay's upper teeth x {mid + x0:.0f}")
    print(f"   (L1) px whose 64 cells are all upper teeth by the lay: {int(allup.sum())}; of them with luma 100 or over in the still: {l1:.3f}" + (f" ({'MET' if l1 >= 0.90 else 'NOT MET'} against 0.90)" if ang in (70, 35) else " (no bar at this angle)") + f"; their median luma {float(np.median(L[allup])) if allup.any() else float('nan'):.0f}; the median luma of the px whose cells are all lining: {float(np.median(L[cnt[:, :, 7] == 64])) if (cnt[:, :, 7] == 64).any() else float('nan'):.0f} ({int((cnt[:, :, 7] == 64).sum())} px)")
    def summ(m, title):
        print(f"   {title}: {int(m.sum())} px; their cells by kind: " + ", ".join(f"{NAMES[k]} {int(cnt[m][:, k].sum())}" for k in np.argsort(-cnt[m].sum(0)) if cnt[m][:, k].sum()))
        for side, sm in (("LEFT of the teeth's middle", m & left), ("RIGHT of the teeth's middle", m & ~left)):
            if not sm.any(): continue
            ys, xs = np.where(sm); print(f"      {side}: {int(sm.sum())} px, x {xs.min() + x0}..{xs.max() + x0}, y {ys.min() + y0}..{ys.max() + y0}")
            for k in np.argsort(-np.bincount(maj[sm] + 1, minlength=9)):
                q = sm & (maj == k - 1)
                if not q.any(): continue
                hq = has[q]; n_ = int(hq.sum())
                if n_ == 0: print(f"         {NAMES[k]}: {int(q.sum())} px; no front face under any of their cells"); continue
                print(f"         {NAMES[k]}: {int(q.sum())} px; cells with a front face {n_} of {int(q.sum()) * 64}; the posed triangle's normal: y mean {gy[q][hq].mean():+.2f}, cells pointing down {float((gy[q][hq] < 0).mean()):.2f}; the stored NORMAL: y mean {sy[q][hq].mean():+.2f}, cells pointing down {float((sy[q][hq] < 0).mean()):.2f}; cosine to the eye: mean {ce[q][hq].mean():.2f}, least {ce[q][hq].min():.2f}; cells with the back of a skin triangle nearer {int(bk[q].sum())}; luma mean {L[q].mean():.1f}")
    summ(blk, "px of exactly [0, 0, 0]"); summ(dark, "px under luma 12")
    ys, xs = np.where(blk)
    for y, x in list(zip(ys, xs))[:30]:
        tl, tn = np.unique(tc[y, x][has[y, x]], return_counts=True); o = np.argsort(-tn)[:2]
        print(f"      ({x + x0}, {y + y0}) " + ", ".join(f"{NAMES[k]} {int(cnt[y, x, k])}" for k in np.argsort(-cnt[y, x]) if cnt[y, x, k]) + " | " + "; ".join(f"triangle {int(tl[i])} ({KN[kind[tl[i]]]}, {int(tn[i])} cells): posed normal {v3(gn[tl[i]])}, stored {v3(sn[tl[i]])}, cosine to the eye {cosE[tl[i]]:.2f}" for i in o))
    if len(ys) > 30: print(f"      ... and {len(ys) - 30} more, in the sums over this list")
    for t, c in zip(*np.unique(tc[blk][has[blk]], return_counts=True)): found.setdefault(int(t), {})[lab] = int(c)
    nr = int((blk & (allskin | allup)).sum()); print(f"   px of [0, 0, 0] whose 64 cells are all showing skin or all upper teeth: {nr}" + (" : RED (over 2, not forecast)" if nr > 2 else "")); red += nr > 2
print(f"==== THE FILE: the triangles under a cell of a px of [0, 0, 0], the 25 with the most cells over the five stills (of {len(found)})")
for t in sorted(found, key=lambda t: -sum(found[t].values()))[:25]:
    r3 = T[t]; print(f"   triangle {t} ({KN[kind[t]]}); cells {found[t]}; rows {r3.tolist()} of parts {part[r3].tolist()}; posed normal {v3(gn[t])}; stored NORMAL of its rows {', '.join(v3(Nw[i]) for i in r3)}; cosine to the eye {cosE[t]:.2f}; area {area[t]:.2f} sq mm; stored colours {', '.join(rgb(C[i]) for i in r3)}")
bykind = {}
for t, d_ in found.items(): bykind[KN[kind[t]]] = bykind.get(KN[kind[t]], 0) + sum(d_.values())
print("   the cells under px of [0, 0, 0] by kind, over the five stills: " + ", ".join(f"{k} {v}" for k, v in sorted(bykind.items(), key=lambda q: -q[1])))
print(f"the read's time {time.time() - t0:.0f} s; reds not forecast: {red}"); sys.exit(3 if red else 0)
