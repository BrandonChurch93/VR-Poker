#!/usr/bin/env python3
"""vwidth.py <paint.png> <name=dir of vrow.sh's stills> ...: B3571 (4), Vince's lower row's width over the mouth's width at the laugh, from his face's front.
In the cells (views: env VWVIEWS, default front; vrow.sh's names), from the part mask's still (vince_<tier>_<view>_mask.png: unlit, skin grey, upper row red, lower row green, the tongue yellow, the hollow and gum
their own flat colours): the head's px = those that differ by more than 10 from the plain still's (vince_<tier>_<view>_plain.png; the room, the pick and the collar are the
same px in both); the opening = the joined piece of head px that are not skin grey which holds the most red px; the mouth's width = that piece's width in x; the lower row = the green px inside it; its width = from its first column to its last; also
printed: the columns that hold green, the joined green pieces of 6 px or more (a tooth or a clump each), the row's middle along the mouth's width, the
row's tallest column. In the copy (a /tmp copy of F2, crop 1650,480,1940,648; never the approved file): tooth = saturation under 0.30 and Lum over 110 (the readers' rule;
the pick is more saturated and falls out) inside f2rows.py's box of the mouth (x 60 to 235, y 50 to 125 of the crop), in pieces of 40 px or more that touch
the dark grown by 12 px (the lower row touches the tongue, which lies between it and the dark; the shine on the skin and the wall do not come that near);
dark = Lum under 60, its largest piece; a tooth piece whose middle lies under the middle of the dark in its own columns is the lower row's, the others the
upper row's; the pick's columns from x 195 on are left out of the lower row (f2rows.py's; its lit side reads as tooth; the row's right end lies under
the pick, so the copy's width is a floor); the opening = the dark and the two rows; the mouth's width = its width in x. The cells' rows come from the part mask (the piece's own
triangles, whatever the light) and the copy's from its colours: one rule for the width, two ways to find the rows, said here. Bar (my choice, the cheapest to undo; the lead rules): the copy's own number by this mask, within 20 percent of it. A leading + marks a
kind held to the bar (exit 1 outside). B3630 (1): THE ROW IS HELD BY COLOUR ON THE LIT STILL (what the seat sees): in each cell the copy's own thresholds on the
plain still inside the opening the part mask finds, the copy's sizes scaled by the mouth's width; the by-part line is printed second and holds no row. The joined
pieces of the lower row are printed both ways (B3630 (1) (c)); the copy reads 1 joined piece by its own thresholds, so no bar of 4 blocks is held by this count. The masks are painted to <paint.png> (upper white, lower yellow, the rest of the opening blue) to be looked at."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
paint = sys.argv[1]; kinds = sys.argv[2:]
def stats(op, up, lo):
    xs = np.nonzero(op.any(0))[0]; lx = np.nonzero(lo.any(0))[0]; W = int(xs[-1] - xs[0] + 1)
    if not len(lx): return dict(W=W, w=0, r=0.0, cols=0, pieces=0, mid=None, tall=0, lo=0, up=int(up.sum()))
    l, n = ndi.label(lo); pc = int((ndi.sum(lo, l, range(1, n + 1)) >= 6).sum()); w = int(lx[-1] - lx[0] + 1)
    return dict(W=W, w=w, r=w / W, cols=len(lx), pieces=pc, mid=((lx[0] + lx[-1]) / 2 - xs[0]) / W, tall=int(lo.sum(0).max()), lo=int(lo.sum()), up=int(up.sum()))
def painted(a, op, up, lo, box):
    p = (a * 0.45).astype(np.uint8); p[op] = (30, 40, 110); p[up] = (255, 255, 255); p[lo] = (255, 220, 40); return Image.fromarray(p).crop(box)
def extra(lum, sat, a, opn, up, lo, inop=None):
    """B3660 (2), ty8's four on m227, one count for the copy and the cells (lum, sat, a: the lit picture; opn: the opening; up, lo: the rows; inop: px that may be
    counted as pink, None = any): SAW = the upper row's lower edge (its lowest px in each column): the greatest step between neighbour columns and the RMS off the
    best 2nd-degree curve, each over the mouth's width; STRIP = in the middle 40 percent of the upper row's span, the dark px (Lum under 60) in the 0.05 mouth-widths
    straight above the upper row's top px, median over the columns, over the row's median height there; PINK = px between the dark's lowest px and the lower row's
    top (the opening's foot where no lower row stands in the column) that are not dark (Lum 60 or more), not tooth (saturation 0.30 or more) and red-led
    (R over G and over B), over the opening's px."""
    xs = np.nonzero(opn.any(0))[0]; W = int(xs[-1] - xs[0] + 1); ux = np.nonzero(up.any(0))[0]; out = dict(W=W, step=None, rms=None, strip=None, striph=None, pink=None, pinkpx=0)
    if len(ux) >= 8:
        yb = np.array([np.nonzero(up[:, x])[0].max() for x in ux], float); nb = np.diff(ux) == 1
        out['step'] = float(np.abs(np.diff(yb))[nb].max()) / W if nb.any() else None
        c = np.polyfit(ux - ux.mean(), yb, 2); out['rms'] = float(np.sqrt(np.mean((np.polyval(c, ux - ux.mean()) - yb) ** 2))) / W
        x0, x1 = ux[0] + 0.3 * (ux[-1] - ux[0]), ux[0] + 0.7 * (ux[-1] - ux[0]); runs = []; hs = []
        for x in ux[(ux >= x0) & (ux <= x1)]:
            ys = np.nonzero(up[:, x])[0]; win = max(3, int(round(0.05 * W))); y0 = max(ys.min() - win, 0)  # a first form counted only a run standing straight on the row's top px and read 0 everywhere: 1 to 3 lit px of the piece lie between
            runs.append(int((lum[y0:ys.min(), x] < 60).sum())); hs.append(len(ys))
        if runs: out['strip'] = float(np.median(runs)); out['striph'] = float(np.median(runs)) / max(float(np.median(hs)), 1)
    dk = (lum < 60) & opn; l, n = ndi.label(dk); pink = np.zeros_like(opn)
    if n:
        o = l == (int(np.argmax(ndi.sum(dk, l, range(1, n + 1)))) + 1); ok = (lum >= 60) & (sat >= 0.30) & (a[..., 0] > a[..., 1]) & (a[..., 0] > a[..., 2]) & ~up & ~lo
        if inop is not None: ok &= inop
        for x in xs:
            d = np.nonzero(o[:, x])[0]
            if not len(d): continue
            ly = np.nonzero(lo[:, x])[0]; ly = ly[ly > d.max()]
            if len(ly): y1 = ly.min()
            elif inop is not None: oy = np.nonzero(opn[:, x])[0]; y1 = oy.max() + 1
            else: continue
            pink[d.max() + 1:y1, x] = ok[d.max() + 1:y1, x]
    out['pinkpx'] = int(pink.sum()); out['pink'] = out['pinkpx'] / max(int((opn | pink).sum()), 1); return out
def xline(name, e, mid):
    f = lambda v, p='%.4f': 'none' if v is None else p % v
    return f"{name} MORE: lower row's middle along the mouth {f(mid, '%.3f')}; SAW greatest step {f(e['step'])} of the mouth's width, RMS off the curve {f(e['rms'])}; STRIP of dark on the upper row {f(e['strip'], '%.1f')} px = {f(e['striph'], '%.3f')} of the row's height; PINK between the dark and the lower row {e['pinkpx']} px = {f(e['pink'], '%.3f')} of the opening"
def copy():
    a = np.asarray(Image.open('/tmp/apcopy/F2.png').convert('RGB').crop((1650, 480, 1940, 648))).astype(float); mx = a.max(2); mn = a.min(2); sat = (mx - mn) / np.maximum(mx, 1); lum = a @ [0.299, 0.587, 0.114]
    box = np.zeros(lum.shape, bool); box[50:126, 60:236] = True  # f2rows.py's box of the mouth in the crop (the crop also holds his collar and the wall, pale too)
    dark = lum < 60; l, n = ndi.label(dark); o = l == (int(np.argmax(ndi.sum(dark, l, range(1, n + 1)))) + 1)
    tooth = (sat < 0.30) & (lum > 110) & box; lab, n = ndi.label(tooth); up = np.zeros_like(o); lo = np.zeros_like(o); near = ndi.binary_dilation(o, iterations=12)
    for i in range(1, n + 1):
        m = lab == i; ys, xs = np.nonzero(m)
        if m.sum() < 40 or not (m & near).any(): continue
        cols = o[:, xs.min():xs.max() + 1]; dy = np.nonzero(cols)[0]
        if len(dy) and ys.mean() > dy.mean(): lo |= m
        else: up |= m
    lo[:, 195:] = False; l2, n2 = ndi.label(lo)  # f2rows.py's: the pick's columns from x 195 on are left out of the lower row (its lit side reads as tooth)
    for i in range(1, n2 + 1):
        if (l2 == i).sum() < 40: lo[l2 == i] = False
    op = o | up | lo; return stats(op, up, lo), painted(a, op, up, lo, (0, 0, a.shape[1], a.shape[0])), extra(lum, sat, a, op, up, lo)
def cell(f, fp):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); pl = np.asarray(Image.open(fp).convert('RGB')).astype(float)
    head = np.abs(a - pl).max(2) > 10  # the head is drawn flat in the mask's still; the room, the pick, the collar and the eyes are the same px in both
    up = np.linalg.norm(a - np.array([255., 15., 19.]), axis=2) < 40; grn = np.linalg.norm(a - np.array([156., 221., 86.]), axis=2) < 40
    skin = np.linalg.norm(a - SKIN, axis=2) < SKINR; l, n = ndi.label(head & ~skin); cnt = ndi.sum(up, l, range(1, n + 1)); op = l == (int(np.argmax(cnt)) + 1)
    ys, xs = np.nonzero(op); box = (max(xs.min() - 40, 0), max(ys.min() - 30, 0), min(xs.max() + 40, a.shape[1]), min(ys.max() + 30, a.shape[0]))
    lo = grn & op
    # B3630 (1), by colour on the lit still, the copy's own thresholds (saturation under 0.30 and Lum over 110; dark = Lum under 60, its largest piece), inside the opening
    # the part mask finds (so the pick, the skin's shine and the collar stay out); the copy's sizes go by the mouth's width over the copy's 185 px (pieces of 40 px, the dark
    # grown by 12 px); a tooth piece whose middle lies under the middle of the dark in its own columns is the lower row's (no dark in its columns: under the opening's middle).
    mxp = pl.max(2); mnp = pl.min(2); satp = (mxp - mnp) / np.maximum(mxp, 1); lump = pl @ [0.299, 0.587, 0.114]; k = (xs.max() - xs.min() + 1) / 185.0
    dk = (lump < 60) & op; l3, n3 = ndi.label(dk); o3 = (l3 == (int(np.argmax(ndi.sum(dk, l3, range(1, n3 + 1)))) + 1)) if n3 else np.zeros_like(op)
    tooth = (satp < 0.30) & (lump > 110) & op; lab, n4 = ndi.label(tooth); cu = np.zeros_like(op); cl = np.zeros_like(op); near = ndi.binary_dilation(o3, iterations=max(1, int(round(12 * k)))) if n3 else op
    for i in range(1, n4 + 1):
        m = lab == i; yy, xx = np.nonzero(m)
        if m.sum() < 40 * k * k or not (m & near).any(): continue
        dy = np.nonzero(o3[:, xx.min():xx.max() + 1])[0]
        if not len(dy): dy = np.nonzero(op[:, xx.min():xx.max() + 1])[0]
        if yy.mean() > dy.mean(): cl |= m
        else: cu |= m
    # B3645 (2), the teeth's colour told apart from the width: each row's median saturation and Lum on the lit still under the part mask's own px (rule: the copy's, under 0.30)
    col = dict(su=float(np.median(satp[up & op])) if (up & op).any() else None, sl=float(np.median(satp[lo])) if lo.any() else None, lu=float(np.median(lump[up & op])) if (up & op).any() else None, ll=float(np.median(lump[lo])) if lo.any() else None,
               fu=float((satp[up & op] < 0.30).mean()) if (up & op).any() else None, fl=float(((satp[lo] < 0.30) & (lump[lo] > 110)).mean()) if lo.any() else None)
    sk = head & skin; sk[:max(box[1] - 60, 0)] = False; sk[box[3] + 60:] = False; sk[:, :max(box[0] - 60, 0)] = False; sk[:, box[2] + 60:] = False
    col['lskin'] = float(np.median(lump[up & op]) / np.percentile(lump[sk], 99)) if (up & op).any() and sk.any() else None  # the upper row's Lum over the brightest skin near the mouth (99th percentile)
    ex = extra(lump, satp, pl, op, up & op, cl if cl.any() else lo, op); ex['midc'] = stats(op, cu, cl)['mid']
    return stats(op, up & op, lo), painted(a, op, up & op, lo, box), (int(op.sum()), box), stats(op, cu, cl), painted(pl, np.zeros_like(op), cu, cl, box), int(tooth.sum()), col, ex
