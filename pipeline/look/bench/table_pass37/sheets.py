#!/usr/bin/env python3
"""The sheets of playerfan.mjs's pictures beside the approved H5 (the lead's B1235 (2), Dec 5, 2026).

  python3 pipeline/look/bench/table_pass37/sheets.py --work DIR --h5 COPY --first NAME --second NAME
          [--caption TEXT] TIER [TIER ...]

DIR: the out/work/table_pass37 the pictures lie in (of the tree they were drawn in). COPY: a copy of
references/approved/VR Poker - R5 H5 - 2720x1530.png outside the repo (the approved file itself is never
opened by a tool); its sha256 goes into the record, to be held against the manifest's line. For each TIER two
JPEGs of quality 90 are written beside this file, each with a .record.json:

  player_fan_near_<tier>.jpg  three tiles of one height, left to right: H5 cut to its fan (H5_CUT); the
                              picture DIR/<first>_near_<tier>.png cut to its middle (NEAR_CUT of a 2720 x 1530
                              picture, scaled for the rough tier's 1280 x 720); DIR/<second>_near_<tier>.png
                              cut the same.
  player_fan_eyes_<tier>.jpg  two tiles: H5 whole, brought to the tier's picture size; the whole picture
                              DIR/<second>_eyes_<tier>.png.

Each picture's own record must name a full commit with no +changes, or this stops. The sheet's record names
both commits (with their parents when they are merges), the tiles in order, what each was read to be (the
tick, the hand, the angle the fan opens) and every input's sha256. --caption: words for the record alone.
Nothing is written in a sheet: no tile says which it is.
"""
import hashlib
import json
import os
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
HERE = os.path.dirname(os.path.abspath(__file__))
H5_NAME = "VR Poker - R5 H5 - 2720x1530.png"
# left, top, right, bottom in H5's 2720 x 1530: the fan and the hand that holds it.
H5_CUT = (480, 790, 1120, 1410)
# the same of a 2720 x 1530 picture of ours aimed at the fan's middle.
NEAR_CUT = (680, 330, 2040, 1270)
PAD = 16
QUALITY = 90
GROUND = (20, 17, 16)


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def flag(args, name, fallback=None):
    if name in args:
        i = args.index(name)
        value = args[i + 1]
        del args[i : i + 2]
        return value
    return fallback


def picture(work, name, shot, tier):
    path = os.path.join(work, f"{name}_{shot}_{tier}.png")
    record = json.load(open(path + ".record.json"))
    if "+" in record["commit"] or len(record["commit"]) != 40 or record["tier"] != tier:
        raise SystemExit(f"{path}: not of a clean full commit of the {tier} tier: {record['commit']} {record['tier']}")
    return path, record


def read_of(path, record):
    return {
        "file": os.path.basename(path),
        "sha256": sha(path),
        "commit": record["commit"],
        "parents": record.get("parents"),
        "made": record.get("made"),
        "preset": record["preset"],
        "seed": record["seed"],
        "tick": record["tick"],
        "hand": record["hand"],
        "head": record["head"],
        "camera": record["camera"],
        "fanOpensDegrees": record["fanOpensDegrees"],
        "eachCardOnDegrees": record["eachCardOnDegrees"],
        "samples": record.get("samples"),
        "format": record.get("format"),
    }


def tiles_to_sheet(tiles, path):
    height = max(t.size[1] for t in tiles)
    out = Image.new("RGB", (PAD + sum(t.size[0] + PAD for t in tiles), height + 2 * PAD), GROUND)
    x = PAD
    for t in tiles:
        out.paste(t, (x, PAD))
        x += t.size[0] + PAD
    out.save(path, "JPEG", quality=QUALITY)
    return out.size


