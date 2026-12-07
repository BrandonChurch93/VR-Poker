#!/usr/bin/env python3
"""THE ROUGH CLAY'S WHOLE OUTLINE BESIDE THE FILM'S, IN ALL SIX GRIP FRAMES (the fan, the glass, the chip; both hands).

knuckle_sheet.py reads the upper outline across the knuckles at the pinched chip only. This reads the whole outline of
the hand's clay as the player's eyes see it in each stretch frame of run_views.ts:

  npx tsx pipeline/look/bench/hands_tools/stretch_dump.mts --tier rough --raw <records> --dump <rough dumps>
  npx tsx pipeline/look/bench/hands_tools/stretch_dump.mts --tier film  --raw <records> --dump <film dumps>
  python3 pipeline/look/bench/hands_tools/outline_all.py --raw <records> --dumps <rough dumps> --film-dumps <film dumps> \
      --out <file.json> [--hands public/models/hands] [--sheet <sheet.jpg>]

--raw holds the frames' records (stretch_<grip>_<side>_rough.png.record.json): only the camera is read from them.
Both clays, posed by the page's own poser, are filled in as the camera sees them (the frame's own pinhole, 2720x1530).
A gap up to --close-px wide (a slit between two fingers) is closed in both fills first. An outline pixel: a filled pixel
with an unfilled one beside it. For every outline pixel of the rough clay, how far the nearest outline pixel of the film
clay lies, and whether the rough one lies inside the film's fill or outside it. Counted apart, on the fills as they
are: the pixels the film clay fills and the rough leaves open (a slit the rough hand shows and the film hand does not),
their largest piece and its place, and the other way round.
Left out: pixels within 2 of the frame's rim (the frame cuts the hand there, not the mesh), and, counted apart, pixels
within --rim-px of either clay's open end at the wrist (the cuff covers it on the page).
Nothing is read from a frame's pixels: no held thing, sleeve or cuff hides any of it here. --sheet draws the two
outlines on white (rough blue, film green, the farthest place ringed red, what the film fills and the rough leaves
open orange), one cell a frame, no words.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "hands_intake"))
from glb import Glb
from rig import mesh_of

W, H = 2720, 1530
a = argparse.ArgumentParser()
a.add_argument("--raw", required=True); a.add_argument("--dumps", required=True); a.add_argument("--film-dumps", required=True)
a.add_argument("--out", required=True); a.add_argument("--hands", default="public/models/hands"); a.add_argument("--film-hands", default="")
a.add_argument("--sheet", default=""); a.add_argument("--rim-px", type=float, default=12.0); a.add_argument("--cell", type=int, default=1340); a.add_argument("--close-px", type=int, default=7)
a = a.parse_args()


def camera(rec):
    c = rec["camera"]; eye = np.array(c["place"]); fwd = np.array(c["aim"]) - eye; fwd /= np.linalg.norm(fwd)
    right = np.cross(fwd, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, fwd); focal = H / 2 / np.tan(np.radians(c["fov"]) / 2)
    def px(p):
        d = p - eye; z = d @ fwd
        return np.c_[W / 2 + (d @ right) / z * focal, H / 2 - (d @ up) / z * focal], z
    return px, focal


def clay(hands, dumps, side, tier, grip):
    m = mesh_of(Glb(f"{hands}/{side}-hand.{tier}.glb"), f"{side}_hand_mesh" if tier == "rough" else f"{side}_hand_clay_mesh"); n = len(m["P"])
    posed = np.fromfile(f"{dumps}/{grip}_{side}_{tier}.posed.f32", dtype=np.float32).reshape(-1, 3)[:n].astype(float)
    F = m["F"]
    if "PART" in m: F = F[(m["PART"][F] == 0).all(axis=1)]
    return posed, F


def open_end(F):
    """The edges that one triangle only holds: the clay's open end (welded by place first, so a seam of the UVs is none)."""
    E = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); E = np.sort(E, axis=1)
    u, c = np.unique(E, axis=0, return_counts=True)
    return u[c == 1]


def fill(P2, F):
    im = Image.new("1", (W, H), 0); d = ImageDraw.Draw(im)
    for t in P2[F]:
        d.polygon([tuple(t[0]), tuple(t[1]), tuple(t[2])], fill=1)
    return np.asarray(im, dtype=bool)


def outline(mask):
    o = mask & ~ndimage.binary_erosion(mask, structure=np.ones((3, 3), bool), border_value=1)
    o[:2, :] = o[-2:, :] = False; o[:, :2] = o[:, -2:] = False
    return o


