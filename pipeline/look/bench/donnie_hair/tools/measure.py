"""The four measured faults, measured the same way on the sheet's copy and on the render of one 3x pair.

    python3 pipeline/look/bench/donnie_hair/tools/measure.py --renders <folder of render3x.sh> --out <file.json> [--debug <folder>]

Both pictures are the full panels the pair is cut from: the same millimetres to the pixel, the same middle column,
eye lines level (the sheet's panel is cut by the head's own compose_proofs.panel from a copy in /tmp/ref).
Everything is counted in millimetres first and then said in the reader's pixels: front 2 px a mm (eyes' distance
92 mm = 182 to 184 px), side 0.765 mm a px (the sheet's ear 107 x 75 px).

hair = a pixel darker than 140 of 255 whose red stands less than 55 over its blue (clay skin is lighter and redder,
the ground is lighter). What each number is, is written beside it in the output.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
sys.path.insert(0, os.path.join(ROOT, "pipeline/heads/donnie"))
import compose_proofs as cp  # noqa: E402

FRONT_PX_PER_MM = 2.0
SIDE_MM_PER_PX = 0.765


def hair_mask(im):
    a = np.asarray(im.convert("RGB")).astype(float)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    return (lum < 140) & (a[..., 0] - a[..., 2] < 55), lum


class Panel:
    def __init__(self, im, px, eye_row):
        self.im = im; self.px = px; self.eye = eye_row; self.mid = im.width / 2.0
        self.m, self.lum = hair_mask(im)

    def row(self, z):
        return int(round(self.eye - z * self.px))

    def col(self, x):
        return int(round(self.mid + x * self.px))

    def x_of(self, c):
        return (c - self.mid) / self.px

    def z_of(self, r):
        return (self.eye - r) / self.px


def grooves(p, z0=135.0, z1=150.0, x0=-50.0, x1=50.0):
    """dark grooves crossed by a level line across the crown: on each row of the strip the brightness is smoothed over
    0.3 mm, the slow part (smoothed over 2.5 mm) is taken off, and every dip deeper than half the row's own spread
    under both its neighbours' crests is one groove."""
    px = p.px
    lum = np.asarray(p.im.convert("L").filter(ImageFilter.GaussianBlur(0.3 * px))).astype(float)
    slow = np.asarray(p.im.convert("L").filter(ImageFilter.GaussianBlur(2.5 * px))).astype(float)
    hp = lum - slow
    counts = []; gaps = []; depths = []
    for r in range(p.row(z1), p.row(z0), max(1, int(px))):
        s = hp[r, p.col(x0):p.col(x1)]
        if not p.m[r, p.col(x0):p.col(x1)].mean() > 0.9:
            continue
        sd = s.std(); n = 0; i = 1; at = []
        mins = [i for i in range(1, len(s) - 1) if s[i] <= s[i - 1] and s[i] < s[i + 1]]
        for i in mins:
            l = s[max(0, i - int(3 * px)):i].max() if i > 0 else s[i]
            rr = s[i + 1:i + 1 + int(3 * px)].max() if i + 1 < len(s) else s[i]
            if min(l, rr) - s[i] > 0.5 * sd:
                n += 1; at.append(i); depths.append(float(min(l, rr) - s[i]))
        counts.append(n)
        gaps += [float(b - a_) / px for a_, b in zip(at[:-1], at[1:])]
    mm = x1 - x0
    per100 = float(np.mean(counts)) / (mm * FRONT_PX_PER_MM) * 100.0 if counts else None
    return dict(rows=len(counts), groovesAcross100mm=None if not counts else round(float(np.mean(counts)), 1),
                spacingSpread=None if len(gaps) < 3 else round(float(np.std(gaps) / np.mean(gaps)), 2),
                spacingMm=None if len(gaps) < 3 else dict(mean=round(float(np.mean(gaps)), 2), p10=round(float(np.percentile(gaps, 10)), 2), p90=round(float(np.percentile(gaps, 90)), 2)),
                depthSpread=None if len(depths) < 3 else round(float(np.std(depths) / np.mean(depths)), 2),
                spreadNote="spacingSpread: the spread (standard deviation) of the distance from one counted groove to the next on a row, over its mean, all rows together: 0 = evenly spaced. depthSpread: the same for the grooves' depth (dip under the lower of its two crests)",
                per100ReaderPx=None if per100 is None else round(per100, 1), contrast=round(float(hp[p.row(z1):p.row(z0), p.col(x0):p.col(x1)].std()), 1),
                strip=f"z {z0}..{z1} mm over the eye line, x {x0}..{x1} mm; reader px = 2 a mm")


