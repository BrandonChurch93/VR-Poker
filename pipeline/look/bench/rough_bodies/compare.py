#!/usr/bin/env python3
"""The numbers and the pairs of a man's rough body beside the film tier's (the lead's rulings B412, 5 and B419).

  python3 pipeline/look/bench/rough_bodies/compare.py <man> <rough dir> <film dir> <out dir> [--before <dir>]

Reads what capture.mjs wrote for the two tiers (the same take, frames, cameras and size) and writes:
  <state>_seat_pair.jpg   the seat's own view, rough (left) beside film (right), every pixel as drawn
  <state>_x3_pair.jpg     the same eye turned to the man, three times closer, rough beside film
  <state>_x3_felt.jpg     the three-times pair with the felt beside each hand outlined (what was measured)
  numbers.json            for each state and camera: the body's outline, rough against film, in pixels
                          (mean, 99th, greatest) and the greatest in mm at the man; the felt beside each
                          hand on the side away from the lamp, 0 to 255, in both tiers, with the man casting
                          and with nothing of his casting; and, with --before, the same of the rough tier
                          before against after.
The felt beside a hand: the points of the felt's plane (y = the table's height) within REACH_M of the point
under the hand, farther from the lamp than it (the side the hand's shadow falls to), inside the felt's
radius, drawn green in both tiers with the man casting nothing, and covered by no part of the man in either.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

FELT_Y = 0.74
FELT_RADIUS = 0.517
REACH_M = 0.14
SHADOW_STEP = 6  # of 255: a pixel the man's shadow darkens by this much or more in the film tier


def load(d, name):
    return np.asarray(Image.open(Path(d) / f"{name}.png").convert("RGB")).astype(np.float64)


def mask_of(d, name):
    return load(d, name).max(axis=2) > 128


def outline(mask):
    edge = mask & ~ndimage.binary_erosion(mask, border_value=1)
    return edge


def outline_numbers(a, b, mm_per_px):
    """Each outline pixel of one to the nearest outline pixel of the other, both ways."""
    ea, eb = outline(a), outline(b)
    if not ea.any() or not eb.any():
        return None
    da = ndimage.distance_transform_edt(~eb)[ea]
    db = ndimage.distance_transform_edt(~ea)[eb]
    d = np.concatenate([da, db])
    return {
        "outlinePixels": [int(ea.sum()), int(eb.sum())],
        "meanPx": round(float(d.mean()), 3),
        "p99Px": round(float(np.percentile(d, 99)), 3),
        "greatestPx": round(float(d.max()), 3),
        "greatestMm": round(float(d.max()) * mm_per_px, 2),
        "mmPerPx": round(mm_per_px, 3),
        "pixelsInOneOnly": int((a ^ b).sum()),
        "pixelsInEither": int((a | b).sum()),
    }


def felt_points(cam, w, h):
    """Where each pixel's ray meets the felt's plane: x, z and whether it meets it in front of the eye."""
    proj = np.array(cam["projection"]).reshape(4, 4).T
    view = np.array(cam["worldInverse"]).reshape(4, 4).T
    inv = np.linalg.inv(proj @ view)
    xs = (np.arange(w) + 0.5) / w * 2 - 1
    ys = 1 - (np.arange(h) + 0.5) / h * 2
    gx, gy = np.meshgrid(xs, ys)
    far = np.stack([gx, gy, np.ones_like(gx), np.ones_like(gx)], axis=-1) @ inv.T
    far = far[..., :3] / far[..., 3:4]
    eye = np.array(cam["place"])
    ray = far - eye
    with np.errstate(divide="ignore", invalid="ignore"):
        t = (FELT_Y - eye[1]) / ray[..., 1]
    hit = eye + ray * t[..., None]
    return hit[..., 0], hit[..., 2], (t > 0) & np.isfinite(t)


def luma(rgb):
    return rgb @ np.array([0.2126, 0.7152, 0.0722])


def main():
    argv = sys.argv[1:]
    before = None
    if "--before" in argv:
        i = argv.index("--before")
        before = argv[i + 1]
        del argv[i : i + 2]
    man, rough, film, out = argv
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    R = json.load(open(Path(rough) / "capture.json"))
    F = json.load(open(Path(film) / "capture.json"))
    B = json.load(open(Path(before) / "capture.json")) if before else None
    w, h = R["size"]["width"], R["size"]["height"]
    numbers = {"man": man, "size": [w, h], "take": R["take"], "rough": {"label": R["label"], "samples": R["samples"]}, "film": {"label": F["label"], "samples": F["samples"]}, "feltReachM": REACH_M, "states": {}}
    for state, rs in R["states"].items():
        fs = F["states"][state]
        row = {"frame": rs["frame"], "does": rs["does"], "castsRough": rs["casts"], "castsFilm": fs["casts"], "cameras": {}}
        for cam_name in ("seat", "x3"):
            cam = rs["cameras"][f"{cam_name}_full"]
            fcam = fs["cameras"][f"{cam_name}_full"]
            same_camera = bool(np.allclose(cam["worldInverse"], fcam["worldInverse"], atol=1e-6) and np.allclose(cam["projection"], fcam["projection"], atol=1e-6))
            eye = np.array(cam["place"])
            seat = np.array(rs["seatAt"])
            seat[1] = 1.0
            depth = float(np.dot(seat - eye, np.array(cam["ahead"])))
            mm_per_px = 2 * depth * np.tan(np.radians(cam["fov"]) / 2) / h * 1000
            c = {"sameCameraInBothTiers": same_camera, "fovDegrees": round(cam["fov"], 3), "depthOfTheManM": round(depth, 3)}
            rb, fb = mask_of(rough, f"{state}_{cam_name}_body"), mask_of(film, f"{state}_{cam_name}_body")
            c["bodyOutlineRoughAgainstFilm"] = outline_numbers(rb, fb, mm_per_px)
            if before:
                c["bodyOutlineRoughAfterAgainstBefore"] = outline_numbers(rb, mask_of(before, f"{state}_{cam_name}_body"), mm_per_px)
            # The felt beside each hand.
            fx, fz, ok = felt_points(cam, w, h)
            pics = {"rough": load(rough, f"{state}_{cam_name}_full"), "film": load(film, f"{state}_{cam_name}_full"), "roughNoCast": load(rough, f"{state}_{cam_name}_nocast"), "filmNoCast": load(film, f"{state}_{cam_name}_nocast")}
            if before:
                pics["before"] = load(before, f"{state}_{cam_name}_full")
                pics["beforeNoCast"] = load(before, f"{state}_{cam_name}_nocast")
            covered = ndimage.binary_dilation(mask_of(rough, f"{state}_{cam_name}_man") | mask_of(film, f"{state}_{cam_name}_man"), iterations=2)
            green = np.ones((h, w), bool)
            for k in ("roughNoCast", "filmNoCast"):
                p = pics[k]
                green &= (p[..., 1] > p[..., 0] * 1.15) & (p[..., 1] > p[..., 2] * 1.15)
            lamp = np.array(rs["lamp"])
            felt = {}
            regions = {}
            for side, hand in rs["hands"].items():
                if hand is None:
                    continue
                hx, hz = hand[0], hand[2]
                away = np.array([hx - lamp[0], hz - lamp[2]])
                away /= np.linalg.norm(away)
                dx, dz = fx - hx, fz - hz
                region = ok & (np.hypot(dx, dz) < REACH_M) & (dx * away[0] + dz * away[1] > 0) & (np.hypot(fx, fz) < FELT_RADIUS) & green & ~covered
                regions[side] = region
                n = int(region.sum())
                e = {"pixels": n, "handAboveFeltM": round(hand[1] - FELT_Y, 3)}
                if n:
                    for k, p in pics.items():
                        e[k] = round(float(luma(p)[region].mean()), 2)
                    e["roughAgainstFilm"] = round(abs(e["rough"] - e["film"]), 2)
                    e["roughNoCastAgainstFilm"] = round(abs(e["roughNoCast"] - e["film"]), 2)
                    e["shadowDepthRough"] = round(e["roughNoCast"] - e["rough"], 2)
                    e["shadowDepthFilm"] = round(e["filmNoCast"] - e["film"], 2)
                    dark = region & (luma(pics["filmNoCast"]) - luma(pics["film"]) >= SHADOW_STEP)
                    e["inFilmsShadow"] = {"pixels": int(dark.sum())}
                    if dark.any():
                        for k, p in pics.items():
                            e["inFilmsShadow"][k] = round(float(luma(p)[dark].mean()), 2)
                        e["inFilmsShadow"]["roughAgainstFilm"] = round(abs(e["inFilmsShadow"]["rough"] - e["inFilmsShadow"]["film"]), 2)
                        e["inFilmsShadow"]["roughNoCastAgainstFilm"] = round(abs(e["inFilmsShadow"]["roughNoCast"] - e["inFilmsShadow"]["film"]), 2)
                    if before:
                        e["afterAgainstBefore"] = round(abs(e["rough"] - e["before"]), 2)
                felt[side] = e
            c["feltBesideHand"] = felt
            # The whole picture, rough against film and (with --before) after against before.
            c["wholePictureMeanAbsRoughAgainstFilm"] = round(float(np.abs(pics["rough"] - pics["film"]).mean()), 2)
            if before:
                c["wholePictureMeanAbsAfterAgainstBefore"] = round(float(np.abs(pics["rough"] - pics["before"]).mean()), 3)
                both = rb & mask_of(before, f"{state}_{cam_name}_body")
                c["onTheBodyMeanAbsAfterAgainstBefore"] = round(float(np.abs(pics["rough"] - pics["before"])[both].mean()), 2) if both.any() else None
            row["cameras"][cam_name] = c
            pair = Image.new("RGB", (w * 2, h))
            pair.paste(Image.fromarray(pics["rough"].astype(np.uint8)), (0, 0))
            pair.paste(Image.fromarray(pics["film"].astype(np.uint8)), (w, 0))
            pair.save(out / f"{state}_{cam_name}_pair.jpg", quality=92)
            if cam_name == "x3":
                marked = pair.copy()
                d = ImageDraw.Draw(marked)
                for side, region in regions.items():
                    edge = region & ~ndimage.binary_erosion(region)
                    ys, xs = np.nonzero(edge)
                    for x, y in zip(xs.tolist(), ys.tolist()):
                        for ox in (0, w):
                            d.point((x + ox, y), fill=(255, 255, 0) if side == "L" else (0, 255, 255))
                marked.save(out / f"{state}_x3_felt.jpg", quality=92)
        numbers["states"][state] = row
    json.dump(numbers, open(out / "numbers.json", "w"), indent=1)
    for state, row in numbers["states"].items():
        for cam_name, c in row["cameras"].items():
            o = c["bodyOutlineRoughAgainstFilm"]
            print(f"{state} ({row['does']}), {cam_name}: outline rough against film mean {o['meanPx']} px, 99th {o['p99Px']} px, greatest {o['greatestPx']} px = {o['greatestMm']} mm at the man")
            for side, e in c["feltBesideHand"].items():
                if e["pixels"]:
                    print(f"    felt beside hand {side} ({e['pixels']} px): rough {e['rough']}, film {e['film']}, differ {e['roughAgainstFilm']}; with nothing of his casting rough {e['roughNoCast']}, film {e['filmNoCast']}; in film's shadow ({e['inFilmsShadow']['pixels']} px): " + (f"rough {e['inFilmsShadow']['rough']}, film {e['inFilmsShadow']['film']}, rough with none {e['inFilmsShadow']['roughNoCast']}" if e['inFilmsShadow']['pixels'] else "none"))
                else:
                    print(f"    felt beside hand {side}: no felt seen")


main()
