#!/usr/bin/env python3
"""Stage A1: single-view input pictures for image-to-3D, from COPIES of the approved sheets.

  python3 pipeline/generated/make_inputs.py [man ...]

Reads only /tmp/approved_copy/{P1,P2,P3,F1,F2,F3}.png (copies made with cp from
references/approved/, never the folder itself), writes
pipeline/generated/inputs/<man>/*.png, inputs_sheet.png and record.json.
Same result on every run (rembg isnet-general-use on CPU, fixed boxes in
inputs.config.json, no random step).
"""
import sys, os, json, hashlib, subprocess
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from cutout import cutout, decontaminate, square
import edits

CFG = json.load(open(os.path.join(HERE, "inputs.config.json")))
SRC_NAMES = {k: f"VR Poker - R4 {k} - 2400x1792.png" for k in ["P1", "P2", "P3", "F1", "F2", "F3"]}

def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()

def load(k):
    return np.asarray(Image.open(os.path.join(CFG["copies_dir"], k + ".png")).convert("RGB"))

def keep_main(a, thr=0.3):
    """Drop every island of alpha that is not joined to the biggest one."""
    n, lab, stats, _ = cv2.connectedComponentsWithStats((a > thr).astype(np.uint8), connectivity=8)
    if n <= 2: return a, 0
    big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    keep = cv2.dilate((lab == big).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    dropped = int(((a > thr) & ~keep).sum())
    return np.where(keep, a, 0.0), dropped

def clear_smoke(rgb, a, boxes, origin):
    """Inside each box, a pixel that is grey-white (max-min < 30, luma > 120) is smoke or backdrop: alpha 0."""
    cleared = 0
    f = rgb.astype(np.int16)
    grey = ((f.max(2) - f.min(2)) < 30) & (f.mean(2) > 120)
    for (x0, y0, x1, y1) in boxes:
        x0 -= origin[0]; x1 -= origin[0]; y0 -= origin[1]; y1 -= origin[1]
        x0, y0 = max(x0, 0), max(y0, 0)
        sub = grey[y0:y1, x0:x1]
        sub = cv2.dilate(sub.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        cleared += int(((a[y0:y1, x0:x1] > 0.02) & sub).sum())
        a[y0:y1, x0:x1][sub] = 0.0
    return a, cleared

def arm_gaps(a):
    """Front view: on each row between 20% and 78% of the man's height (longest unbroken block of rows), the clear gap between
    each arm and the trunk or thigh. A row's outermost solid run counts as an arm when it lies
    wholly more than 15% of the man's width away from his centre line."""
    solid = a > 0.5
    ys, xs = np.where(solid)
    top, bot, lft, rgt = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
    H, W = bot - top, rgt - lft
    cx = 0.5 * (lft + rgt)
    L, R = [], []
    for y in range(top + int(0.20 * H), top + int(0.78 * H)):
        r = solid[y]; d = np.diff(np.concatenate([[0], r.astype(np.int8), [0]]))
        runs = [(int(s), int(e)) for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0]) if e - s >= 6]
        if len(runs) >= 2 and runs[0][1] < cx - 0.15 * W: L.append((y, runs[1][0] - runs[0][1]))
        if len(runs) >= 2 and runs[-1][0] > cx + 0.15 * W: R.append((y, runs[-1][0] - runs[-2][1]))
    out = {"man_top_row": top, "man_bottom_row": bot, "man_height_px": H, "rows_looked_at": [top + int(0.20 * H), top + int(0.78 * H)]}
    for side, g in (("picture_left_arm_is_his_right", L), ("picture_right_arm_is_his_left", R)):
        if not g: out[side] = {"clear_rows": 0, "note": "arm touches the trunk on every row looked at"}; continue
        gy = np.array(g)
        # longest unbroken block of rows (a shoulder notch beside the neck is not the arm gap)
        brk = np.where(np.diff(gy[:, 0]) > 3)[0]
        blocks = np.split(gy, brk + 1)
        gy = max(blocks, key=len)
        out[side] = {"gap_opens_at_row": int(gy[0, 0]), "gap_opens_at_fraction_of_height": round(float((gy[0, 0] - top) / H), 3),
                     "last_gap_row": int(gy[-1, 0]), "clear_rows": int(len(gy)),
                     "touching_rows_above_the_gap_from_20pct": int(gy[0, 0] - (top + int(0.20 * H))),
                     "gap_px_median": float(np.median(gy[:, 1])), "gap_px_max": int(gy[:, 1].max()),
                     "gap_px_at_quarter_points": [int(gy[int(len(gy) * q), 1]) for q in (0.25, 0.5, 0.75)]}
    out["note"] = "rows are in the view box before trimming; above gap_opens_at_row the sleeve touches the trunk (0 px clear)"
    return out