def fringe(p, x_lim=92.0, z_low=58.0, z_top=112.0):
    """the fringe's lower outline: in each column, going up from the forehead (z_low), the first hair pixel. A lock's
    tip is a low point of that outline that stands at least 2.5 mm under the outline on both its sides (two within
    5 mm are one). A tip's
    width is the lock's width 3 mm and 6 mm above the tip (a blade's point is narrow there, a rounded tip wide)."""
    px = p.px
    cols = np.arange(p.col(-x_lim), p.col(x_lim))
    low = np.full(len(cols), np.nan)
    r0, r1 = p.row(z_low), p.row(z_top)
    for k, c in enumerate(cols):
        seg = p.m[r1:r0, c][::-1]
        hit = np.argmax(seg) if seg.any() else -1
        if hit >= 0:
            low[k] = p.z_of(r0 - hit)
    z = np.where(np.isnan(low), z_top, low)
    w = int(1.0 * px)
    zs = np.convolve(z, np.ones(w) / w, mode="same")
    tips = []
    i = 1
    cand = [i for i in range(1, len(zs) - 1) if zs[i] <= zs[i - 1] and zs[i] < zs[i + 1]]
    for i in cand:
        l = zs[:i].max() if i else zs[i]; l = max(zs[max(0, i - int(25 * px)):i + 1])
        rr = max(zs[i:i + int(25 * px)])
        # prominence: walk out on both sides until the outline comes lower than this tip
        j = i
        lm = zs[i]
        while j > 0 and zs[j] >= zs[i]:
            lm = max(lm, zs[j]); j -= 1
        j = i; rm = zs[i]
        while j < len(zs) - 1 and zs[j] >= zs[i]:
            rm = max(rm, zs[j]); j += 1
        if min(lm, rm) - zs[i] >= 2.5:
            if tips and (i - tips[-1]) / px < 5.0:                              # one tip found twice on a flat end
                if zs[i] < zs[tips[-1]]:
                    tips[-1] = i
            else:
                tips.append(i)
    out = []
    for i in tips:
        ws = []
        for up in (3.0, 6.0):
            zt = zs[i] + up
            a = i
            while a > 0 and zs[a] < zt:
                a -= 1
            b = i
            while b < len(zs) - 1 and zs[b] < zt:
                b += 1
            ws.append(round((b - a) / px, 1))
        out.append(dict(xMm=round(p.x_of(cols[i]), 1), zMm=round(float(zs[i]), 1), widthAt3Mm=ws[0], widthAt6Mm=ws[1]))
    return dict(locks=len(out), tips=out, medianTipWidthAt3Mm=round(float(np.median([t["widthAt3Mm"] for t in out])), 1) if out else None,
                medianTipWidthAt6Mm=round(float(np.median([t["widthAt6Mm"] for t in out])), 1) if out else None,
                how="lower outline of the hair over the forehead, |x| under %g mm; a tip stands 2.5 mm or more under the outline on both sides" % x_lim)