SKIN = np.array([float(v) for v in __import__('os').environ.get('VWSKIN', '207,193,193').split(',')]); SKINR = float(__import__('os').environ.get('VWSKINR', '12'))
def line(name, s): return f"{name}: the mouth {s['W']} px wide; the lower row {s['w']} px wide ({s['cols']} columns hold it, {s['pieces']} joined pieces, tallest column {s['tall']} px, {s['lo']} px; upper row {s['up']} px); its middle at {'none' if s['mid'] is None else '%.3f' % s['mid']} of the mouth's width; LOWER ROW'S WIDTH OVER THE MOUTH'S {s['r']:.3f}"
c, refp, cex = copy(); print(line('copy of F2', c)); print(xline('copy of F2', cex, c['mid'])); lo_b, hi_b = 0.8 * c['r'], 1.2 * c['r']; print(f"bar: {lo_b:.3f} to {hi_b:.3f} (the copy's {c['r']:.3f} within 20 percent)"); bad = 0; badc = 0; more = dict(place=0, saw=0, pink=0, strip=0); rows = []
VIEWS = __import__('os').environ.get('VWVIEWS', 'front').split(',')
for t in ('rough', 'film'):
  for v in VIEWS:
    row = []
    for k in kinds:
        name, d = k.split('='); s, p, (n, box), sc, pc, nt, col, ex = cell(f"{d}/vince_{t}_{v}_mask.png", f"{d}/vince_{t}_{v}_plain.png"); ok = lo_b <= sc['r'] <= hi_b; row.append(pc); row.append(p)
        print(line(f"{t} {v} {name.lstrip('+')} BY COLOUR", sc) + f"; tooth-coloured px in the opening {nt}" + ('' if not name.startswith('+') else ('  in the bar' if ok else '  OUTSIDE the bar')))
        print(line(f"{t} {v} {name.lstrip('+')} by part (holds no row)", s) + f"; the opening {n} px, box {tuple(int(q) for q in box)}")
        if name.startswith('+') and not ok: bad += 1
        f3 = lambda v: 'none' if v is None else '%.3f' % v; okc = col['sl'] is not None and col['sl'] < 0.30; oku = col['su'] is not None and col['su'] < 0.30
        print(f"{t} {v} {name.lstrip('+')} TEETH'S COLOUR under the part mask (rule: saturation under 0.30): upper row median saturation {f3(col['su'])} (Lum {f3(col['lu'])}; {f3(col['fu'])} of its px under 0.30){'' if oku else ' OVER'}; lower row median saturation {f3(col['sl'])} (Lum {f3(col['ll'])}; {f3(col['fl'])} of its px pass the copy's tooth rule){'' if okc else ' OVER'}" + ('' if not name.startswith('+') else ('  UPPER ROW in the rule' if oku else '  UPPER ROW OUTSIDE the rule')))
        print(xline(f"{t} {v} {name.lstrip('+')}", ex, ex['midc']) + f"; upper row's Lum over the brightest skin near the mouth {f3(col['lskin'])}")
        if name.startswith('+') and not oku: badc += 1
        if name.startswith('+'):  # B3660 (2): each of ty8's finds is a row only where the base reads outside; bars: the copy's own number within 20 percent (place, pink), at most 1.2 times the copy's (saw, strip)
            bp = ex['midc'] is None or not (0.8 * c['mid'] <= ex['midc'] <= 1.2 * c['mid']); bs = ex['rms'] is None or ex['rms'] > 1.2 * cex['rms'] or ex['step'] > 1.2 * cex['step']
            bk = ex['pink'] is None or not (0.8 * cex['pink'] <= ex['pink'] <= 1.2 * cex['pink']); bd = ex['striph'] is not None and ex['striph'] > max(1.2 * (cex['striph'] or 0), 0.05)
            more['place'] += bp; more['saw'] += bs; more['pink'] += bk; more['strip'] += bd
            print(f"   held: place {'OUTSIDE' if bp else 'in'} ({0.8 * c['mid']:.3f} to {1.2 * c['mid']:.3f}); saw {'OVER' if bs else 'in'} (RMS at most {1.2 * cex['rms']:.4f}, step at most {1.2 * cex['step']:.4f}); pink {'OUTSIDE' if bk else 'in'} ({0.8 * cex['pink']:.3f} to {1.2 * cex['pink']:.3f}); strip {'OVER' if bd else 'in'} (at most 0.05 of the row's height where the copy reads 0)")  # the row is held on the upper row's median (B3645 (2)); the lower row's is printed beside it
    rows.append(row)
CW, CH = 420, 240; Wd = Image.new('RGB', (CW * (2 * len(kinds) + 1), CH * len(rows)), (0, 0, 0))
def fit(p): p = p.copy(); p.thumbnail((CW - 8, CH - 8), Image.LANCZOS); return p
for r, row in enumerate(rows):
    Wd.paste(fit(refp.resize((refp.width * 2, refp.height * 2), Image.LANCZOS)), (4, r * CH + 4))
    for i, p in enumerate(row): Wd.paste(fit(p.resize((p.width * 2, p.height * 2), Image.LANCZOS)), (CW * (i + 1) + 4, r * CH + 4))
Wd.save(paint); print(paint, Wd.size); print(f'ROWS: width by colour {bad} held cells outside; teeth\'s colour {badc}; place {more["place"]}; saw-line {more["saw"]}; pink {more["pink"]}; dark strip {more["strip"]}'); sys.exit(1 if (bad or badc or any(more.values())) else 0)
