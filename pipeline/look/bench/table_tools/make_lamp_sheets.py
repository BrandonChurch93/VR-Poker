#!/usr/bin/env python3
"""The lamp pairs of the table: each still (the table from above, the player's seat; lamp on, lamp out; film
and rough) beside its approved picture, and 3x crops of the clear things and the felt by them.

Build left, approved right, as in make_sheets.py, whose helpers this uses. The approved pictures are drawn
with the lamp on; the lamp-out stills stand beside the same pictures. Nothing in a picture says which pass
it is or what changed. With --before FOLDER (stills of an earlier commit, same names) the felt by each clear
thing is also measured against that commit: the share of light left where the shadow falls.
"""
import argparse
import datetime
import json
import pathlib
import zoneinfo

import numpy as np
from PIL import Image

from make_sheets import beside, compare, sha256, stack

VIEWS = [("top", "T"), ("v1", "V1")]
TIERS = [("film", 2720, 1530), ("rough", 1280, 720)]
LAMPS = [("lamp1", "the lamp on"), ("lamp0", "the lamp out")]
ZOOM = 3
# Boxes are [x, y, width, height] at 2720x1530. From above, the build's table is drawn smaller than T's: the
# approved box is scaled to the build box's size, and the record says so.
CROPS = {
    "top": [
        {"what": "the table from above", "build": [1040, 430, 640, 640], "approved": [426, 432, 730, 730]},
        {"what": "the player's glass, the bottle and the ashtray, from above", "build": [1190, 760, 420, 280], "approved": [597, 808, 479, 319]},
    ],
    "v1": [
        {"what": "the bottle and two glasses", "build": [1679, 829, 420, 460], "approved": [1500, 690, 420, 460]},
        {"what": "a whiskey glass (build: the glass at the left seat; approved: the player's)", "build": [850, 873, 220, 250], "approved": [1870, 1280, 220, 250]},
        {"what": "the ashtray", "build": [988, 1126, 320, 180], "approved": [440, 1170, 320, 180]},
    ],
}


def luminance(img: Image.Image) -> np.ndarray:
    a = np.asarray(img.convert("RGB"), dtype=np.float64) / 255.0
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--commit", required=True)
    ap.add_argument("--approved", required=True)
    ap.add_argument("--preset", default="hand.before-draw")
    ap.add_argument("--frame", default="33")
    ap.add_argument("--before", default=None, help="a folder of stills of an earlier commit, same names")
    a = ap.parse_args()
    work, out, approved_dir = pathlib.Path(a.work), pathlib.Path(a.out), pathlib.Path(a.approved)
    assert len(a.commit) == 40, "the full commit is asked for"
    made = datetime.datetime.now(zoneinfo.ZoneInfo("America/Denver")).strftime("%b %-d, %Y, %-I:%M %p MT")
    metrics: dict = {"commit": a.commit, "changes": 0, "made": made, "preset": a.preset, "frame": int(a.frame), "views": {}, "crops": {}, "against": {}}

    def record(path: pathlib.Path, extra: dict) -> None:
        rec = {"made": made, "commit": a.commit, "changes": 0, "what": "table proof", "file": path.name, "sha256": sha256(path), **extra}
        pathlib.Path(str(path) + ".record.json").write_text(json.dumps(rec, indent=2) + "\n")

    for tier, w, h in TIERS:
        s = w / 2720.0
        for view, key in VIEWS:
            key_path = approved_dir / f"{key}.png"
            whole = Image.open(key_path).convert("RGB")
            appr = whole if whole.size == (w, h) else whole.resize((w, h), Image.LANCZOS)
            for lamp, lamp_words in LAMPS:
                stem = f"{view}_{tier}_{lamp}"
                still_path = work / f"{stem}.png"
                still_rec = json.loads(pathlib.Path(str(still_path) + ".record.json").read_text())
                assert "+changes" not in still_rec["commit"], f"{still_path} was drawn from a changed tree"
                assert a.commit.startswith(still_rec["commit"]), f"{still_path} is of another commit"
                build = Image.open(still_path).convert("RGB")
                assert build.size == (w, h), (still_path, build.size)
                name = out / f"{stem}.jpg"
                beside(build, appr).save(name, quality=93, subsampling=0)
                metrics["views"][stem] = {"whole": compare(build, appr)}
                record(name, {
                    "left": f"the build, {lamp_words}", "right": f"approved picture {key}, drawn with the lamp on (a /tmp copy; sha256 {sha256(key_path)})",
                    "size": [w, h], "approvedResized": appr.size != whole.size, "tier": tier, "view": still_rec.get("view"), "lamp": lamp_words,
                    "stillSha256": sha256(still_path), "still": still_rec,
                })
                rows, boxes, measured = [], [], []
                for row in CROPS[view]:
                    bx, by, bw, bh = [int(round(v * s)) for v in row["build"]]
                    bc = build.crop((bx, by, bx + bw, by + bh))
                    ax, ay, aw, ah = [int(round(v * s)) for v in row["approved"]]
                    ac = appr.crop((ax, ay, ax + aw, ay + ah))
                    if ac.size != bc.size:
                        ac = ac.resize(bc.size, Image.LANCZOS)
                    rows.append(beside(bc.resize((bc.width * ZOOM, bc.height * ZOOM), Image.BICUBIC), ac.resize((ac.width * ZOOM, ac.height * ZOOM), Image.BICUBIC)))
                    boxes.append({"what": row["what"], "buildBoxAt2720": row["build"], "approvedBoxAt2720": row["approved"], "approvedBoxScaledToTheBuildBox": row["build"][2:] != row["approved"][2:]})
                    one = {"what": row["what"], **compare(bc, ac)}
                    if a.before:
                        before_path = pathlib.Path(a.before) / f"{stem}.png"
                        if before_path.exists():
                            was = Image.open(before_path).convert("RGB")
                            assert was.size == build.size, (before_path, was.size)
                            now_l = luminance(bc)
                            was_l = luminance(was.crop((bx, by, bx + bw, by + bh)))
                            share = now_l / np.maximum(was_l, 1e-6)
                            lit = was_l > 0.02  # where the earlier still is lit enough to read a share from
                            darker = lit & (share < 0.97)
                            one["againstEarlierCommit"] = {
                                "still": str(before_path), "stillSha256": sha256(before_path),
                                "pointsRead": int(lit.sum()), "pointsDarkerBy3PercentOrMore": int(darker.sum()),
                                "leastShareOfLightLeft": round(float(share[lit].min()), 3) if lit.any() else None,
                                "meanShareWhereDarker": round(float(share[darker].mean()), 3) if darker.any() else None,
                                "meanShareOverTheBox": round(float(now_l[lit].sum() / was_l[lit].sum()), 4) if lit.any() else None,
                            }
                    measured.append(one)
                cname = out / f"crop_{stem}.jpg"
                stack(rows).save(cname, quality=95, subsampling=0)
                metrics["crops"][stem] = measured
                record(cname, {
                    "left": f"the build, {lamp_words}, 3x", "right": f"approved picture {key}, drawn with the lamp on, 3x (a /tmp copy; sha256 {sha256(key_path)})",
                    "zoom": ZOOM, "resample": "bicubic", "tier": tier, "view": still_rec.get("view"), "lamp": lamp_words, "boxes": boxes,
                    "stillCommit": still_rec["commit"],
                })

    mpath = out / "lamp_metrics.json"
    mpath.write_text(json.dumps(metrics, indent=1) + "\n")
    print(f"make_lamp_sheets: {len(list(out.glob('*_lamp?.jpg')))} pictures and lamp_metrics.json in {out}")


if __name__ == "__main__":
    main()