def brows(p):
    """each brow: the biggest piece of dark pixels over the eye (z 13..48 mm, |x| 12..78 mm, darker than 112 of 255: the tail's last
    millimetres are outside it, so the length is short of the brow's own) that hangs together; thickness = the
    tallest and the median run of brow pixels down a column; inner end = the thickness 2 mm from the inner end as a
    share of the tallest; innerEndReaches80PercentAfterMm = how far in from the inner end the brow comes to 80% of its thickness
    8 mm in (cut square: about 0; rounded: some millimetres)."""
    px = p.px
    res = {}
    for name, sgn in (("left of the picture", -1), ("right of the picture", 1)):
        c0, c1 = sorted((p.col(sgn * 12.0), p.col(sgn * 78.0)))
        r0, r1 = p.row(48.0), p.row(13.0)
        k_ = int(round(0.5 * px)) * 2 + 1                                       # light strands inside a brow are closed over (1 mm)
        a_ = np.asarray(p.im).astype(float)[r0:r1, c0:c1]
        dark = (p.lum[r0:r1, c0:c1] < 112) & (a_[..., 0] - a_[..., 2] < 55)     # stricter than the hair's: shaded skin beside a brow is not brow
        mi = Image.fromarray((dark * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(k_)).filter(ImageFilter.MinFilter(k_))
        m = np.asarray(mi) > 127
        # keep the biggest piece that hangs together (4-neighbours)
        lab = np.zeros(m.shape, int); n = 0; best = (0, 0)
        for y, x in zip(*np.nonzero(m)):
            if lab[y, x]:
                continue
            n += 1; stack = [(y, x)]; lab[y, x] = n; size = 0
            while stack:
                yy, xx = stack.pop(); size += 1
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    y2, x2 = yy + dy, xx + dx
                    if 0 <= y2 < m.shape[0] and 0 <= x2 < m.shape[1] and m[y2, x2] and not lab[y2, x2]:
                        lab[y2, x2] = n; stack.append((y2, x2))
            if size > best[0]:
                best = (size, n)
        b = lab == best[1]
        th = b.sum(0) / px
        on = np.nonzero(th > 0)[0]
        if len(on) == 0:
            res[name] = None; continue
        inner = on[0] if sgn > 0 else on[-1]
        k = int(inner + sgn * 2.0 * px) if sgn > 0 else int(inner - 2.0 * px)
        length = (on[-1] - on[0]) / px
        # how the inner end is closed: how far in from the end the brow reaches 80% of its thickness 8 mm in
        # (an end cut square reaches it at once; a rounded end takes some millimetres)
        seq = th[inner:] if sgn > 0 else th[:inner + 1][::-1]
        at8 = seq[min(int(8.0 * px), len(seq) - 1)]
        reach = int(np.argmax(seq >= 0.8 * at8)) / px
        res[name] = dict(thickestMm=round(float(th.max()), 1), medianMm=round(float(np.median(th[on])), 1), lengthMm=round(float(length), 1),
                         thickestReaderPx=round(float(th.max()) * FRONT_PX_PER_MM, 1), medianReaderPx=round(float(np.median(th[on])) * FRONT_PX_PER_MM, 1),
                         innerEndShare=round(float(th[k] / th.max()), 2), innerEndReaches80PercentAfterMm=round(float(reach), 1))
    return res


def side(p):
    """crown = the highest row with 5 mm or more of hair in it, over the eye line. fringe = the hair's frontmost pixel in the rows z 62..100 mm
    (the fringe's tips), roll = the same in z 108..130. sideburn = in rows z 8..-34, the first run of hair pixels
    that starts 70 to 150 mm behind the fringe's front: its front edge, its width, and the lowest row that has one."""
    px = p.px
    top = p.row(205.0)                                                        # the pair's own top edge; over it the sheet's panel has its border
    rows = top + np.nonzero(p.m[top:p.row(60.0)].sum(1) > 5 * px)[0]
    crown_z = p.z_of(rows[0])
    crown_x = p.x_of(int(np.median(np.nonzero(p.m[rows[0] + int(2 * px)])[0])))

    def front(z0, z1):
        sub = p.m[p.row(z1):p.row(z0)]
        cols = np.nonzero(sub.any(0))[0]
        return p.x_of(cols[0])
    fr, roll = front(62.0, 100.0), front(108.0, 130.0)
    # the forehead's front: the first pixel that is not the ground, in the rows z 44..56 (skin there in both pictures;
    # the two panels are not laid on one column, so every place front-to-back is said from this)
    a_ = np.asarray(p.im).astype(float)
    bg = np.median(a_[:20, :20].reshape(-1, 3), 0)
    solid = np.abs(a_ - bg).max(2) > 30
    fh = float(np.median([p.x_of(np.nonzero(solid[r])[0][0]) for r in range(p.row(56.0), p.row(44.0))]))
    sb = {}
    foot = None
    for z in range(8, -36, -2):
        r = p.row(float(z))
        a, b = p.col(fr + 70.0), p.col(fr + 150.0)
        seg = p.m[r - 1:r + 2].all(0)
        on = np.nonzero(seg[a:b])[0]
        if len(on) == 0:
            continue
        s = a + on[0]; e = s
        while e < len(seg) - 1 and seg[e]:
            e += 1
        if s == a:          # no skin in front of it: not a lock in front of the ear
            continue
        sb[str(z)] = dict(frontMm=round(p.x_of(s), 1), behindTheFringeFrontMm=round(p.x_of(s) - fr, 1), widthMm=round((e - s) / px, 1))
        foot = z
    back = p.x_of(np.nonzero(p.m[p.row(40.0)])[0][-1])
    for q in sb.values():
        q["behindTheForeheadMm"] = round(q.pop("frontMm") - fh, 1)
    return dict(crownMm=round(float(crown_z), 1), crownSidePx=round(float(crown_z) / SIDE_MM_PER_PX, 1), crownAtMm=round(float(crown_x - fh), 1),
                fringeFrontMm=round(float(fr - fh), 1), rollFrontMm=round(float(roll - fh), 1), backAtZ40Mm=round(float(back - fh), 1),
                sideburnRows=sb, sideburnFootZMm=foot,
                how="heights in mm over the eye line; places front-to-back in mm behind the forehead's front (minus = in front of it); side reader px = 0.765 mm")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--out", required=True); ap.add_argument("--debug", default="")
    ap.add_argument("--sheets", default="/tmp/ref")
    a = ap.parse_args()
    shots = json.load(open(os.path.join(a.renders, "shots3x.json")))
    px = shots["pxPerMm"]
    out = dict(pxPerMm=px, renders=a.renders)
    for view, pn in (("front", "F3_rest"), ("side", "P3_profile")):
        f = os.path.join(a.renders, view + ".png")
        if not os.path.exists(f):
            continue
        v = shots["views"][view]
        rec = json.load(open(os.path.join(a.renders, view + ".json")))
        mine = Panel(Image.open(f).convert("RGB"), px, rec["eyeRow"])
        sheet = Panel(cp.panel(a.sheets, pn, px, v["frameMm"], v["centreMm"][1]).convert("RGB"), px, rec["eyeRow"])
        if a.debug:
            os.makedirs(a.debug, exist_ok=True)
            for nm, pp in (("sheet", sheet), ("mine", mine)):
                Image.fromarray((pp.m * 255).astype(np.uint8)).save(os.path.join(a.debug, f"mask.{view}.{nm}.png"))
        if view == "front":
            out["front"] = dict(grooves=dict(sheet=grooves(sheet), mine=grooves(mine)), fringe=dict(sheet=fringe(sheet), mine=fringe(mine)),
                                brows=dict(sheet=brows(sheet), mine=brows(mine)))
        else:
            s, m = side(sheet), side(mine)
            out["side"] = dict(sheet=s, mine=m, mineLessSheet=dict(
                crownMm=round(m["crownMm"] - s["crownMm"], 1), crownSidePx=round((m["crownMm"] - s["crownMm"]) / SIDE_MM_PER_PX, 1),
                fringeFrontMm=round(m["fringeFrontMm"] - s["fringeFrontMm"], 1), fringeFrontSidePx=round((m["fringeFrontMm"] - s["fringeFrontMm"]) / SIDE_MM_PER_PX, 1),
                rollFrontMm=round(m["rollFrontMm"] - s["rollFrontMm"], 1), note="plus = mine is higher / further back"))
    json.dump(out, open(a.out, "w"), indent=1)
    print(json.dumps(out))


if __name__ == "__main__":
    main()
