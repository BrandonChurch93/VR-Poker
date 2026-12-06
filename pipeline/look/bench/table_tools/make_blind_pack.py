#!/usr/bin/env python3
"""A pack for a reader who has not seen the work: the clear things of the table, each 3x beside the approved
picture, and the player's whole view on both tiers. Nothing is written on a picture; the file names are
numbers; what each one is stands in key.json beside them, for whoever sets the reader to work.

  python3 pipeline/look/bench/table_tools/make_blind_pack.py --work out/work/table_proofs/table_pass24.lamp \
      --out pipeline/look/bench/table_pass24/blind --commit <full commit> --approved /tmp/approved

The stills are make_lamp_pairs.sh's (drawn from a clean commit; their records are checked here). Only /tmp
copies of the approved pictures are read. Left is always the build, right always the approved picture.
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import zoneinfo

from PIL import Image

from make_sheets import beside, compare, sha256

ZOOM = 3
# Boxes are [x, y, width, height] at 2720x1530 (make_lamp_sheets.py's own).
PAIRS = [
    {"file": "1.jpg", "still": "v1_film_lamp1", "key": "V1", "what": "the bottle and two glasses", "build": [1679, 829, 420, 460], "approved": [1500, 690, 420, 460]},
    {"file": "2.jpg", "still": "v1_film_lamp1", "key": "V1", "what": "a whiskey glass (build: the glass at the left seat; approved: the player's)", "build": [850, 873, 220, 250], "approved": [1870, 1280, 220, 250]},
    {"file": "3.jpg", "still": "v1_film_lamp1", "key": "V1", "what": "the ashtray", "build": [988, 1126, 320, 180], "approved": [440, 1170, 320, 180]},
    {"file": "4.jpg", "still": "top_film_lamp1", "key": "T", "what": "the player's glass, the bottle and the ashtray, from above", "build": [1190, 760, 420, 280], "approved": [597, 808, 479, 319]},
]
WHOLES = [
    {"file": "5.jpg", "still": "v1_film_lamp1", "key": "V1", "what": "the player's whole view, film tier, 2720x1530", "size": [2720, 1530]},
    {"file": "6.jpg", "still": "v1_rough_lamp1", "key": "V1", "what": "the player's whole view, rough tier, 1280x720 (the approved picture made the same size)", "size": [1280, 720]},
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--commit", required=True)
    ap.add_argument("--approved", required=True)
    a = ap.parse_args()
    work, out, approved_dir = pathlib.Path(a.work), pathlib.Path(a.out), pathlib.Path(a.approved)
    assert len(a.commit) == 40, "the full commit is asked for"
    out.mkdir(parents=True, exist_ok=True)
    made = datetime.datetime.now(zoneinfo.ZoneInfo("America/Denver")).strftime("%b %-d, %Y, %-I:%M %p MT")

    def still_of(stem: str) -> tuple[Image.Image, dict, pathlib.Path]:
        path = work / f"{stem}.png"
        rec = json.loads(pathlib.Path(str(path) + ".record.json").read_text())
        assert "+changes" not in rec["commit"], f"{path} was drawn from a changed tree"
        assert a.commit.startswith(rec["commit"]), f"{path} is of another commit"
        return Image.open(path).convert("RGB"), rec, path

    def record(path: pathlib.Path, extra: dict) -> None:
        rec = {"made": made, "commit": a.commit, "changes": 0, "what": "table proof, blind pack", "file": path.name, "sha256": sha256(path), **extra}
        pathlib.Path(str(path) + ".record.json").write_text(json.dumps(rec, indent=2) + "\n")

    key: dict = {
        "commit": a.commit, "changes": 0, "made": made,
        "how": "left: the build; right: the approved picture (a /tmp copy). The lamp is on in every picture. Nothing is written on a picture.",
        "pictures": [],
    }
    for p in PAIRS:
        build, rec, path = still_of(p["still"])
        key_path = approved_dir / f"{p['key']}.png"
        appr = Image.open(key_path).convert("RGB")
        bx, by, bw, bh = p["build"]
        ax, ay, aw, ah = p["approved"]
        bc = build.crop((bx, by, bx + bw, by + bh))
        ac = appr.crop((ax, ay, ax + aw, ay + ah))
        if ac.size != bc.size:
            ac = ac.resize(bc.size, Image.LANCZOS)
        sheet = beside(bc.resize((bc.width * ZOOM, bc.height * ZOOM), Image.BICUBIC), ac.resize((ac.width * ZOOM, ac.height * ZOOM), Image.BICUBIC))
        name = out / p["file"]
        sheet.save(name, quality=95, subsampling=0)
        row = {
            "file": p["file"], "what": p["what"], "zoom": ZOOM, "tier": rec.get("tier"), "view": rec.get("view"),
            "buildBoxAt2720": p["build"], "approvedBoxAt2720": p["approved"], "approvedBoxScaledToTheBuildBox": p["build"][2:] != p["approved"][2:],
            "approved": p["key"], "approvedSha256": sha256(key_path), "stillSha256": sha256(path), "measured": compare(bc, ac),
        }
        key["pictures"].append(row)
        record(name, {**row, "still": rec})
    for w in WHOLES:
        build, rec, path = still_of(w["still"])
        key_path = approved_dir / f"{w['key']}.png"
        whole = Image.open(key_path).convert("RGB")
        assert list(build.size) == w["size"], (path, build.size)
        appr = whole if whole.size == build.size else whole.resize(build.size, Image.LANCZOS)
        name = out / w["file"]
        beside(build, appr).save(name, quality=93, subsampling=0)
        row = {
            "file": w["file"], "what": w["what"], "tier": rec.get("tier"), "view": rec.get("view"), "size": w["size"],
            "approved": w["key"], "approvedSha256": sha256(key_path), "approvedResized": appr.size != whole.size, "stillSha256": sha256(path), "measured": compare(build, appr),
        }
        key["pictures"].append(row)
        record(name, {**row, "still": rec})
    (out / "key.json").write_text(json.dumps(key, indent=1) + "\n")
    print(f"make_blind_pack: {len(key['pictures'])} pictures and key.json in {out}")


if __name__ == "__main__":
    main()