def rgba_of(rgb, a):
    f, B = decontaminate(rgb, a)
    return np.dstack([f, np.round(a * 255).astype(np.uint8)]), [float(x) for x in B]

def checker(side, sq=32):
    yy, xx = np.mgrid[0:side, 0:side]
    c = (((yy // sq) + (xx // sq)) % 2) * 40 + 70
    return np.dstack([c, c, c]).astype(np.uint8)

def on_checker(rgba, side):
    im = np.asarray(Image.fromarray(rgba).resize((side, side), Image.LANCZOS)).astype(np.float32)
    a = im[..., 3:4] / 255.0
    return (im[..., :3] * a + checker(side) * (1 - a)).astype(np.uint8)

def do_man(man):
    c = CFG["men"][man]
    out = os.path.join(HERE, "inputs", man); os.makedirs(out, exist_ok=True)
    P = load(c["turnaround"]); F = load(c["faces"])
    rec = {"man": man, "method": "see cutout.py docstring; rembg isnet-general-use + guided filter r=4 eps=2e-4; no AI picture model was used on any pixel",
           "sources": {k: {"approved_file": SRC_NAMES[k], "copy": os.path.join(CFG["copies_dir"], k + ".png"),
                           "sha256_of_copy": sha(os.path.join(CFG["copies_dir"], k + ".png"))} for k in (c["turnaround"], c["faces"])},
           "side_view_shows_his": c["side"], "files": {}}
    sheet = []
    kept = {}
    for view, box in c["views"].items():
        x0, y0, x1, y1 = box
        crop = P[y0:y1, x0:x1]
        loc = lambda bs: [[b[0] - x0, b[1] - y0, b[2] - x0, b[3] - y0] for b in bs]
        a = cutout(crop, rescue_boxes=loc(c.get("rescue", {}).get(view, [])), fill_boxes=loc(c.get("fill", {}).get(view, [])))
        fixes = dict(cutout.notes, rescue_boxes=c.get("rescue", {}).get(view, []), fill_boxes=c.get("fill", {}).get(view, []))
        smoke = c.get("smoke", {}).get(view, [])
        cleared = 0
        if smoke: a, cleared = clear_smoke(crop, a, smoke, (x0, y0))
        a, dropped = keep_main(a)
        name = {"front": "front", "back": "back", "side": c["side"]}[view]
        rgba, B = rgba_of(crop, a)
        canvas, place = square(rgba)
        Image.fromarray(canvas).save(os.path.join(out, name + ".png"), optimize=True)
        r = {"from": c["turnaround"], "sheet_box": box, "smoke_boxes": smoke, "smoke_pixels_cleared": cleared,
             "stray_pixels_dropped": dropped, "backdrop_rgb_removed_from_edge": B, "enlargement": 1.0, "white_part_fixes": fixes, **place}
        if view == "front": r["arms"] = arm_gaps(a)
        rec["files"][name + ".png"] = r
        sheet.append((name, canvas))
        kept[view] = (crop, a, (x0, y0))
        if view == "side": side_keep = kept[view]
    # head, front: the rest face = top-left of the four-face sheet
    x0, y0, x1, y1 = c["head_front_box"]
    crop = F[y0:y1, x0:x1]
    a = cutout(crop, tiles=False)
    hf_notes = dict(cutout.notes)
    smoke = c.get("smoke", {}).get("head_front", [])
    cleared = 0
    if smoke: a, cleared = clear_smoke(crop, a, smoke, (x0, y0))
    a, dropped = keep_main(a)
    rgba, B = rgba_of(crop, a)
    ys_, xs_ = np.where(a > 0.03)
    hf_scale = float(min(2.0, max(1.0, round(1150.0 / max(ys_.max() - ys_.min(), xs_.max() - xs_.min()), 2))))
    canvas, place = square(rgba, margin=0.03, scale=hf_scale)
    Image.fromarray(canvas).save(os.path.join(out, "head_front.png"), optimize=True)
    rec["files"]["head_front.png"] = {"from": c["faces"], "face": "rest (top-left of four)", "sheet_box": c["head_front_box"],
                                      "smoke_boxes": smoke, "smoke_pixels_cleared": cleared, "stray_pixels_dropped": dropped,
                                      "enlargement": hf_scale, "enlargement_method": "PIL Lanczos, RGBA, after the cut-out" if hf_scale != 1.0 else "none", "bust_cut_by_the_sheet_at_bottom": True, "white_part_fixes": hf_notes, **place}
    sheet.append(("head_front", canvas))
    head_front = (crop, a)
    if c.get("prop_edits", {}).get("head_front_mirror"): c["prop_edits"]["head_front_mirror"]["scale"] = hf_scale
    if c.get("prop_edits", {}).get("head_front_paint"): c["prop_edits"]["head_front_paint"]["scale"] = hf_scale
    # head, side: from the turnaround's side view, cut on a level line below the collar, enlarged 2x (Lanczos)
    crop, a, org = side_keep
    cut = c["head_side_cut_row"] - org[1]
    hs_rgb, hs_a = crop[:cut].copy(), a[:cut].copy()
    rgba, B = rgba_of(hs_rgb, hs_a)
    canvas, place = square(rgba, margin=0.04, scale=2.0, long_edge=1024)
    hname = f"head_{c['side']}.png"
    Image.fromarray(canvas).save(os.path.join(out, hname), optimize=True)
    rec["files"][hname] = {"from": c["turnaround"], "sheet_box": [c["views"]["side"][0], c["views"]["side"][1], c["views"]["side"][2], c["head_side_cut_row"]],
                           "cut": "level line at sheet row %d, below the collar" % c["head_side_cut_row"],
                           "enlargement": 2.0, "enlargement_method": "PIL Lanczos, RGBA, after the cut-out", **place}
    sheet.append((hname[:-4], canvas))
    # prop-free working inputs (ALTERED, not approved pictures)
    if c.get("prop"):
        for nm, cv_, info in edits.prop_free(man, c, head_front, (hs_rgb, hs_a, org), P, F, kept):
            Image.fromarray(cv_).save(os.path.join(out, nm + ".png"), optimize=True)
            rec["files"][nm + ".png"] = info
            sheet.append((nm, cv_))
    # contact sheet (the only file here with drawn labels)
    T = 420; pad = 10; n = len(sheet); cols = min(n, 4); rws = (n + cols - 1) // cols
    S = np.full((rws * (T + 34 + pad) + pad, cols * (T + pad) + pad, 3), 24, np.uint8)
    for i, (nm, cv_) in enumerate(sheet):
        r_, c_ = divmod(i, cols); y = pad + r_ * (T + 34 + pad); x = pad + c_ * (T + pad)
        S[y + 34:y + 34 + T, x:x + T] = on_checker(cv_, T)
        cv2.putText(S, f"{nm}.png  {cv_.shape[1]}x{cv_.shape[0]}", (x + 2, y + 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (235, 235, 235), 1, cv2.LINE_AA)
    Image.fromarray(S).save(os.path.join(out, "inputs_sheet.png"), optimize=True)
    for nm in list(rec["files"]):
        p = os.path.join(out, nm)
        rec["files"][nm]["bytes"] = os.path.getsize(p); rec["files"][nm]["sha256"] = sha(p)
    json.dump(rec, open(os.path.join(out, "record.json"), "w"), indent=1)
    print(man, "wrote", len(rec["files"]), "pictures")

if __name__ == "__main__":
    for m in (sys.argv[1:] or list(CFG["men"])):
        do_man(m)
