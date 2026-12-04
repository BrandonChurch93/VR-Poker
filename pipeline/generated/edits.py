"""Prop-free WORKING inputs (Sal's cigar, Vince's toothpick taken out).

These pictures are ALTERED by us. They are not approved pictures and must never be
shown as one. Plain picture work only (mirror, feathered blend, OpenCV inpaint);
no picture model drew a pixel.

Sal, front rest face: the cigar hides his own-left mouth corner, part of that cheek
and the cheek outline. The hidden part is replaced by the mirror image of his other
mouth corner and cheek about the face's centre line (found from the cheek outline
above and below the cigar), with the colour difference at the rim spread inward so
the skin tone joins, and a feathered edge. The lips therefore close the way his
other mouth corner runs.
Sal, side: the cigar is cleared where it lies over the backdrop and painted out
(OpenCV Telea) where it lies over the lips. The mouth in that view is OPEN (the
turnaround shows a laugh) and stays open: closing it would need new drawing.
Vince: the toothpick is thin; cleared over the backdrop, Telea over the lip.
"""
import numpy as np, cv2
from cutout import decontaminate, square

def _poly_mask(shape, poly, grow):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(poly, np.int32)], 1)
    if grow: m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1)))
    return m > 0

def _over(shape, j, org):
    """Which part of the mask lies over the man: all of it ("over": "all"), a polygon in
    sheet px ("over": [[x, y], ...]), or None = worked out from the outline."""
    o = j.get("over")
    if o is None: return None
    if o == "all": return np.ones(shape[:2], bool)
    return _poly_mask(shape, [[x - org[0], y - org[1]] for x, y in o], 0)

def _rgba(rgb, a):
    f, _ = decontaminate(rgb, a)
    return np.dstack([f, np.round(a * 255).astype(np.uint8)])

def mirror_fill(rgb, a, mask, rows_for_axis, feather=5, spread=22):
    h, w = a.shape
    cs = []
    for y in rows_for_axis:
        xs = np.where(a[y] > 0.5)[0]
        cs.append(0.5 * (xs.min() + xs.max()))
    axis = float(np.median(cs))
    xx = np.arange(w)
    src_x = np.clip(np.round(2 * axis - xx).astype(int), 0, w - 1)
    M = rgb[:, src_x].astype(np.float32); Ma = a[:, src_x]
    # colour difference on the rim of the mask, where both are solid skin, spread inward
    rim = cv2.dilate(mask.astype(np.uint8), np.ones((2 * spread + 1, 2 * spread + 1), np.uint8)) > 0
    rim &= ~mask & (a > 0.95) & (Ma > 0.95)
    diff = (rgb.astype(np.float32) - M) * rim[..., None]
    wsum = cv2.GaussianBlur(rim.astype(np.float32), (0, 0), spread)
    off = cv2.GaussianBlur(diff, (0, 0), spread) / np.maximum(wsum, 1e-4)[..., None]
    off[wsum < 1e-3] = 0
    M = np.clip(M + off, 0, 255)
    soft = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), feather)
    soft = np.clip(soft * 1.6, 0, 1)
    soft = np.maximum(soft, mask.astype(np.float32) * 0)  # feather both ways
    out = rgb.astype(np.float32) * (1 - soft[..., None]) + M * soft[..., None]
    out_a = a * (1 - soft) + Ma * soft
    return np.clip(out, 0, 255).astype(np.uint8), out_a.astype(np.float32), axis, int(rim.sum())

def paint_out(rgb, a, mask, radius=5, over=None):
    """Clear the masked thing over the backdrop; Telea-inpaint it where it lies over the man.
    'Over the man' = the part of the mask inside the outline that the neighbouring solid pixels close."""
    solid_wo = (a > 0.5) & ~mask
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * radius + 9, 2 * radius + 9))
    closed = cv2.morphologyEx(solid_wo.astype(np.uint8), cv2.MORPH_CLOSE, k) > 0
    if over is not None:  # the part of the mask that lies over the man is given outright
        closed = over
    over_man = mask & closed
    # the fill may draw only on the man's own pixels: nearby backdrop is masked too, then thrown away
    near = cv2.dilate(mask.astype(np.uint8), np.ones((51, 51), np.uint8)) > 0
    inp = over_man | (near & (a < 0.9))
    filled = cv2.inpaint(np.ascontiguousarray(rgb[..., ::-1]), inp.astype(np.uint8) * 255, radius, cv2.INPAINT_TELEA)[..., ::-1]
    out = np.where(over_man[..., None], filled, rgb)
    out_a = a.copy()
    out_a[mask & ~closed] = 0.0
    out_a[over_man] = 1.0
    out_a = np.where(mask, cv2.GaussianBlur(out_a, (0, 0), 1.0), out_a)
    return np.ascontiguousarray(out), out_a, int(over_man.sum()), int((mask & ~closed).sum())

ALTERED = "ALTERED working input made by us from the approved picture; NOT an approved picture"

