#!/usr/bin/env python3
"""Measure a front picture of a head, so the big shapes are steered by numbers and not by eye.

  measure_face.py NAME=picture.png[,chin=SHARE] [NAME=picture.png ...] [--out=overlay.png] [--json=numbers.json]

,chin=SHARE sets the chin's row by hand, as a share of the picture's height, for a picture whose clothes
hide the rule below (F1: 0.83, the number in sal.json's frame).

The first picture is the target (F1's rest panel, a copy). For every picture, on the same rules:
 (a) the width of the head's outline as a share of the head's height, at each twentieth of the height,
     crown (0) to chin (1). Measured on the viewer's left half and doubled: the cigar and the smoke are
     on the other side.
 (b) where the features sit, as shares of the height from the crown: brow line, eye line, nose's
     underside, mouth line; and as shares of the head's width at the eye line: the nose's width at the
     wings, the mouth's width (left half doubled), the gap between the inner corners of the eyes.
The head is every pixel of skin or hair colour joined to the middle line; its lower end is where skin ends
on the middle line (collar or stand). Reads pictures only; writes the overlay and the numbers.
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw


def masks(a):
    r, g, b = a[..., 0].astype(float), a[..., 1].astype(float), a[..., 2].astype(float)
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    back = np.median(a[:12, :12].reshape(-1, 3), axis=0).astype(float)          # the backdrop: the top left corner
    fore = np.abs(a.astype(float) - back[None, None]).sum(2) > 45
    purple = b > g * 1.02                                      # suit, tie, the stand
    cream = (r < g * 1.12) & (b < g * 0.88) & (mx > 140)       # the shirt
    head = fore & ~purple & ~cream
    dark = (mx < 125) & (r >= g - 4) & (g >= b - 6)           # hair, brows, pupils, mouth line: dark and not purple
    white = (mn > 150) & (mx - mn < 45)                       # eye whites, teeth (and the backdrop)
    return head, dark, white


def runs_edge(row, mid, run=6):
    """from the picture's left edge toward the middle line: the first column where a solid run of head begins"""
    n = 0
    for x in range(0, mid):
        n = n + 1 if row[x] else 0
        if n >= run:
            return x - run + 1
    return mid


