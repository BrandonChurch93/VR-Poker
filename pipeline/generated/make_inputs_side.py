#!/usr/bin/env python3
"""The three side views the lead sent on Dec 4, 2026, 4:19 PM MT, cut out; and Donnie's three views without the
ground shadow, as whole 2048 x 2048 pictures (the lead's pictures with only the ground zone changed).

The pictures are working inputs the lead made with the picture model from the lead's own derived pictures (STATED by
the lead). They are NOT approved pictures. Copies are read from /tmp/derived_copy (TS3, TV3, TD3; WD1, WD2).

  python3 pipeline/generated/make_inputs_side.py [--cutouts]

Writes, per man, inputs_derived/<man>/tripo_side_<right|left>.png (cut-out, same routine and square canvas as the
front and back, not enlarged) and record_side.json. For Donnie it also writes inputs_derived/donnie/noshadow/
{front,back,left}_2048.png: the lead's picture with only the ground zone changed (see NOSHADOW_HOW); with --cutouts
also the same with the matte as alpha (_cutout.png). Above the zone the picture is the lead's, byte for byte.
"""
import os, sys, json
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cutout import cutout, square
import make_inputs as mi

TAG = "derived working input (lead, Dec 4, 4:19 PM MT; made by the lead from the derived pictures of 3:00 PM MT)"
SRC = "/tmp/derived_copy"
SIDE = {"sal": ("TS3", "tripo_side_right", "Sal's own right side, arms down, level profile", "VR Poker - Tripo Sal Right Side - 2048x2048.png"),
        "vince": ("TV3", "tripo_side_right", "Vince's own right side, arms down, level profile", "VR Poker - Tripo Vince Right Side - 2048x2048.png"),
        "donnie": ("TD3", "tripo_side_left", "Donnie's own left side, arms down, level profile", "VR Poker - Tripo Donnie Left Side - 2048x2048.png")}
DONNIE = {"front": ("WD1", "VR Poker - WD1 Donnie A-Pose Front - 2048x2048.png"), "back": ("WD2", "VR Poker - WD2 Donnie A-Pose Back - 2048x2048.png"), "left": ("TD3", SIDE["donnie"][3])}

def matte(code):
    """the picture, its matte (0..1) and the border colour: the routine of make_inputs_derived.py"""
    p = os.path.join(SRC, code + ".png"); rgb = np.asarray(Image.open(p).convert("RGB"))
    a = cutout(rgb, tiles=False, rescue_boxes=[], fill_boxes=[]); notes = dict(cutout.notes)
    Bc = np.median(np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3), rgb[:, :8].reshape(-1, 3), rgb[:, -8:].reshape(-1, 3)]), 0)
    near = (np.abs(rgb.astype(int) - Bc).max(2) <= 6).astype(np.uint8)
    nl, lab = cv2.connectedComponents(near, connectivity=4)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); edge = edge[edge > 0]; bd = np.isin(lab, edge)
    notes["backdrop_keyed_px_that_matte_kept"] = int((bd & (a > 0.02)).sum())
    a = np.where(bd, 0.0, a).astype(a.dtype); a, dropped = mi.keep_main(a)
    return p, rgb, a, Bc, notes, dropped

def height_px(a):
    rows = np.where((a > 0.5).any(1))[0]; return int(rows[-1] - rows[0] + 1)

NOSHADOW_HOW = ("Third of three tries (the first replaced the whole backdrop and left the dark line under the soles; the second found the shoes by colour and left hard, ragged edges). "
                "Only the ground zone is changed: from 230 rows above the lowest row of the shoes to the bottom of the picture (the first 24 rows of the zone fade in). "
                "Above it the picture is the lead's, byte for byte. In the zone every pixel more than 4 px inside the matte's outline is left as it was. Everything outside the man "
                "is replaced by the backdrop without the shadow: one smooth surface per colour channel, fitted to the backdrop far from the man and outside the zone. "
                "Within 6 px of the outline a pixel that is dark and not denim (brightest channel under 150) counts as contact shadow, fading in from 150 down to 110. "
                "Rim pixels are a blend of the nearest untouched shoe colour and that surface, by the matte.")