def prop_free(man, c, head_front, head_side, P, F, views):
    out = []
    e = c.get("prop_edits", {})
    side = c["side"]
    if "head_front_mirror" in e:
        rgb, a = head_front
        j = e["head_front_mirror"]
        mask = _poly_mask(a.shape, j["poly"], j["grow"])
        rgb2, a2, axis, rim = mirror_fill(rgb, a, mask, j["rows_for_axis"])
        canvas, place = square(_rgba(rgb2, a2), margin=0.03, scale=j.get("scale", 1.0))
        out.append(("head_front_noprop", canvas, {"status": ALTERED, "from": c["faces"], "what": j["what"],
                    "method": "mirror of his other mouth corner and cheek about the face centre line, rim colour difference spread inward (sigma 22 px), feathered 5 px",
                    "mask_poly_sheet_px": j["poly"], "mask_grow_px": j["grow"], "mirror_axis_x": round(axis, 1), "masked_px": int(mask.sum()), "enlargement": j.get("scale", 1.0), **place}))
    if "head_front_paint" in e:
        rgb, a = head_front
        j = e["head_front_paint"]
        mask = _poly_mask(a.shape, j["poly"], j["grow"])
        rgb2, a2, n_in, n_out = paint_out(rgb, a, mask, over=_over(a.shape, j, (0, 0)))
        canvas, place = square(_rgba(rgb2, a2), margin=0.03, scale=j.get("scale", 1.0))
        out.append(("head_front_noprop", canvas, {"status": ALTERED, "from": c["faces"], "what": j["what"],
                    "method": "cleared over the backdrop; OpenCV Telea inpaint radius 5 where it lies over the man",
                    "mask_poly_sheet_px": j["poly"], "mask_grow_px": j["grow"], "over_the_man": j.get("over", "worked out from the outline"), "painted_px": n_in, "cleared_px": n_out, "enlargement": j.get("scale", 1.0), **place}))
    if "side_paint" in e:
        j = e["side_paint"]
        rgb, a, org = views["side"]
        poly = [[x - org[0], y - org[1]] for x, y in j["poly"]]
        mask = _poly_mask(a.shape, poly, j["grow"])
        rgb2, a2, n_in, n_out = paint_out(rgb, a, mask, over=_over(a.shape, j, org))
        info = {"status": ALTERED, "from": c["turnaround"], "what": j["what"],
                "method": "cleared over the backdrop; OpenCV Telea inpaint radius 5 where it lies over the man",
                "mask_poly_sheet_px": j["poly"], "mask_grow_px": j["grow"], "over_the_man": j.get("over", "worked out from the outline"), "painted_px": n_in, "cleared_px": n_out}
        canvas, place = square(_rgba(rgb2, a2))
        out.append((f"{side}_noprop", canvas, dict(info, enlargement=1.0, **place)))
        cut = c["head_side_cut_row"] - org[1]
        canvas, place = square(_rgba(rgb2[:cut], a2[:cut]), margin=0.04, scale=2.0, long_edge=1024)
        out.append((f"head_{side}_noprop", canvas, dict(info, enlargement=2.0, enlargement_method="PIL Lanczos, RGBA, after the cut-out", **place)))
    if "front_mirror" in e:
        j = e["front_mirror"]
        rgb, a, org = views["front"]
        poly = [[x - org[0], y - org[1]] for x, y in j["poly"]]
        mask = _poly_mask(a.shape, poly, j["grow"])
        rgb2, a2, axis, rim = mirror_fill(rgb, a, mask, [y - org[1] for y in j["rows_for_axis"]], feather=3, spread=12)
        canvas, place = square(_rgba(rgb2, a2))
        out.append(("front_noprop", canvas, {"status": ALTERED, "from": c["turnaround"], "what": j["what"],
                    "method": "mirror of his other mouth corner and cheek about the face centre line, rim colour difference spread inward (sigma 12 px), feathered 3 px",
                    "mask_poly_sheet_px": j["poly"], "mask_grow_px": j["grow"], "mirror_axis_x_sheet": round(axis + org[0], 1), "masked_px": int(mask.sum()), "enlargement": 1.0, **place}))
    for view in ("front", "back"):
        if view + "_paint" in e:
            j = e[view + "_paint"]
            rgb, a, org = views[view]
            poly = [[x - org[0], y - org[1]] for x, y in j["poly"]]
            mask = _poly_mask(a.shape, poly, j["grow"])
            rgb2, a2, n_in, n_out = paint_out(rgb, a, mask, over=_over(a.shape, j, org))
            canvas, place = square(_rgba(rgb2, a2))
            out.append((f"{view}_noprop", canvas, {"status": ALTERED, "from": c["turnaround"], "what": j["what"],
                        "method": "cleared over the backdrop; OpenCV Telea inpaint radius 5 where it lies over the man",
                        "mask_poly_sheet_px": j["poly"], "mask_grow_px": j["grow"], "over_the_man": j.get("over", "worked out from the outline"), "painted_px": n_in, "cleared_px": n_out, "enlargement": 1.0, **place}))
    return out