rep, cells = {}, []
for grip in ("fan", "glass", "chip"):
    for side in ("left", "right"):
        rec = json.load(open(f"{a.raw}/stretch_{grip}_{side}_rough.png.record.json")); px, focal = camera(rec)
        Pr, Fr = clay(a.hands, a.dumps, side, "rough", grip); Pf, Ff = clay(a.film_hands or a.hands, a.film_dumps, side, "film", grip)
        (r2, rz), (f2, fz) = px(Pr), px(Pf)
        Mr, Mf = fill(r2, Fr), fill(f2, Ff)
        # a slit between two fingers a few pixels wide is closed first and counted apart below: the outline read here is
        # the hand's, not the slit's
        sq = np.ones((a.close_px, a.close_px), bool)
        Cr, Cf = ndimage.binary_closing(Mr, structure=sq), ndimage.binary_closing(Mf, structure=sq)
        Or, Of = outline(Cr), outline(Cf)
        lab, n_lab = ndimage.label(Mf & ~Mr); sizes = ndimage.sum(Mf & ~Mr, lab, range(1, n_lab + 1)) if n_lab else np.array([])
        big = int(np.argmax(sizes)) + 1 if n_lab else 0
        by, bx = (ndimage.center_of_mass(lab == big) if big else (0, 0))
        far = ndimage.distance_transform_edt(~Of)
        # the open end at the wrist, of either clay: a band about its drawn edges
        band = Image.new("1", (W, H), 0); bd = ImageDraw.Draw(band)
        # points at one place are made one first, so an edge two charts of the UVs share is not an open end
        for P2, P3, F in ((r2, Pr, Fr), (f2, Pf, Ff)):
            key = np.round(P3 * 1e5).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
            for p, q in open_end(inv.reshape(-1)[F]).tolist():
                bd.line([tuple(P2[first[p]]), tuple(P2[first[q]])], fill=1, width=1)
        near_end = ndimage.distance_transform_edt(~np.asarray(band, dtype=bool)) <= a.rim_px
        ys, xs = np.nonzero(Or); d = far[ys, xs]; inside = Cf[ys, xs]; at_end = near_end[ys, xs]
        keep = ~at_end
        if not keep.any():
            raise SystemExit(f"[outline] {grip} {side}: no outline pixel left")
        dk = d[keep]; k = int(np.argmax(dk)); wy, wx = int(ys[keep][k]), int(xs[keep][k])
        mm_per_px = float(np.median(rz) / focal * 1000)
        row = {
            "frameCommit": rec.get("commit"), "roughTriangles": int(len(Fr)), "filmTriangles": int(len(Ff)),
            "roughOutlinePx": int(keep.sum()), "leftOutAtTheWristsEndPx": int(at_end.sum()),
            "fromTheFilmsOutlinePx": {"mean": round(float(dk.mean()), 2), "the95th": round(float(np.percentile(dk, 95)), 2), "most": round(float(dk.max()), 2)},
            "over2Px": int((dk > 2).sum()), "over4Px": int((dk > 4).sum()),
            "insideTheFilmsFill": {"share": round(float(inside[keep].mean()), 3), "mostPx": round(float(dk[inside[keep]].max(initial=0)), 2)},
            "outsideTheFilmsFill": {"share": round(float((~inside[keep]).mean()), 3), "mostPx": round(float(dk[~inside[keep]].max(initial=0)), 2)},
            "theFarthestAtPx": [wx, wy],
            "filledPx": {"rough": int(Mr.sum()), "film": int(Mf.sum())},
            "theFilmFillsAndTheRoughLeavesOpenPx": {"all": int((Mf & ~Mr).sum()), "pieces": int(n_lab), "theLargest": int(sizes.max()) if n_lab else 0, "theLargestAtPx": [int(round(bx)), int(round(by))]},
            "theRoughFillsAndTheFilmLeavesOpenPx": int((Mr & ~Mf).sum()), "mmAPxAtTheHand": round(mm_per_px, 3),
            "atTheWristsEndPx": {"mean": round(float(d[at_end].mean()), 2), "most": round(float(d[at_end].max()), 2)} if at_end.any() else None,
        }
        rep[f"{grip}_{side}"] = row
        f = row["fromTheFilmsOutlinePx"]
        print(f"[outline] {grip} {side}: the rough clay's outline from the film's: mean {f['mean']} px, 95th {f['the95th']}, most {f['most']} px at {wx},{wy} "
              f"({row['over4Px']} of {row['roughOutlinePx']} px over 4; {row['insideTheFilmsFill']['share']:.0%} inside the film's fill, most {row['insideTheFilmsFill']['mostPx']} px; "
              f"outside most {row['outsideTheFilmsFill']['mostPx']} px); {mm_per_px:.3f} mm a px; the film fills and the rough leaves open {row['theFilmFillsAndTheRoughLeavesOpenPx']['all']} px "
              f"of {row['filledPx']['film']} (largest piece {row['theFilmFillsAndTheRoughLeavesOpenPx']['theLargest']} px at {row['theFilmFillsAndTheRoughLeavesOpenPx']['theLargestAtPx']}); the other way {row['theRoughFillsAndTheFilmLeavesOpenPx']} px")
        if a.sheet:
            C = a.cell; yy, xx = np.nonzero(Mr | Mf); cx, cy = (xx.min() + xx.max()) // 2, (yy.min() + yy.max()) // 2
            x0, y0 = int(min(max(0, cx - C // 2), W - C)), int(min(max(0, cy - C // 2), H - C))
            img = np.full((H, W, 3), 255, np.uint8); img[Mf] = (236, 244, 236); img[Mr & ~Mf] = (228, 232, 248)
            img[Mf & ~Mr] = (240, 150, 0)
            img[ndimage.binary_dilation(Of)] = (0, 150, 60); img[ndimage.binary_dilation(Or)] = (40, 90, 230)
            cell = Image.fromarray(img); ImageDraw.Draw(cell).ellipse([wx - 22, wy - 22, wx + 22, wy + 22], outline=(230, 30, 30), width=3)
            cells.append(cell.crop((x0, y0, x0 + C, y0 + C)))
json.dump(rep, open(a.out, "w"), indent=1)
if a.sheet:
    C, GAP = a.cell, 16
    sheet = Image.new("RGB", (2 * C + 3 * GAP, 3 * C + 4 * GAP), (255, 255, 255))
    for i, c in enumerate(cells):
        sheet.paste(c, (GAP + (i % 2) * (C + GAP), GAP + (i // 2) * (C + GAP)))
    sheet.save(a.sheet, quality=90)
    print(f"[outline] {a.sheet}: {sheet.size[0]}x{sheet.size[1]}, {os.path.getsize(a.sheet) / 1048576:.2f} MB")
