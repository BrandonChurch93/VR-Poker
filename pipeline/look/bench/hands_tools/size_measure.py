#!/usr/bin/env python3
"""THE HAND'S SIZE AGAINST THE CARD IT HOLDS, FROM A PICTURE (ruling B541, 3).

  python3 pipeline/look/bench/hands_tools/size_measure.py --image <png> --card "x,y x,y x,y x,y"
      --thumb "tipx,tipy basex,basey" [--knuckles "x,y x,y"] [--out <png>] [--json <file>]

A measure the lens cannot move: lengths of the hand over the sides of the card it holds, both read off the same
picture. Give only /tmp copies of approved pictures (rule 3).

--card: four rough corners of the front card, in order round it: top, right, bottom, left (a corner under the hand is
    a guess; the script does not trust it). Each edge is found again by the script: along the rough edge it looks
    +-SEARCH px across for the strongest step in brightness, keeps the steps that agree on one straight line, and
    fits the line. The corners are where the lines cross. An edge with too few agreeing steps is said so and its
    line is laid parallel to the opposite edge through the nearer fitted corner.
    short side = top to right; long side = right to bottom.
--thumb: the thumb's tip and a point back along it. The script takes the skin along that line (by colour), finds the
    tip as the last skin toward the tip's end, the thumb's breadth across the line, and the crease lines as dips of
    brightness across the thumb. The first crease from the tip is the end joint.
--knuckles: two rough ends of the knuckle row, if the picture shows it. Refined to the skin's two edges on that line.
"""
import argparse, json, sys
import numpy as np
from PIL import Image, ImageDraw

SEARCH = 14


def pts(s):
    return [tuple(float(v) for v in p.split(",")) for p in s.split()]


def sample(img, x, y):
    h, w = img.shape[:2]
    x = np.clip(x, 0, w - 1.001); y = np.clip(y, 0, h - 1.001)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
    a = img[y0, x0]; b = img[y0, x0 + 1]; c = img[y0 + 1, x0]; d = img[y0 + 1, x0 + 1]
    if img.ndim == 3:
        fx = fx[..., None]; fy = fy[..., None]
    return a * (1 - fx) * (1 - fy) + b * fx * (1 - fy) + c * (1 - fx) * fy + d * fx * fy


def fit_edge(lum, p, q):
    """The line of the strongest brightness step near the rough edge p to q: (point, direction, kept, of, spread px)."""
    p = np.array(p); q = np.array(q); d = q - p; L = np.linalg.norm(d); d /= L; n = np.array([-d[1], d[0]])
    found = []
    for t in np.linspace(0.15 * L, 0.85 * L, max(12, int(L * 0.7 / 4))):
        c = p + d * t
        off = np.arange(-SEARCH, SEARCH + 1, 0.5)
        prof = sample(lum, c[0] + n[0] * off, c[1] + n[1] * off)
        g = np.abs(np.convolve(prof, [1, 1, 1, 0, -1, -1, -1], mode="same"))
        g[:4] = 0; g[-4:] = 0
        k = int(np.argmax(g))
        if g[k] > 0.12:
            found.append(c + n * off[k])
    found = np.array(found)
    if len(found) < 6:
        return None
    keep = np.ones(len(found), bool)
    for _ in range(6):
        c0 = found[keep].mean(0); u, s, vt = np.linalg.svd(found[keep] - c0); dirn = vt[0]; nn = np.array([-dirn[1], dirn[0]])
        r = (found - c0) @ nn
        new = np.abs(r) < max(1.5, 2.0 * np.std(r[keep]))
        if new.sum() < 6 or (new == keep).all():
            break
        keep = new
    r = (found[keep] - c0) @ nn
    return {"at": c0, "dir": dirn, "kept": int(keep.sum()), "of": int(len(found)), "spreadPx": float(np.std(r)), "pts": found[keep]}


def cross(a, b):
    A = np.array([[a["dir"][0], -b["dir"][0]], [a["dir"][1], -b["dir"][1]]])
    t = np.linalg.solve(A, b["at"] - a["at"])
    return a["at"] + a["dir"] * t[0]