def sheets(work, h5, first, second, tier, caption):
    approved = Image.open(h5).convert("RGB")
    if approved.size != (2720, 1530):
        raise SystemExit(f"{h5}: {approved.size}, not 2720 x 1530")
    near1, r1 = picture(work, first, "near", tier)
    near2, r2 = picture(work, second, "near", tier)
    eyes2, e2 = picture(work, second, "eyes", tier)
    common = {
        **({"caption": caption} if caption else {}),
        "agent": "table_builder_twenty",
        "tier": tier,
        "approved": {"file": f"references/approved/{H5_NAME}", "readFrom": "a copy outside the repo", "sha256": sha(h5)},
        "renderer": r2.get("renderer"),
        "browser": r2.get("browser"),
        "machine": r2.get("machine"),
        "jpegQuality": QUALITY,
        "tools": ["pipeline/look/bench/table_pass37/playerfan.mjs", "pipeline/look/bench/table_pass37/sheets.py"],
    }

    # The near sheet: H5's fan, ours of the first commit, ours of the second.
    ours = []
    for path in (near1, near2):
        im = Image.open(path).convert("RGB")
        if im.size not in ((1280, 720), (2720, 1530)):
            raise SystemExit(f"{path}: {im.size}, not 1280 x 720 or 2720 x 1530")
        k = im.size[0] / 2720
        ours.append(im.crop(tuple(round(v * k) for v in NEAR_CUT)))
    height = ours[0].size[1]
    cut = approved.crop(H5_CUT)
    cut = cut.resize((round(cut.size[0] * height / cut.size[1]), height), Image.LANCZOS)
    path = os.path.join(HERE, f"player_fan_near_{tier}.jpg")
    size = tiles_to_sheet([cut, *ours], path)
    record = {
        "commit": r2["commit"],
        "parents": r2.get("parents"),
        "what": "The player's fan of five cards held up, from his eyes' place aimed at the cards' middle: three tiles of one height",
        "tiles": [
            {"is": f"the approved H5 cut to {H5_CUT}", "sizeInSheet": list(cut.size)},
            {"is": f"ours cut to {NEAR_CUT} of a 2720 x 1530 picture", "sizeInSheet": list(ours[0].size), **read_of(near1, r1)},
            {"is": f"ours cut to {NEAR_CUT} of a 2720 x 1530 picture", "sizeInSheet": list(ours[1].size), **read_of(near2, r2)},
        ],
        **common,
        "size": list(size),
        "sha256": sha(path),
    }
    json.dump(record, open(path + ".record.json", "w"), indent=2)
    open(path + ".record.json", "a").write("\n")
    print(os.path.relpath(path, ROOT), size, os.path.getsize(path), "bytes", r1["commit"], r2["commit"])

    # The eyes sheet: H5 whole, ours of the second commit whole.
    whole = Image.open(eyes2).convert("RGB")
    left = approved if approved.size == whole.size else approved.resize(whole.size, Image.LANCZOS)
    path = os.path.join(HERE, f"player_fan_eyes_{tier}.jpg")
    size = tiles_to_sheet([left, whole], path)
    record = {
        "commit": e2["commit"],
        "parents": e2.get("parents"),
        "what": "The player's fan of five cards held up, from his eyes as the page draws them: two tiles",
        "tiles": [
            {"is": "the approved H5, whole", "sizeInSheet": list(left.size)},
            {"is": "ours, whole", "sizeInSheet": list(whole.size), **read_of(eyes2, e2)},
        ],
        **common,
        "size": list(size),
        "sha256": sha(path),
    }
    json.dump(record, open(path + ".record.json", "w"), indent=2)
    open(path + ".record.json", "a").write("\n")
    print(os.path.relpath(path, ROOT), size, os.path.getsize(path), "bytes", e2["commit"])


ARGS = sys.argv[1:]
WORK = flag(ARGS, "--work")
H5 = flag(ARGS, "--h5")
FIRST = flag(ARGS, "--first")
SECOND = flag(ARGS, "--second")
CAPTION = flag(ARGS, "--caption")
if not (WORK and H5 and FIRST and SECOND and ARGS):
    raise SystemExit(__doc__)
if os.path.abspath(H5).startswith(os.path.join(ROOT, "references", "approved")):
    raise SystemExit("--h5 must be a copy outside references/approved")
for t in ARGS:
    sheets(WORK, H5, FIRST, SECOND, t, CAPTION)
