#!/usr/bin/env python3
"""The table unit's proof sheets: every still beside its approved picture, and the 3x crops.

Called by make_proofs.sh. Reads the stills of out/work/table_proofs/<pass>/ and the /tmp copies of the
approved pictures (never references/approved/ itself). Writes into pipeline/look/bench/<pass>/:

  <view>_<tier>.jpg                 the still (left) beside the approved picture (right), same size, no label
  crop_<name>_<tier>.jpg            a 3x crop of the still (left) beside the same-sized 3x crop of the
                                    approved picture (right); one row for each box of crops.json
  metrics.json                      what was measured on every pair
  <file>.record.json                beside every picture: the full commit, zero changes, the still's own record

Nothing in a picture or in its file name says which pass it is or what changed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import pathlib
import datetime
import zoneinfo

import numpy as np
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
GAP = 16  # px of mid grey between the build and the approved picture
GREY = (64, 64, 64)
VIEWS = [("top", "T"), ("v1", "V1"), ("v2", "V2"), ("v3", "V3")]
TIERS = [("film", 2720, 1530), ("rough", 1280, 720)]
ZOOM = 3


def sha256(path: pathlib.Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def srgb_to_lab(rgb: np.ndarray) -> np.ndarray:
    v = rgb.astype(np.float64) / 255.0
    lin = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = lin @ m.T
    t = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(t > 216 / 24389, np.cbrt(t), ((24389 / 27) * t + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def de2000(a, b) -> float:
    L1, a1, b1 = a
    L2, a2, b2 = b
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cm**7 / (Cm**7 + 25.0**7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360
    h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dLp, dCp = L2 - L1, C2p - C1p
    dhp = h2p - h1p
    if C1p * C2p == 0:
        dhp = 0
    elif dhp > 180:
        dhp -= 360
    elif dhp < -180:
        dhp += 360
    dHp = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dhp) / 2)
    Lm, Cmp = (L1 + L2) / 2, (C1p + C2p) / 2
    if C1p * C2p == 0:
        hm = h1p + h2p
    elif abs(h1p - h2p) <= 180:
        hm = (h1p + h2p) / 2
    else:
        hm = (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2
    T = 1 - 0.17 * math.cos(math.radians(hm - 30)) + 0.24 * math.cos(math.radians(2 * hm)) + 0.32 * math.cos(math.radians(3 * hm + 6)) - 0.20 * math.cos(math.radians(4 * hm - 63))
    dth = 30 * math.exp(-(((hm - 275) / 25) ** 2))
    Rc = 2 * math.sqrt(Cmp**7 / (Cmp**7 + 25.0**7))
    Sl = 1 + 0.015 * (Lm - 50) ** 2 / math.sqrt(20 + (Lm - 50) ** 2)
    Sc = 1 + 0.045 * Cmp
    Sh = 1 + 0.015 * Cmp * T
    Rt = -math.sin(math.radians(2 * dth)) * Rc
    return math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh))


def describe(img: Image.Image) -> dict:
    """Mean colour (CIE Lab, D65), how far L* spreads, and how much fine detail there is (mean size of the
    L* step between neighbouring pixels, at the picture's own pixels)."""
    lab = srgb_to_lab(np.asarray(img.convert("RGB")))
    L = lab[..., 0]
    gx = np.abs(np.diff(L, axis=1)).mean()
    gy = np.abs(np.diff(L, axis=0)).mean()
    mean = lab.reshape(-1, 3).mean(axis=0)
    return {
        "L": round(float(mean[0]), 2), "a": round(float(mean[1]), 2), "b": round(float(mean[2]), 2),
        "C": round(float(math.hypot(mean[1], mean[2])), 2),
        "h": round(float(math.degrees(math.atan2(mean[2], mean[1])) % 360), 1),
        "L_p05": round(float(np.percentile(L, 5)), 2), "L_p95": round(float(np.percentile(L, 95)), 2),
        "L_std": round(float(L.std()), 2),
        "detail": round(float((gx + gy) / 2), 3),
    }


def compare(build: Image.Image, approved: Image.Image) -> dict:
    b, a = describe(build), describe(approved)
    return {
        "build": b, "approved": a,
        "dE2000_of_means": round(de2000((b["L"], b["a"], b["b"]), (a["L"], a["a"], a["b"])), 2),
        "dL": round(b["L"] - a["L"], 2), "dC": round(b["C"] - a["C"], 2),
        "detail_ratio_build_over_approved": round(b["detail"] / a["detail"], 3) if a["detail"] else None,
        "L_spread_ratio_build_over_approved": round((b["L_p95"] - b["L_p05"]) / max(1e-6, a["L_p95"] - a["L_p05"]), 3),
    }


def grid(build: Image.Image, approved: Image.Image, nx=8, ny=5) -> dict:
    """The whole frame against the whole approved picture on a fixed grid of patches."""
    w, h = build.size
    out = []
    for j in range(ny):
        for i in range(nx):
            box = (i * w // nx, j * h // ny, (i + 1) * w // nx, (j + 1) * h // ny)
            c = compare(build.crop(box), approved.crop(box))
            out.append({"col": i, "row": j, "dE2000": c["dE2000_of_means"], "dL": c["dL"], "dC": c["dC"]})
    d = [p["dE2000"] for p in out]
    return {"cols": nx, "rows": ny, "mean_dE2000": round(float(np.mean(d)), 2), "max_dE2000": round(float(np.max(d)), 2), "patches": out}


def beside(left: Image.Image, right: Image.Image) -> Image.Image:
    sheet = Image.new("RGB", (left.width + GAP + right.width, max(left.height, right.height)), GREY)
    sheet.paste(left, (0, 0))
    sheet.paste(right, (left.width + GAP, 0))
    return sheet


def stack(rows: list[Image.Image]) -> Image.Image:
    sheet = Image.new("RGB", (max(r.width for r in rows), sum(r.height for r in rows) + GAP * (len(rows) - 1)), GREY)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height + GAP
    return sheet


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--commit", required=True)
    ap.add_argument("--approved", required=True)
    ap.add_argument("--preset", default="hand.before-draw")
    ap.add_argument("--frame", default="33")
    a = ap.parse_args()
    work, out, approved_dir = pathlib.Path(a.work), pathlib.Path(a.out), pathlib.Path(a.approved)
    assert len(a.commit) == 40, "the full commit is asked for"
    spec = json.loads((HERE / "crops.json").read_text())
    made = datetime.datetime.now(zoneinfo.ZoneInfo("America/Denver")).strftime("%b %-d, %Y, %-I:%M %p MT")
    metrics: dict = {"commit": a.commit, "changes": 0, "made": made, "preset": a.preset, "frame": int(a.frame), "views": {}, "crops": {}}

    def record(path: pathlib.Path, extra: dict) -> None:
        rec = {"made": made, "commit": a.commit, "changes": 0, "what": "table proof", "file": path.name, "sha256": sha256(path), **extra}
        pathlib.Path(str(path) + ".record.json").write_text(json.dumps(rec, indent=2) + "\n")

    stills: dict = {}
    for tier, w, h in TIERS:
        for view, key in VIEWS:
            still_path = work / f"{view}_{tier}.png"
            still_rec = json.loads(pathlib.Path(str(still_path) + ".record.json").read_text())
            assert "+changes" not in still_rec["commit"], f"{still_path} was drawn from a changed tree"
            assert a.commit.startswith(still_rec["commit"]), f"{still_path} is of another commit"
            build = Image.open(still_path).convert("RGB")
            assert build.size == (w, h), (still_path, build.size)
            key_path = approved_dir / f"{key}.png"
            appr = Image.open(key_path).convert("RGB")
            if appr.size != (w, h):
                appr = appr.resize((w, h), Image.LANCZOS)
            stills[(view, tier)] = (build, appr, still_rec, key_path)
            name = out / f"{view}_{tier}.jpg"
            beside(build, appr).save(name, quality=93, subsampling=0)
            g = grid(build, appr)
            metrics["views"][f"{view}_{tier}"] = {"whole": compare(build, appr), "grid": {k: v for k, v in g.items() if k != "patches"}, "patches": g["patches"]}
            record(name, {
                "left": "the build", "right": f"approved picture {key} (a /tmp copy; sha256 {sha256(key_path)})",
                "size": [w, h], "approvedResized": appr.size != Image.open(key_path).size, "tier": tier, "view": still_rec.get("view"),
                "stillSha256": sha256(still_path), "still": still_rec,
            })

    for close in spec.get("closes", []):
        for tier, w, h in TIERS:
            still_path = work / f"{close['name']}_{tier}.png"
            still_rec = json.loads(pathlib.Path(str(still_path) + ".record.json").read_text())
            assert "+changes" not in still_rec["commit"], f"{still_path} was drawn from a changed tree"
            assert a.commit.startswith(still_rec["commit"]), f"{still_path} is of another commit"
            build = Image.open(still_path).convert("RGB")
            assert build.size == (w, h), (still_path, build.size)
            key_path = approved_dir / f"{close['key']}.png"
            x, y, bw, bh = close["approved"]
            appr = Image.open(key_path).convert("RGB").crop((x, y, x + bw, y + bh)).resize((w, h), Image.LANCZOS)
            name = out / f"{close['name']}_{tier}.jpg"
            beside(build, appr).save(name, quality=93, subsampling=0)
            metrics["views"][f"{close['name']}_{tier}"] = {"whole": compare(build, appr)}
            record(name, {
                "left": f"the build, {close['view']} (a free camera: place {close['place']}, aim {close['aim']}, field of view {close['fov']} degrees)",
                "right": f"a part of approved picture {close['key']}, box {close['approved']} at 2720x1530, scaled to the still's size (a /tmp copy; sha256 {sha256(key_path)})",
                "size": [w, h], "tier": tier, "view": close["view"], "stillSha256": sha256(still_path), "still": still_rec,
            })

    for crop in spec["crops"]:
        view = crop["view"]
        for tier, w, h in TIERS:
            build, appr, still_rec, key_path = stills[(view, tier)]
            s = w / 2720.0
            rows, boxes, measured = [], [], []
            for row in crop["rows"]:
                def cut(img, box):
                    x, y, bw, bh = [int(round(v * s)) for v in box]
                    c = img.crop((x, y, x + bw, y + bh))
                    return c, c.resize((c.width * ZOOM, c.height * ZOOM), Image.BICUBIC)
                bc, bz = cut(build, row["build"])
                ac, az = cut(appr, row["approved"])
                rows.append(beside(bz, az))
                boxes.append({"what": row.get("what", crop["name"]), "buildBoxAt2720": row["build"], "approvedBoxAt2720": row["approved"]})
                measured.append({"what": row.get("what", crop["name"]), **compare(bc, ac)})
            name = out / f"crop_{crop['name']}_{tier}.jpg"
            stack(rows).save(name, quality=95, subsampling=0)
            metrics["crops"][f"{crop['name']}_{tier}"] = measured
            record(name, {
                "left": "the build, 3x", "right": f"approved picture {crop['key']}, 3x (a /tmp copy; sha256 {sha256(key_path)})",
                "zoom": ZOOM, "resample": "bicubic", "tier": tier, "view": still_rec.get("view"), "boxes": boxes,
                "stillCommit": still_rec["commit"],
            })

    mpath = out / "metrics.json"
    mpath.write_text(json.dumps(metrics, indent=1) + "\n")
    print(f"make_sheets: {len(list(out.glob('*.jpg')))} pictures and metrics.json in {out}")


if __name__ == "__main__":
    main()
