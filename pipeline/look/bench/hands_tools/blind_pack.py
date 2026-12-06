#!/usr/bin/env python3
"""
A blind pack for a fresh reviewer: each picture is a tile cut from a COPY of an approved picture on the left and the
build's frame on the right, at one size and one framing. Nothing is written on a picture; what each is stands in
key.json beside them.

  python3 pipeline/look/bench/hands_tools/blind_pack.py --film <folder of run_views frames, film tier> \
      --rough <folder with seat_rough.png> --approved /tmp/appr --out <folder>

--approved is a folder of COPIES of references/approved (H3.png, H5.png): the approved files themselves are never
opened by this tool.
"""
import argparse, hashlib, json, os, sys
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--film", required=True)
ap.add_argument("--rough", required=True)
ap.add_argument("--approved", required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--gap", type=int, default=24)
ap.add_argument("--tier", default="film")
a = ap.parse_args()
if "references/approved" in os.path.abspath(a.approved).replace("\\", "/"):
    sys.exit("--approved must be a folder of copies, never references/approved itself")

GAP_COLOUR = (128, 128, 128)
# Each tile: the approved sheet and the box on it [x0, y0, x1, y1], and the build's frame.
# A studio frame is drawn at H3's own scale and place, so its box is H3's box ("at").
# A seat frame is drawn from the seat's own place at H5's size (run_views.ts, PACK_ZOOM); its record says where the
# hand's knuckles fall on it ("mark"), and its box is laid so they stand where the target hand's knuckles stand in
# the target's box ("knuckles": that pixel of H5, read off the picture by eye).
RIGHT_HAND = {"target": "H5", "box": [1390, 1050, 2720, 1530], "knuckles": [1790, 1240]}
TILES = [
    {"file": "1.png", "what": "at rest: the right hand where the game rests it (restPose), from the seat's place at 1.5x; the target is H5's right hand, which rests on a banded stack",
     **RIGHT_HAND, "frame": "pack_rest_film.png", "mark": "right"},
    {"file": "2.png", "what": "holding the two cards: the left hand in the card fan's grip with two cards, turned as H5's left hand is, from the seat's place at 1.5x; the cards are the bench's plain plates, not the table's printed cards; the target is H5's left hand, which holds five",
     "target": "H5", "box": [0, 800, 1200, 1530], "knuckles": [660, 1140], "frame": "pack_play_film.png", "mark": "left"},
    {"file": "3.png", "what": "a small disc between finger and thumb: the game's pinch holding the table's bottle cap (the table has no chip), where H3's pinch stands; the target is H3's pinch, which holds nothing",
     "target": "H3", "box": [630, 380, 1050, 1240], "frame": "pack_studio_film.png", "at": [630, 380]},
    {"file": "4.png", "what": "the fist on the felt: the right hand's knock (knockPose, knuckles on the felt), from the seat's place at 1.5x; no approved picture has a fist, the target is H5's right hand on the felt",
     **RIGHT_HAND, "frame": "pack_play_film.png", "mark": "right"},
    {"file": "5.png", "what": "the open hand flat: palm to the viewer where H3 has it; the target is H3's open hand",
     "target": "H3", "box": [90, 380, 650, 1240], "frame": "pack_studio_film.png", "at": [90, 380]},
]
WHOLE = {"file": "6.png", "what": "the rough tier from the seat: the whole frame (the fan held, the right hand on the banded stack) beside the whole of H5, both at half size",
         "target": "H5", "frame": "seat_rough.png"}


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def record_of(path):
    r = path + ".record.json"
    return json.load(open(r)) if os.path.exists(r) else None


def view_of(rec):
    """The camera's name and how far it looks below the level, for the key (the lead's ruling B450, 7)."""
    cam = (rec or {}).get("camera")
    if not cam:
        return None
    import math
    d = [cam["aim"][i] - cam["place"][i] for i in range(3)]
    below = math.degrees(math.atan2(-d[1], math.hypot(d[0], d[2])))
    page = (rec or {}).get("page")
    if page == "studio":
        name = "the bench's studio camera (no room; the lens on the hand)"
    elif abs(below - 10.1) < 0.2:
        name = "the page's own view from the seat (room.v1)"
    elif abs(below - 21.8) < 0.2:
        name = "the bench's steeper view from the seat's place (SEAT_CAM)"
    else:
        name = "the bench's own camera from the seat's place"
    return {"name": name, "degreesBelowTheLevel": round(below, 1), "fovDegrees": round(cam["fov"], 2), "place": cam["place"], "aim": cam["aim"]}


def beside(left, right):
    out = Image.new("RGB", (left.width + a.gap + right.width, max(left.height, right.height)), GAP_COLOUR)
    out.paste(left, (0, 0)); out.paste(right, (left.width + a.gap, 0))
    return out


def main():
    os.makedirs(a.out, exist_ok=True)
    appr = {n: Image.open(os.path.join(a.approved, n + ".png")).convert("RGB") for n in ("H3", "H5")}
    key = {"note": "left: a tile cut from a copy of the approved picture; right: the build at the same size. Nothing is written on a picture.", "pictures": []}
    for t in TILES:
        x0, y0, x1, y1 = t["box"]
        frame_path = os.path.join(a.film, t["frame"].replace("_film", "_" + a.tier))
        frame = Image.open(frame_path).convert("RGB")
        rec = record_of(frame_path)
        if "at" in t:
            fx, fy = t["at"]
        else:
            mx, my = rec["marks"][t["mark"]]
            fx, fy = mx - (t["knuckles"][0] - x0), my - (t["knuckles"][1] - y0)
        w, h = x1 - x0, y1 - y0
        fx = max(0, min(frame.width - w, fx)); fy = max(0, min(frame.height - h, fy))
        img = beside(appr[t["target"]].crop((x0, y0, x1, y1)), frame.crop((fx, fy, fx + w, fy + h)))
        out = os.path.join(a.out, t["file"]); img.save(out)
        key["pictures"].append({"file": t["file"], "what": t["what"], "left": {"copyOf": t["target"], "box": t["box"], **({"knuckles": t["knuckles"]} if "knuckles" in t else {})},
                                "right": {"frame": t["frame"], "tier": a.tier, "box": [fx, fy, fx + w, fy + h], "camera": rec.get("camera") if rec else None, "view": view_of(rec), "knuckles": rec["marks"][t["mark"]] if "mark" in t else None, "frameSha256": sha(frame_path), "commit": rec.get("commit") if rec else None},
                                "sha256": sha(out)})
    frame_path = os.path.join(a.rough, WHOLE["frame"])
    frame = Image.open(frame_path).convert("RGB")
    h5 = appr["H5"]
    half = lambda im: im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    img = beside(half(h5), half(frame.resize(h5.size, Image.LANCZOS) if frame.size != h5.size else frame))
    out = os.path.join(a.out, WHOLE["file"]); img.save(out)
    rec = record_of(frame_path)
    key["pictures"].append({"file": WHOLE["file"], "what": WHOLE["what"], "left": {"copyOf": "H5", "box": [0, 0, h5.width, h5.height], "scale": 0.5},
                            "right": {"frame": WHOLE["frame"], "tier": "rough", "frameSize": list(frame.size), "scale": 0.5, "view": view_of(rec), "frameSha256": sha(frame_path), "commit": rec.get("commit") if rec else None},
                            "sha256": sha(out)})
    json.dump(key, open(os.path.join(a.out, "key.json"), "w"), indent=1)
    print(f"[pack] {len(key['pictures'])} pictures -> {a.out}")


main()