def no_shadow(rgb, a, top=230, fade=24):
    """the lead's picture with the ground shadow taken out; returns picture, alpha (0..1), numbers"""
    from scipy import ndimage as ndi
    H, W = a.shape; f = rgb.astype(float); yy, xx = np.mgrid[0:H, 0:W]
    feet = int(np.where((a > 0.5).any(1))[0][-1]); z0 = feet - top; zone = yy >= z0
    # the backdrop without the shadow
    far = cv2.distanceTransform((a < 0.02).astype(np.uint8), cv2.DIST_L2, 5) > 40
    m = far & ~((yy >= z0) & (yy <= feet + 90) & (xx > 600) & (xx < 1700))
    ys, xs = yy[m][::7] / H, xx[m][::7] / W; A = np.stack([np.ones_like(xs), xs, ys, xs * xs, xs * ys, ys * ys], 1)
    Y, X = yy / H, xx / W; F = np.stack([np.ones_like(X), X, Y, X * X, X * Y, Y * Y], -1); fit = np.zeros_like(f)
    for k in range(3): fit[..., k] = F @ np.linalg.lstsq(A, f[..., k][m][::7], rcond=None)[0]
    fit_resid = np.percentile(np.abs(f - fit)[m], 99)
    lum = f.max(2); rb = f[..., 0] - f[..., 2]; jeans = (-rb >= 8) & (lum < 190)
    body = a > 0.5; depth = cv2.distanceTransform(body.astype(np.uint8), cv2.DIST_L2, 5)
    al = a.astype(float).copy(); al[zone & (depth > 4)] = 1.0                                             # well inside: the man, whatever the matte's doubt
    gate = np.clip((lum - 110.) / 40., 0, 1); edge = zone & (depth <= 6) & ~jeans                         # near the outline, dark and not denim: contact shadow
    al = np.where(edge, np.minimum(al, gate), al); al = np.where(zone, al, a); solid = al >= 0.999
    _, idx = ndi.distance_transform_edt(~(solid & (depth > 2)), return_indices=True); near = f[idx[0], idx[1]]
    new = np.where(solid[..., None], f, al[..., None] * near + (1 - al[..., None]) * fit)
    w = np.clip((yy - z0) / float(fade), 0, 1); w = (w * w * (3 - 2 * w))[..., None]
    comp = np.clip(np.round(f + w * (new - f)), 0, 255).astype(np.uint8); comp = np.where(solid[..., None] | ~zone[..., None], rgb, comp)
    # numbers
    ch = (comp != rgb).any(2); d = np.abs(comp.astype(int) - rgb.astype(int)).max(2)
    shoe_col = (rb >= 8) & (lum >= 110) & zone & body                                                     # shoe-coloured pixels of the lead's picture, inside the outline
    res_b = rgb.astype(float) - fit; res_a = comp.astype(float) - fit; out = (al <= 0) & zone & (yy >= z0 + fade); rim = (al > 0) & (al < 0.999) & zone & ~jeans
    def steps(sel):                                                                                       # how hard the outline is: jumps of the matte between neighbours
        j = np.maximum(np.abs(np.diff(al, axis=0))[:, :-1], np.abs(np.diff(al, axis=1))[:-1, :]); o = (cv2.dilate(body.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & (depth <= 2)
        o = o[:-1, :-1] & sel[:-1, :-1]; return {"outline_px": int(o.sum()), "matte_jump_over_0.5_per_1000": round(1000.0 * float((j[o] > 0.5).mean()), 1), "matte_jump_over_0.8_per_1000": round(1000.0 * float((j[o] > 0.8).mean()), 1)}
    return comp, al, {
        "lowest_shoe_row": feet, "zone_rows": [int(z0), H - 1], "figure_height_px": height_px(al),
        "rows_above_the_zone_changed": int(ch[:z0].any(1).sum()), "px_changed": int(ch.sum()),
        "px_changed_deeper_than_4px_inside_the_outline": int((ch & (depth > 4)).sum()), "deepest_changed_px_inside_the_outline": round(float(depth[ch].max()), 1),
        "shoe_coloured_px_in_zone": int(shoe_col.sum()), "shoe_coloured_px_changed": int((ch & shoe_col).sum()),
        "shoe_coloured_px_changed_by_over_10": int((ch & shoe_col & (d > 10)).sum()), "largest_change_to_a_shoe_coloured_px": int(d[shoe_col].max()),
        "rim_px_blended_not_denim": int(rim.sum()), "backdrop_fit_99pct_error": round(float(fit_resid), 2),
        "ground_outside_the_man": {"px_darker_than_backdrop_by_over_5_before": int(((res_b.max(2) < -5) & out).sum()), "px_darker_than_backdrop_by_over_5_after": int(((res_a.max(2) < -5) & out).sum()),
                                   "darkest_px_below_backdrop_before": round(float(-res_b.max(2)[out].min()), 1), "darkest_px_below_backdrop_after": round(float(-res_a.max(2)[out].min()), 1)},
        "rim_px_darker_than_backdrop_by_over_20": {"before": int(((res_b.max(2) < -20) & rim).sum()), "after": int(((res_a.max(2) < -20) & rim).sum())},
        "outline_hardness_in_zone_not_denim": steps(zone & ~jeans), "outline_hardness_above_the_zone_matte_unchanged": steps(~zone)}

done = {}
for man, (code, name, what, lead_file) in SIDE.items():
    out = os.path.join(HERE, "inputs_derived", man); p, rgb, a, Bc, notes, dropped = matte(code); done[code] = (p, rgb, a, Bc)
    rgba, B = mi.rgba_of(rgb, a); canvas, place = square(rgba, margin=0.04); q = os.path.join(out, name + ".png")
    Image.fromarray(canvas).save(q, optimize=True)
    rec = {"man": man, "standing": TAG + ". NOT an approved picture.", "source": "message from the lead (/root), Dec 4, 2026, 4:19 PM MT",
           "cut_out": "cutout.py: rembg isnet-general-use + tint key + guided filter; not enlarged",
           "files": {name + ".png": {"standing": TAG, "what": what, "lead_file": lead_file, "copy": p, "sha256_of_copy": mi.sha(p), "white_part_fixes": notes,
                                     "stray_pixels_dropped": dropped, "backdrop_rgb_removed_from_edge": B, "enlargement": 1.0, "figure_height_px": height_px(a), **place,
                                     "bytes": os.path.getsize(q), "sha256": mi.sha(q)}}}
    if man == "donnie":
        od = os.path.join(out, "noshadow"); os.makedirs(od, exist_ok=True); rec["noshadow"] = {"how": NOSHADOW_HOW}
        for view, (c, lf) in DONNIE.items():
            p, rgb, a, Bc = done[c] if c in done else matte(c)[:4]
            comp, alpha, m = no_shadow(rgb, a)
            q = os.path.join(od, f"{view}_2048.png"); Image.fromarray(comp).save(q, optimize=True)
            if "--cutouts" in sys.argv:      # the same picture with the matte as its alpha (about 4 MB each; not committed)
                Image.fromarray(np.dstack([comp, np.round(alpha * 255).astype(np.uint8)])).save(os.path.join(od, f"{view}_2048_cutout.png"), optimize=True)
            rec["noshadow"][f"{view}_2048.png"] = {
                "standing": TAG if c == "TD3" else "derived working input (lead, Dec 4, 3:00 PM MT)", "lead_file": lf, "sha256_of_copy": mi.sha(p), "size": [int(comp.shape[1]), int(comp.shape[0])],
                **m, "bytes": os.path.getsize(q), "sha256": mi.sha(q)}
    json.dump(rec, open(os.path.join(out, "record_side.json"), "w"), indent=1)
    print(man, name, rec["files"][name + ".png"]["figure_height_px"], "px tall", notes, rec.get("noshadow") and {k: {x: y for x, y in v.items() if x not in ("standing", "lead_file", "sha256_of_copy", "cutout")} for k, v in rec["noshadow"].items() if k != "how"})