def skin_mask(rgb, ref):
    """The skin by its own colour: pixels whose share of red and green stands near the reference skin's, not dark."""
    tot = np.maximum(rgb.sum(-1), 1e-6)
    cr = rgb[..., 0] / tot; cg = rgb[..., 1] / tot
    rt = max(float(ref.sum()), 1e-6)
    far = np.hypot(cr - ref[0] / rt, cg - ref[1] / rt)
    return (far < 0.045) & (tot > 0.35 * rt) & (tot < 1.8 * rt)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", required=True); ap.add_argument("--card", required=True); ap.add_argument("--thumb", required=True)
    ap.add_argument("--knuckles", default=""); ap.add_argument("--out", default=""); ap.add_argument("--json", default="")
    a = ap.parse_args()
    if "references/approved" in a.image:
        sys.exit("size_measure: give a /tmp copy, never a file inside references/approved")
    im = Image.open(a.image).convert("RGB"); rgb = np.asarray(im, np.float32) / 255.0
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    top, right, bottom, left = pts(a.card)
    names = ["top-right (short)", "right-bottom (long)", "bottom-left (short)", "left-top (long)"]
    rough = [(top, right), (right, bottom), (bottom, left), (left, top)]
    lines = [fit_edge(lum, p, q) for p, q in rough]
    notes = []
    for i, ln in enumerate(lines):
        if ln is None or ln["kept"] < 0.5 * ln["of"] or ln["spreadPx"] > 2.5:
            notes.append(f"edge {names[i]}: not found by its own steps ({'none' if ln is None else str(ln['kept']) + ' of ' + str(ln['of']) + ', spread ' + format(ln['spreadPx'], '.1f') + ' px'}); laid parallel to the opposite edge")
            lines[i] = None
    if lines[0] is None or lines[1] is None:
        sys.exit("size_measure: the two edges the measure stands on (top-right, right-bottom) were not found: " + "; ".join(notes))
    cr = cross(lines[0], lines[1])
    # the far ends: by the neighbouring edge when it was found, else by the rough corner dropped onto the fitted line
    def end(line, other, guess):
        if other is not None:
            return cross(line, other), "where two fitted edges cross"
        g = np.array(guess); return line["at"] + line["dir"] * ((g - line["at"]) @ line["dir"]), "the rough corner dropped onto the fitted edge"
    ct, how_t = end(lines[0], lines[3], top)
    cb, how_b = end(lines[1], lines[2], bottom)
    short = float(np.linalg.norm(ct - cr)); long_ = float(np.linalg.norm(cb - cr))
    ang = float(np.degrees(np.arccos(abs(lines[0]["dir"] @ lines[1]["dir"]))))

    # the thumb
    tip0, base0 = [np.array(p) for p in pts(a.thumb)]
    ax = tip0 - base0; ax /= np.linalg.norm(ax); nx = np.array([-ax[1], ax[0]])
    # the reference skin: the thumb itself, a third of the way back from the rough tip
    rp = tip0 + (base0 - tip0) * 0.33
    ref = np.median(rgb[int(rp[1]) - 4:int(rp[1]) + 5, int(rp[0]) - 4:int(rp[0]) + 5].reshape(-1, 3), axis=0)
    sk = skin_mask(rgb, ref).astype(np.float32)
    # the tip: walk from the rough tip outward and inward along the line; the tip is where skin ends
    ts = np.arange(-60, 61, 0.5)
    on = sample(sk, tip0[0] + ax[0] * ts, tip0[1] + ax[1] * ts) > 0.5
    idx = np.where(on)[0]
    if len(idx) == 0:
        sys.exit("size_measure: no skin near the thumb's rough tip")
    # the last skin of the run that holds the rough tip's inward neighbourhood
    k = idx[idx <= np.searchsorted(ts, 0) + 4]
    k = k[-1] if len(k) else idx[0]
    while k + 1 < len(on) and on[k + 1]:
        k += 1
    tip = tip0 + ax * ts[k]
    # breadth: across the line, the skin's run, at steps back from the tip
    def breadth(at):
        """Across the thumb at a place on its line: each way to where the skin ends, or to the dark fold where the
        thumb lies against the hand (the darkest place of a dip below 0.8 of the middle's brightness)."""
        off = np.arange(-90, 90.5, 0.5); xs_ = at[0] + nx[0] * off; ys_ = at[1] + nx[1] * off
        m = sample(sk, xs_, ys_) > 0.5; lm = sample(lum, xs_, ys_)
        lm = np.convolve(np.pad(lm, 3, mode="edge"), np.ones(7) / 7, mode="valid")
        c = len(off) // 2
        if not m[c]:
            return None
        mid = float(np.median(lm[c - 12:c + 13]))
        def walk(step):
            i = c
            while 0 < i < len(m) - 1 and m[i + step]:
                i += step
                if lm[i] < 0.8 * mid:
                    j = i
                    while 0 < j < len(m) - 1 and m[j + step] and lm[j + step] <= lm[j]: j += step
                    return j
            return i
        return off[walk(-1)], off[walk(1)]
    back = float(np.linalg.norm(tip - base0))
    widths = []
    for s in np.arange(10, back, 2.0):
        b = breadth(tip - ax * s)
        if b: widths.append((s, b[0], b[1]))
    widths = np.array(widths)
    nail = widths[(widths[:, 0] > 0.15 * back) & (widths[:, 0] < 0.45 * back)]
    thumb_breadth = float(np.median(nail[:, 2] - nail[:, 1])) if len(nail) else float("nan")
    # creases: brightness along the thumb, over the middle half of its breadth, less its slow trend
    ss = np.arange(6, back, 0.5); prof = []
    for s in ss:
        b = breadth(tip - ax * s)
        if not b: prof.append(np.nan); continue
        mid = (b[0] + b[1]) / 2; half = (b[1] - b[0]) / 4
        off = np.linspace(mid - half, mid + half, 25); c = tip - ax * s
        prof.append(float(sample(lum, c[0] + nx[0] * off, c[1] + nx[1] * off).mean()))
    prof = np.array(prof); ok = ~np.isnan(prof)
    filled = np.interp(np.arange(len(prof)), np.where(ok)[0], prof[ok])
    win = 61; pad = np.pad(filled, win // 2, mode="edge")
    trend = np.array([np.median(pad[i:i + win]) for i in range(len(filled))])
    dip = filled - trend; sd = float(np.std(dip))
    creases = []
    i = 2
    while i < len(dip) - 2:
        if dip[i] < -max(0.02, 1.6 * sd) and dip[i] == dip[max(0, i - 8):i + 9].min():
            creases.append({"fromTipPx": float(ss[i]), "dip": float(dip[i])}); i += 8
        i += 1
    # the end joint: the first group of crease lines that lies further from the tip than half the thumb's breadth
    # (nearer than that is the nail); lines within half a breadth of each other are one group, and the joint is put
    # at the group's middle
    far_ = [c for c in creases if c["fromTipPx"] > 0.5 * thumb_breadth]
    group = []
    for c in far_:
        if not group or c["fromTipPx"] - group[-1]["fromTipPx"] < 0.5 * thumb_breadth: group.append(c)
        else: break
    joint = {"fromTipPx": (group[0]["fromTipPx"] + group[-1]["fromTipPx"]) / 2, "firstPx": group[0]["fromTipPx"], "lastPx": group[-1]["fromTipPx"], "lines": len(group)} if group else None
    nxt = next((c for c in far_ if group and c["fromTipPx"] > group[-1]["fromTipPx"] + 0.5 * thumb_breadth), None)

    res = {
        "image": a.image, "size": list(im.size),
        "card": {"top": ct.tolist(), "right": cr.tolist(), "bottom": cb.tolist(), "topBy": how_t, "bottomBy": how_b,
                 "shortPx": short, "longPx": long_, "longOverShort": long_ / short, "cornerAngleDeg": ang,
                 "edges": [None if l is None else {"kept": l["kept"], "of": l["of"], "spreadPx": l["spreadPx"]} for l in lines], "notes": notes},
        "thumb": {"tip": tip.tolist(), "breadthPx": thumb_breadth, "breadthOverShort": thumb_breadth / short,
                  "skinReference": [float(v) for v in ref], "creases": creases, "endJoint": joint,
                  "tipToEndJointOverLong": (joint["fromTipPx"] / long_) if joint else None,
                  "tipToEndJointOverLongFirstAndLastLine": [joint["firstPx"] / long_, joint["lastPx"] / long_] if joint else None,
                  "nextCreaseFromTipPx": nxt["fromTipPx"] if nxt else None, "tipToNextCreaseOverLong": (nxt["fromTipPx"] / long_) if nxt else None},
    }
    if a.knuckles:
        k0, k1 = [np.array(p) for p in pts(a.knuckles)]
        d = k1 - k0; L = np.linalg.norm(d); d /= L
        t = np.arange(-40, L + 40.5, 0.5); m = sample(sk, k0[0] + d[0] * t, k0[1] + d[1] * t) > 0.5
        c = int(np.searchsorted(t, L / 2)); lo = c; hi = c
        while lo > 0 and m[lo - 1]: lo -= 1
        while hi < len(m) - 1 and m[hi + 1]: hi += 1
        res["knuckles"] = {"from": (k0 + d * t[lo]).tolist(), "to": (k0 + d * t[hi]).tolist(), "px": float(t[hi] - t[lo]), "overShort": float(t[hi] - t[lo]) / short}
    print(json.dumps(res, indent=1))
    if a.json:
        open(a.json, "w").write(json.dumps(res, indent=1))
    if a.out:
        dr = ImageDraw.Draw(im)
        for l in lines:
            if l is None: continue
            for p in l["pts"]: dr.point((p[0], p[1]), fill=(255, 0, 255))
        for p, q in ((ct, cr), (cr, cb)):
            dr.line([tuple(p), tuple(q)], fill=(0, 255, 255), width=1)
        dr.line([tuple(tip), tuple(tip - ax * back)], fill=(255, 255, 0), width=1)
        for c in creases:
            p = tip - ax * c["fromTipPx"]; dr.line([tuple(p - nx * 30), tuple(p + nx * 30)], fill=(255, 0, 0) if c in group else (0, 0, 255), width=1)
        for s_, lo_, hi_ in widths[::6]:
            p = tip - ax * s_; dr.point(tuple(p + nx * lo_), fill=(0, 255, 0)); dr.point(tuple(p + nx * hi_), fill=(0, 255, 0))
        if a.knuckles:
            dr.line([tuple(res["knuckles"]["from"]), tuple(res["knuckles"]["to"])], fill=(0, 255, 0), width=2)
        xs = [ct[0], cr[0], cb[0], tip[0], base0[0]]; ys = [ct[1], cr[1], cb[1], tip[1], base0[1]]
        box = (int(max(0, min(xs) - 80)), int(max(0, min(ys) - 80)), int(min(im.size[0], max(xs) + 80)), int(min(im.size[1], max(ys) + 80)))
        im.crop(box).save(a.out)


if __name__ == "__main__":
    main()
