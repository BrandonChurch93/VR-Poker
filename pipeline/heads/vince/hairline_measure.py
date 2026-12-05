"""The hairline across the forehead and the roughness of the hair's outline, read off a front picture and off F2's tile
(lead's B509 (2)). Both are read from the pictures themselves, the same way on each.

THE HAIRLINE: the hair is the dark part of the head that reaches the head's top (red under DARK, rows above ROW_CUT, which
lies over the brows); its edge against the skin, column by column from the forehead and row by row from each temple, is the
hairline. The gap between the two hairlines is, for every point of one, the distance to the nearest point of the other,
taken both ways: the mean and the largest in mm (mm a pixel of the proof's frame at the head).

THE OUTLINE'S ROUGHNESS: the head's silhouette above ROW_EARS as a radius by the angle about the frame's centre; the mean
gap in mm between that radius and its own running mean over WINDOW_MM of arc.

The sheet's tile is read from a COPY (A.png in the folder named by VINCE_PACK, default /tmp/vh/pack), never from
references/approved. Usage: hairline_measure.py <picture, the render in its right 1200 columns> [out.png] [trace.json]"""
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
W, H = 1200, 896
MPP = 0.548384 / H * 1000                      # mm a pixel
DARK, ROW_CUT, ROW_EARS, WINDOW_MM = 125, 280, 330, 15.0
CENTRE = (400, 600)                            # row, column: the outline rule's centre (generated/cuts.json)
PACK = os.environ.get("VINCE_PACK", "/tmp/vh/pack")


def head_mask(im):
    m = np.abs(im.astype(int) - np.array([209, 205, 206])).max(2) > 16
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2)); lab, n = ndi.label(m)
    return lab == (1 + np.argmax(ndi.sum(m, lab, range(1, n + 1))))


def hairline(im):
    hm = head_mask(im)
    dark = hm & (im[:, :, 0] < DARK)
    dark[ROW_CUT:] = False
    dark = ndi.binary_opening(dark, iterations=1)
    lab, n = ndi.label(dark)
    top = np.where(hm.any(1))[0].min()
    hair = lab == np.bincount(lab[top:top + 12][lab[top:top + 12] > 0]).argmax()
    hair = ndi.binary_fill_holes(hair)                               # the sheen's bright strands inside the hair are hair
    skin = hm & ~hair
    skin[ROW_CUT:] = False
    lab, n = ndi.label(skin)
    skin = lab == (1 + np.argmax(ndi.sum(skin, lab, range(1, n + 1))))      # the forehead
    edge = skin & ndi.binary_dilation(hair, iterations=1)
    edge[ROW_CUT - 2:] = False
    return hair, edge, hm


def roughness(hm):
    out = hm & ~ndi.binary_erosion(hm)
    p = np.argwhere(out & (np.arange(H)[:, None] < ROW_EARS))
    a = np.degrees(np.arctan2(CENTRE[0] - p[:, 0], p[:, 1] - CENTRE[1])); r = np.hypot(CENTRE[0] - p[:, 0], p[:, 1] - CENTRE[1]) * MPP
    bins = np.arange(a.min(), a.max(), 0.1); rr = np.full(len(bins), np.nan)
    k = np.clip(((a - a.min()) / 0.1).astype(int), 0, len(bins) - 1)
    for i in range(len(bins)):
        s = r[k == i]
        if len(s):
            rr[i] = s.max()
    ok = ~np.isnan(rr); rr = np.interp(bins, bins[ok], rr[ok])
    arc = np.r_[0, np.cumsum(np.radians(0.1) * (rr[1:] + rr[:-1]) / 2)]
    mean = np.array([rr[np.abs(arc - s) <= WINDOW_MM / 2].mean() for s in arc])
    inner = (arc > WINDOW_MM / 2) & (arc < arc[-1] - WINDOW_MM / 2)
    gap = np.abs(rr - mean)[inner]
    return {"meanGapMm": round(float(gap.mean()), 2), "p95GapMm": round(float(np.percentile(gap, 95)), 2), "arcMm": round(float(arc[-1]), 0)}


def gaps(e1, e2):
    d12 = ndi.distance_transform_edt(~e2)[e1] * MPP; d21 = ndi.distance_transform_edt(~e1)[e2] * MPP
    both = np.r_[d12, d21]
    return {"meanMm": round(float(both.mean()), 2), "p95Mm": round(float(np.percentile(both, 95)), 2), "largestMm": round(float(both.max()), 2),
            "pointsSheet": int(e1.sum()), "pointsPicture": int(e2.sum())}


def by_column(edge):
    """the hairline's lowest row over the forehead, column by column (mm from the middle column, mm over the frame's centre row)."""
    out = {}
    for c in range(440, 761, 20):
        r = np.where(edge[:, c])[0]
        if len(r):
            out[c] = int(r.min())
    return out


if __name__ == "__main__":
    tile = np.asarray(Image.open(PACK + "/A.png").convert("RGB"))[:, :W]
    ren = np.asarray(Image.open(sys.argv[1]).convert("RGB"))[:, -W:]
    th, te, tm = hairline(tile); rh, re_, rm = hairline(ren)
    res = {"hairline": gaps(te, re_), "hairlineRowByColumn": {"sheet": by_column(te), "picture": by_column(re_)},
           "outlineRoughness": {"sheet": roughness(tm), "picture": roughness(rm), "windowMm": WINDOW_MM, "rowsAbove": ROW_EARS}, "mmAPixel": round(MPP, 4)}
    print(json.dumps(res))
    if len(sys.argv) > 2:
        g = (ren * 0.5 + 120).astype(np.uint8)
        g[ndi.binary_dilation(te)] = (0, 0, 0); g[re_] = (255, 40, 40)
        Image.fromarray(g).save(sys.argv[2])
    if len(sys.argv) > 3:
        json.dump({"sheet": np.argwhere(te).tolist(), "picture": np.argwhere(re_).tolist()}, open(sys.argv[3], "w"))
