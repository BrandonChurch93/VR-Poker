#!/usr/bin/env python3
"""hollow_rule.py <name=picture:still|copy> ... [--look <out jpg>]      (lead's B4885 (2)(a))

ONE rule for the hollow between the lower lip and the chin in a picture of the head from its side, the same words on
the game's side stills (rest, 960 by 960, as chin_sheet.py draws them) and on a COPY of P2's side cut. It draws
nothing with the game, writes no head file and never opens a file inside references/approved.

THE RULE, written before any reading by it:
 1. Skin px. On a still: green under 0.62 of red and red 60 or more. On the copy: not ground (greatest channel less
    least channel under 20 and red over 180), not stick, and red less blue 20 or more.
    Stick px. On a still: red 190 or more and green 0.70 of red or more. On the copy: red 215 or more, green 185 or
    more and red less blue 30 or more.
 2. The outline. In each row of the box (by hand, printed), the first px from the picture's left that begins a run of
    3 skin px. A row whose 3 px left of that px hold a stick px is HIDDEN (the stick lies on the outline there) and
    gives no point.
 3. The bridge. The hull of the outline's points toward the picture's left (the front); of its edges, the one with
    the greatest depth, where an edge's depth is the greatest distance, square to the edge, of an outline point
    between its two ends behind it. Its upper end is the LIP POINT, its lower end the CHIN POINT, the deepest outline
    point the HOLLOW POINT.
 4. The numbers. D = the bridge's length in px; h = that depth in px; THE HOLLOW = h over D. Beside it, not deciding:
    how far the chin point stands behind the lip point across the picture, over D (under 0: before it); the hidden
    rows, and whether a hidden row lies within 3 rows over the lip point (then the lip's true front may lie under the
    stick and D and h are lower bounds: said).
 5. Which stands nearer the copy: the lesser of |hollow less the copy's hollow|. A gap between two readings under
    0.010 is "not told".
"""
import sys, numpy as np
from PIL import Image, ImageDraw
sys.dont_write_bytecode = True
BOX = {"still": (150, 705, 340, 850), "copy": (100, 362, 200, 436)}
def read(f, kind):
    assert "references/approved" not in f; A = np.asarray(Image.open(f).convert("RGB")).astype(float); r, g, b = A[..., 0], A[..., 1], A[..., 2]
    if kind == "still": stick = (r >= 190) & (g >= 0.70 * r); skin = (g < 0.62 * r) & (r >= 60) & ~stick
    else: ground = (A.max(2) - A.min(2) < 20) & (r > 180); stick = (r >= 215) & (g >= 185) & (r - b >= 30); skin = ~ground & ~stick & (r - b >= 20)
    x0, y0, x1, y1 = BOX[kind]; pts = []; hid = []
    for y in range(y0, y1):
        s = skin[y, x0:x1]; run = s[:-2] & s[1:-1] & s[2:]; xs = np.nonzero(run)[0]
        if not len(xs): continue
        x = x0 + int(xs[0])
        if stick[y, max(x - 3, 0):x].any(): hid.append(y); continue
        pts.append((x, y))
    P = np.array(pts, float); H = []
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
    h, D, a, c, q = best; near = [y for y in hid if 0 < a[1] - y <= 3]
    return {"file": f, "kind": kind, "size": A.shape[1::-1], "box": BOX[kind], "rows": len(P), "hidden": hid, "hiddenByLip": near, "lip": a.tolist(), "chin": c.tolist(), "deep": q.tolist(), "h": h, "D": D, "hollow": h / D, "chinBehind": (c[0] - a[0]) / D, "P": P}
if __name__ == "__main__":
    args = sys.argv[1:]; look = None
    if "--look" in args: i = args.index("--look"); look = args[i + 1]; del args[i:i + 2]
    R = {}
    for a in args:
        name, rest = a.split("=", 1); f, kind = rest.rsplit(":", 1); r = read(f, kind); R[name] = r
        print("%s (%s, %d by %d, box x %d to %d, y %d to %d): %d rows read, %d hidden by the stick (rows %s)%s; lip point x %d, y %d; chin point x %d, y %d; hollow point x %d, y %d; D %.1f px, h %.2f px, THE HOLLOW %.3f; the chin point %+.3f D behind the lip point" % (name, kind, r["size"][0], r["size"][1], *r["box"][:1], r["box"][2], r["box"][1], r["box"][3], r["rows"], len(r["hidden"]), ("%d to %d" % (min(r["hidden"]), max(r["hidden"]))) if r["hidden"] else "none", "; a hidden row within 3 rows over the lip point: D and h are lower bounds" if r["hiddenByLip"] else "", *r["lip"], *r["chin"], *r["deep"], r["D"], r["h"], r["hollow"], r["chinBehind"]))
    cp = [n for n in R if R[n]["kind"] == "copy"]
    if cp:
        c0 = R[cp[0]]["hollow"]
        for n in R:
            if R[n]["kind"] == "still": print("%s: |hollow less the copy's| %.3f" % (n, abs(R[n]["hollow"] - c0)))
    if look:
        ims = []
        for n, r in R.items():
            x0, y0, x1, y1 = r["box"]; z = 4 if r["kind"] == "still" else 8; im = Image.open(r["file"]).convert("RGB").crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST); d = ImageDraw.Draw(im)
            for x, y in r["P"]: d.point(((x - x0) * z + z // 2, (y - y0) * z + z // 2), fill=(0, 255, 0))
            t = lambda p: ((p[0] - x0) * z + z // 2, (p[1] - y0) * z + z // 2); d.line([t(r["lip"]), t(r["chin"])], fill=(0, 0, 255)); d.ellipse([t(r["deep"])[0] - 3, t(r["deep"])[1] - 3, t(r["deep"])[0] + 3, t(r["deep"])[1] + 3], outline=(255, 255, 0)); ims.append(im)
        W = Image.new("RGB", (sum(i.width for i in ims), max(i.height for i in ims))); x = 0
        for i in ims: W.paste(i, (x, 0)); x += i.width
        W.save(look, quality=90)