def measure(path, chin_share=None):
    im = Image.open(path).convert("RGB")
    im = im.resize((round(im.width * 448 / im.height), 448), Image.LANCZOS)       # every picture at one size
    a = np.asarray(im)
    H, W = a.shape[:2]
    skin, dark, white = masks(a)
    head = skin
    cols = np.where(skin[: H // 2].sum(0) > 0)[0]
    rows = np.where(skin.sum(1) > 12)[0]
    top = int(rows[0])
    # the middle line: the middle of the skull above the eyes (rows 5% to 25% under the top)
    span = max(int((rows[-1] - top) * 0.2), 10)
    mids = []
    for y in range(top + span // 4, top + span):
        x0 = runs_edge(skin[y], W - 1)
        x, miss, x1 = x0, 0, x0
        while x < W and miss <= 3:                 # to the end of that run: smoke further right is not the head
            if skin[y][x]:
                x1, miss = x, 0
            else:
                miss += 1
            x += 1
        mids.append((x0 + x1) / 2)
    mid = int(round(float(np.median(mids))))
    # the chin: the last row with skin on the middle line (a band 0.03 of the width), gaps of up to 4% allowed
    band = skin[:, mid - max(W // 60, 4): mid + max(W // 60, 4)].any(1)
    y, miss, chin = top + 12, 0, top + 12
    while y < H and miss <= 5:
        if band[y]:
            chin, miss = y, 0
        else:
            miss += 1
        y += 1
    if chin_share:                 # a hand mark, where the picture's own clothes hide the rule (F1: the collar)
        chin = int(round(chin_share * H))
    hh = chin - top
    out = dict(picture=path, top_px=top, chin_px=int(chin), middle_px=mid, height_px=int(hh))
    widths = []
    for k in range(1, 20):
        yy = top + int(round(hh * k / 20))
        e = min(runs_edge(head[y2], mid) for y2 in range(yy - 1, yy + 2))
        widths.append(round(2 * (mid - e) / hh, 3))
    out["width_by_twentieth"] = widths
    sh = lambda yy: round((yy - top) / hh, 3)
    # the eye line: rows with eye white inside the face, between 0.25 and 0.6 of the height
    lo, hi = top + int(hh * 0.25), top + int(hh * 0.6)
    e0 = runs_edge(head[top + int(hh * 0.4)], mid)
    face_w = 2 * (mid - e0)
    inner = np.zeros_like(white)
    inner[lo:hi, mid - int(face_w * 0.42): mid + int(face_w * 0.42)] = True
    ew = white & inner
    ys = np.where(ew.sum(1) > 1)[0]
    eye = int(np.median(np.repeat(np.arange(H), ew.sum(1)))) if ew.any() else None
    out["eye_line"] = sh(eye) if eye else None
    if eye:
        left = np.where(ew[:, :mid].any(0))[0]
        right = np.where(ew[:, mid:].any(0))[0] + mid
        out["eye_inner_corner_gap_of_width"] = round((right.min() - left.max()) / face_w, 3) if len(left) and len(right) else None
        # the brow line: dark pixels above the eye, on the left half
        reg = dark[top + int(hh * 0.15): eye - int(hh * 0.02), mid - int(face_w * 0.42): mid - int(face_w * 0.06)]
        if reg.any():
            cnt = reg.sum(1)
            out["brow_line"] = sh(top + int(hh * 0.15) + int(np.median(np.repeat(np.arange(len(cnt)), cnt))))
            low = np.where(cnt > 0)[0].max()
            out["brow_underside"] = sh(top + int(hh * 0.15) + int(low))
        # the mouth line: the darkest row left of the middle, between the eye line + 0.2 and 0.92 of the height
        lum = a[..., :3].astype(float).sum(2)
        y0, y1 = eye + int(hh * 0.2), top + int(hh * 0.92)
        strip = lum[y0:y1, mid - int(face_w * 0.12): mid - int(face_w * 0.02)].mean(1)
        sm = np.convolve(strip, np.ones(3) / 3, mode="same")
        mouth = y0 + int(np.argmin(sm[1:-1])) + 1
        out["mouth_line"] = sh(mouth)
        thr = sm.min() + 0.35 * (np.median(sm) - sm.min())
        rowlum = lum[mouth - 2: mouth + 3, :mid].min(0)
        x = last = mid - int(face_w * 0.06)       # start inside the strip the line was found in, not on the middle line
        while x > 0 and last - x <= 4:            # the dark line may break for a few pixels (a tooth, a highlight)
            if rowlum[x] < thr + 25:
                last = x
            x -= 1
        x = last
        out["mouth_width_of_width"] = round(2 * (mid - x) / face_w, 3)
        # the nose's underside: the darkest row on the middle line between the eye line + 0.08 and the mouth - 0.05
        y0, y1 = eye + int(hh * 0.08), mouth - int(hh * 0.05)
        strip = lum[y0:y1, mid - int(face_w * 0.05): mid + int(face_w * 0.05)].mean(1)
        sm = np.convolve(strip, np.ones(3) / 3, mode="same")
        nose = y0 + int(np.argmin(sm[1:-1])) + 1
        out["nose_underside"] = sh(nose)
        out["nose_to_mouth_gap"] = round(out["mouth_line"] - out["nose_underside"], 3)
        # the nose's width at the wings: the dark nostril marks left of the middle, just above the underside, doubled
        reg = lum[nose - int(hh * 0.05): nose + int(hh * 0.015), mid - int(face_w * 0.3): mid]
        colmin = reg.min(0)
        base = np.median(reg)
        idx = np.where(colmin < base - 0.22 * base)[0]
        out["nose_width_of_width"] = round(2 * (reg.shape[1] - idx.min()) / face_w, 3) if len(idx) else None
        out["face_width_px_at_0.4"] = int(face_w)
        out["_px"] = dict(eye=eye, mouth=int(mouth), nose=int(nose), top=top, chin=int(chin), mid=mid, hh=int(hh), face_w=int(face_w))
    return out, im


def main():
    pics = [x for x in sys.argv[1:] if not x.startswith("--")]
    opt = dict(x[2:].split("=", 1) for x in sys.argv[1:] if x.startswith("--"))
    res, panels = {}, []
    for item in pics:
        name, path = item.split("=", 1)
        path, _, mark = path.partition(",chin=")
        o, im = measure(path, float(mark) if mark else None)
        if mark:
            o["chin_set_by_hand_share_of_picture"] = float(mark)
        res[name] = o
        d = ImageDraw.Draw(im)
        p = o.get("_px")
        if p:
            for k in range(1, 20):
                yy = p["top"] + int(round(p["hh"] * k / 20))
                w = o["width_by_twentieth"][k - 1] * p["hh"] / 2
                d.line([(p["mid"] - w, yy), (p["mid"], yy)], fill=(0, 200, 0), width=1)
            for key, col in (("eye", (0, 0, 255)), ("mouth", (255, 0, 0)), ("nose", (255, 0, 255)), ("top", (0, 0, 0)), ("chin", (0, 0, 0))):
                d.line([(p["mid"] - 60, p[key]), (p["mid"] + 60, p[key])], fill=col, width=1)
        panels.append(im)
        if "mask" in opt:
            sk, dk, _ = masks(np.asarray(Image.open(path).convert("RGB").resize(im.size, Image.LANCZOS)))
            Image.fromarray((sk * 255).astype(np.uint8)).save(opt["mask"] + "_" + name + ".png")
    names = list(res)
    t = res[names[0]]
    for n in names[1:]:
        o = res[n]
        o["width_gap_to_target"] = dict(mean=round(float(np.mean(np.abs(np.array(o["width_by_twentieth"]) - np.array(t["width_by_twentieth"])))), 3),
                                        largest=round(float(np.max(np.abs(np.array(o["width_by_twentieth"]) - np.array(t["width_by_twentieth"])))), 3))
    if "out" in opt:
        hmax = max(p.height for p in panels)
        sheet = Image.new("RGB", (sum(p.width for p in panels), hmax), "white")
        x = 0
        for p in panels:
            sheet.paste(p, (x, 0))
            x += p.width
        sheet.save(opt["out"])
    for o in res.values():
        o.pop("_px", None)
    if "json" in opt:
        json.dump(res, open(opt["json"], "w"), indent=1)
    keys = ["eye_line", "brow_line", "brow_underside", "nose_underside", "mouth_line", "nose_to_mouth_gap", "nose_width_of_width", "mouth_width_of_width", "eye_inner_corner_gap_of_width"]
    print("share".ljust(32) + "".join(n.rjust(10) for n in names))
    for i in range(19):
        print(f"width at {(i + 1) / 20:.2f} of the height".ljust(32) + "".join(f"{res[n]['width_by_twentieth'][i]:10.3f}" for n in names))
    for k in keys:
        print(k.ljust(32) + "".join((f"{res[n].get(k):10.3f}" if res[n].get(k) is not None else "         ?") for n in names))
    for n in names[1:]:
        print(n, "outline gap to", names[0], res[n]["width_gap_to_target"])


if __name__ == "__main__":
    main()
