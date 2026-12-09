#!/usr/bin/env python3
"""hollow_rule.py <name=picture:still|copy> ... [--look <out jpg>]      (lead's B4885 (2)(a))

ONE rule for the hollow between the lower lip and the chin in a picture of the head from its side, the same words on
the game's side stills (rest, 960 by 960, as chin_sheet.py draws them) and on a COPY of P2's side cut. It draws
nothing with the game, writes no head file and never opens a file inside references/approved.

THE RULE, written before any reading by it:
 1. Skin px. On a still: green under 0.62 of red and red 60 or more, or red 165 or more and green under 0.69 of red;
    never a stick px. On the copy: not ground (greatest channel less least channel under 20 and red over 180) and not
    stick.
    Stick px. On a still: red 190 or more and green 0.70 of red or more. On the copy: not ground, red 215 or more and
    green 0.80 of red or more.
 2. The outline. In each row of the box (by hand, printed), the first px from the picture's left that begins a run of
    3 skin px. A row with a stick px within 3 px of that px to either side, or whose run begins at the box's own left
    edge, is HIDDEN (the stick lies on the outline there) and gives no point. Five hidden rows or more one under the
    other are a hidden BLOCK: the rows over the lowest block are left out of the bridge (they are the upper lip's).
 3. The bridge. The hull of the outline's points toward the picture's left (the front); of its edges, the one with
    the greatest depth, where an edge's depth is the greatest distance, square to the edge, of an outline point
    between its two ends behind it. Its upper end is the LIP POINT, its lower end the CHIN POINT, the deepest outline
    point the HOLLOW POINT.
 4. The numbers. D = the bridge's length in px; h = that depth in px; THE HOLLOW = h over D. Beside it, not deciding:
    how far the chin point stands behind the lip point across the picture, over D (under 0: before it).
 5. Where a hidden block ends within 3 rows over the lip point, the lip's true front may lie under the stick: the
    reading is the hollow's LOWER end, and a second reading gives its UPPER end: one point more goes into the hull, at
    the block's middle row, as far forward as the foremost outline point in the 8 rows right over the block (the
    lower lip taken to come no farther forward under the stick than the outline over the stick does). The picture's
    hollow is then a range, lower end to upper end, and is said so.
 6. Which stands nearer the copy: a still's distance is 0 inside the copy's range and else the gap to the range's
    nearer end; the lesser distance is nearer. Two stills whose distances differ by under 0.010 are "not told".
MENDED ONCE, before any number of it went into a print or a mail, on the look picture alone (the outline drawn over
each picture): the first writing's skin test took lit skin at the stills' outline for wall (the outline fell inside
the face) and the copy's stick test let the stick's own edge pass as skin; rules 2, 5 and 6 on the hidden block and
the range were written then, because the stick lies over the copy's lower lip's front in 15 rows.
"""
import sys, numpy as np
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
BOX = {"still": (150, 705, 340, 850), "copy": (100, 350, 200, 436)}
def read(f, kind):
    assert "references/approved" not in f; A = np.asarray(Image.open(f).convert("RGB")).astype(float); r, g, b = A[..., 0], A[..., 1], A[..., 2]
    if kind == "still": stick = (r >= 190) & (g >= 0.70 * r); skin = (((g < 0.62 * r) & (r >= 60)) | ((r >= 165) & (g < 0.69 * r))) & ~stick
    else: ground = (A.max(2) - A.min(2) < 20) & (r > 180); stick = ~ground & (r >= 215) & (g >= 0.80 * r); skin = ~ground & ~stick
    x0, y0, x1, y1 = BOX[kind]; pts = []; hid = []
    for y in range(y0, y1):
        s = skin[y, x0:x1]; run = s[:-2] & s[1:-1] & s[2:]; xs = np.nonzero(run)[0]
        if not len(xs): continue
        x = x0 + int(xs[0])
        if stick[y, max(x - 3, 0):x + 4].any() or x == x0: hid.append(y); continue
        pts.append((x, y))
    blocks = []; run = []
    for y in hid + [None]:
        if run and y is not None and y == run[-1] + 1: run.append(y); continue
        if len(run) >= 5: blocks.append((run[0], run[-1]))
        run = [y]
    P0 = np.array(pts, float); P = P0[P0[:, 1] > blocks[-1][1]] if blocks else P0
    def bridge(P):
        H = []
        for p in P:
            while len(H) >= 2:
                a, b2 = H[-2], H[-1]
                if b2[0] >= a[0] + (p[0] - a[0]) * (b2[1] - a[1]) / (p[1] - a[1]): H.pop()
                else: break
            H.append(p)
        best = None
        for a, c in zip(H[:-1], H[1:]):
            k = (P[:, 1] > a[1]) & (P[:, 1] < c[1])
            if not k.any(): continue
            e = c - a; L = np.hypot(*e); d = ((P[k, 0] - a[0]) * e[1] - (P[k, 1] - a[1]) * e[0]) / L; i = int(np.argmax(d))
            if best is None or d[i] > best[0]: best = (float(d[i]), float(L), a, c, P[k][i])
        return best
    h, D, a, c, q = bridge(P); out = {"file": f, "kind": kind, "size": A.shape[1::-1], "box": BOX[kind], "rows": len(P), "hidden": hid, "blocks": blocks, "lip": a.tolist(), "chin": c.tolist(), "deep": q.tolist(), "h": h, "D": D, "hollow": h / D, "chinBehind": (c[0] - a[0]) / D, "P": P, "upper": None}
    if blocks and 0 < a[1] - blocks[-1][1] <= 3:
        over = P0[(P0[:, 1] < blocks[-1][0]) & (P0[:, 1] >= blocks[-1][0] - 8)]
        if len(over):
            extra = np.array([[over[:, 0].min(), (blocks[-1][0] + blocks[-1][1]) // 2]]); h2, D2, a2, c2, q2 = bridge(np.vstack([extra, P])); out["upper"] = {"lip": a2.tolist(), "chin": c2.tolist(), "deep": q2.tolist(), "h": h2, "D": D2, "hollow": h2 / D2, "rowsOver": len(over)}
    return out
if __name__ == "__main__":
    args = sys.argv[1:]; look = None
    if "--look" in args: i = args.index("--look"); look = args[i + 1]; del args[i:i + 2]
    R = {}
    for a in args:
        name, rest = a.split("=", 1); f, kind = rest.rsplit(":", 1); r = read(f, kind); R[name] = r; b = r["box"]
        print("%s (%s, %d by %d, box x %d to %d, y %d to %d): %d rows in the bridge's reading; hidden rows %d%s; lip point x %d, y %d; chin point x %d, y %d; hollow point x %d, y %d; D %.1f px, h %.2f px, THE HOLLOW %.3f; the chin point %+.3f D behind the lip point" % (name, kind, r["size"][0], r["size"][1], b[0], b[2], b[1], b[3], r["rows"], len(r["hidden"]), "".join(", a block rows %d to %d" % k for k in r["blocks"]), *r["lip"], *r["chin"], *r["deep"], r["D"], r["h"], r["hollow"], r["chinBehind"]))
        if r["upper"]: u = r["upper"]; print("   the block ends within 3 rows over the lip point: that reading is the LOWER end; the UPPER end, with the lip point at x %d, y %d (the foremost of %d rows read over the block): chin point x %d, y %d; hollow point x %d, y %d; D %.1f px, h %.2f px, the hollow %.3f; the picture's hollow is the range %.3f to %.3f" % (*u["lip"], u["rowsOver"], *u["chin"], *u["deep"], u["D"], u["h"], u["hollow"], r["hollow"], u["hollow"]))
    cp = [n for n in R if R[n]["kind"] == "copy"]
    if cp:
        c = R[cp[0]]; lo = c["hollow"]; hi = c["upper"]["hollow"] if c["upper"] else lo; dist = {}
        for n in R:
            if R[n]["kind"] == "still": v = R[n]["hollow"]; dist[n] = 0.0 if lo <= v <= hi else min(abs(v - lo), abs(v - hi)); print("%s: hollow %.3f, distance from the copy's range %.3f to %.3f: %.3f" % (n, v, lo, hi, dist[n]))
    if look:
        ims = []
        for n, r in R.items():
            x0, y0, x1, y1 = r["box"]; z = 4 if r["kind"] == "still" else 8; im = Image.open(r["file"]).convert("RGB").crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST); d = ImageDraw.Draw(im)
            for x, y in r["P"]: d.rectangle([(x - x0) * z - 2, (y - y0) * z + z // 2 - 1, (x - x0) * z - 1, (y - y0) * z + z // 2], fill=(0, 255, 0))
            t = lambda p: ((p[0] - x0) * z + z // 2, (p[1] - y0) * z + z // 2); d.line([t(r["lip"]), t(r["chin"])], fill=(0, 0, 255))
            if r["upper"]: d.line([t(r["upper"]["lip"]), t(r["upper"]["chin"])], fill=(255, 0, 255)); d.ellipse([t(r["deep"])[0] - 3, t(r["deep"])[1] - 3, t(r["deep"])[0] + 3, t(r["deep"])[1] + 3], outline=(255, 255, 0)); ims.append(im)
        W = Image.new("RGB", (sum(i.width for i in ims), max(i.height for i in ims))); x = 0
        for i in ims: W.paste(i, (x, 0)); x += i.width
        W.save(look, quality=90)
