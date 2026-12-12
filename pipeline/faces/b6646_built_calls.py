#!/usr/bin/env python3
"""B6646 (2)-(7):
- Writes pipeline/faces/b6644_blind_grade.md (frozen rule 644c10d0e vs four blind readings, misses first).
- Writes pipeline/faces/b6646_built_calls_print.md:
  (2) 12 approved eyes blind readings (middle, least..greatest) beside frozen rule.
  (3) Untouched frozen rule 644c10d0e vs exact judge on Sal & Vince built rest eyes (plus Donnie).
  (4)-(5) All 24 built-eye lines (16 Vince/Donnie + 8 Sal) IPD-scaled vs blind [least..greatest] ± 2 px.
  (6) Sal laugh band centre by (2) (same formula, no edit to test files)."""
import hashlib
import json
import statistics
import sys
import numpy as np
from PIL import Image
from pathlib import Path

sys.path.insert(0, "/dev/shm/b6327_repo/pipeline/faces")
from b6636_frozen_rule import frozen_rule

DRAW = Path("/dev/shm/b6565_exact_judge_draw")
REPO = Path("/dev/shm/b6327_repo")
FROZEN_COMMIT = "644c10d0eed315e436bcd2dd4211ba45f2889e3e"

FROZEN_COPY = {
    "F1 rest VL":  (339, 361, 23, "iris-at-lid"),
    "F1 rest VR":  (337, 359, 23, "iris-at-lid"),
    "F1 laugh VL": (334, 349, 16, "white-over-iris"),
    "F1 laugh VR": (330, 346, 17, "iris-at-lid"),
    "F2 rest VL":  (379, 398, 20, "iris-at-lid"),
    "F2 rest VR":  (375, 397, 23, "iris-at-lid"),
    "F2 laugh VL": (377, 389, 13, "iris-at-lid"),
    "F2 laugh VR": (375, 387, 13, "iris-at-lid"),
    "F3 rest VL":  (353, 375, 23, "iris-at-lid"),
    "F3 rest VR":  (352, 374, 23, "iris-at-lid"),
    "F3 laugh VL": (347, 365, 19, "iris-at-lid"),
    "F3 laugh VR": (349, 363, 15, "iris-at-lid"),
}

READERS = {
    "ka7_eye": {
        1: [(339, 363, 25)], 2: [(349, 364, 16)], 3: [(379, 402, 24)],
        4: [(337, 360, 24)], 5: [(331, 346, 16)], 6: [(353, 375, 23)],
        7: [(379, 389, 11)], 8: [(352, 374, 23)], 9: [(377, 387, 11)],
        10: [(349, 362, 14)], 11: [(377, 400, 24)], 12: [(334, 349, 16)],
    },
    "ka7_cnt": {
        1: [(339, 363, 25)], 2: [(349, 364, 16)], 3: [(379, 401, 23)],
        4: [(337, 359, 23)], 5: [(331, 346, 16)], 6: [(353, 375, 23)],
        7: [(379, 389, 11)], 8: [(351, 375, 25)], 9: [(377, 387, 11)],
        10: [(348, 362, 15)], 11: [(377, 399, 23)], 12: [(334, 348, 15)],
    },
    "mo2_eye": {
        1: [(339, 363, 25)], 2: [(349, 363, 15)], 3: [(379, 401, 23)],
        4: [(337, 360, 24), (337, 358, 22)], 5: [(331, 346, 16)], 6: [(353, 374, 22)],
        7: [(379, 388, 10), (379, 390, 12)], 8: [(352, 373, 22)], 9: [(377, 386, 10)],
        10: [(349, 361, 13)], 11: [(377, 399, 23)], 12: [(334, 348, 15)],
    },
    "mo2_cnt": {
        1: [(339, 363, 25)], 2: [(350, 365, 16)], 3: [(379, 400, 22)],
        4: [(337, 360, 24)], 5: [(332, 346, 15)], 6: [(352, 374, 23)],
        7: [(379, 390, 12)], 8: [(351, 373, 23)], 9: [(378, 387, 10)],
        10: [(349, 361, 13)], 11: [(377, 399, 23)], 12: [(334, 349, 16)],
    },
}

COPY_IPD = {
    "F1 rest": 188.02, "F1 laugh": 181.01,
    "F2 rest": 167.01, "F2 laugh": 166.00,
    "F3 rest": 154.00, "F3 laugh": 151.00,
}

BUILT = [
    ("sal_film_rest.png",   "R (VL)", "F1 rest VL",  107, 154, 179.03, 28, 140, 167),
    ("sal_film_rest.png",   "L (VR)", "F1 rest VR",  286, 151, 179.03, 27, 139, 165),
    ("sal_film_f103.png",   "R (VL)", "F1 laugh VL", 105, 148, 181.01, 18, 134, 151),
    ("sal_film_f103.png",   "L (VR)", "F1 laugh VR", 286, 150, 181.01, 15, 139, 153),
    ("sal_rough_rest.png",  "R (VL)", "F1 rest VL",  106, 151, 180.00, 27, 141, 167),
    ("sal_rough_rest.png",  "L (VR)", "F1 rest VR",  286, 150, 180.00, 26, 140, 165),
    ("sal_rough_f103.png",  "R (VL)", "F1 laugh VL", 105, 148, 181.04, 16, 138, 153),
    ("sal_rough_f103.png",  "L (VR)", "F1 laugh VR", 286, 152, 181.04, 15, 141, 155),
    ("vince_film_rest.png", "R (VL)", "F2 rest VL",  131, 159, 166.08, 20, 155, 174),
    ("vince_film_rest.png", "L (VR)", "F2 rest VR",  297, 164, 166.08, 19, 152, 170),
    ("vince_film_c621.png", "R (VL)", "F2 laugh VL", 126, 161, 161.25,  7, 159, 165),
    ("vince_film_c621.png", "L (VR)", "F2 laugh VR", 287, 152, 161.25,  7, 148, 154),
    ("vince_rough_rest.png","R (VL)", "F2 rest VL",  132, 163, 170.00, 20, 155, 174),
    ("vince_rough_rest.png","L (VR)", "F2 rest VR",  302, 162, 170.00, 19, 153, 171),
    ("vince_rough_c621.png","R (VL)", "F2 laugh VL", 126, 162, 161.31,  7, 159, 165),
    ("vince_rough_c621.png","L (VR)", "F2 laugh VR", 287, 152, 161.31,  7, 148, 154),
    ("donnie_film_rest.png", "R (VL)", "F3 rest VL",  168, 192, 147.00, 23, 174, 196),
    ("donnie_film_rest.png", "L (VR)", "F3 rest VR",  315, 193, 147.00, 22, 174, 195),
    ("donnie_film_f133.png", "R (VL)", "F3 laugh VL", 164, 182, 152.01, 13, 174, 186),
    ("donnie_film_f133.png", "L (VR)", "F3 laugh VR", 316, 180, 152.01, 13, 173, 185),
    ("donnie_rough_rest.png","R (VL)", "F3 rest VL",  167, 194, 148.00, 22, 174, 195),
    ("donnie_rough_rest.png","L (VR)", "F3 rest VR",  315, 193, 148.00, 21, 174, 194),
    ("donnie_rough_f133.png","R (VL)", "F3 laugh VL", 163, 182, 154.05, 13, 174, 186),
    ("donnie_rough_f133.png","L (VR)", "F3 laugh VR", 317, 178, 154.05, 12, 174, 185),
]

def fmt_d(d: int) -> str:
    return f"+{d}" if d > 0 else str(d)

def call_verdict(val: float, lo: int, hi: int) -> str:
    if val > hi + 2.0:
        return "MORE OPEN"
    if val < lo - 2.0:
        return "LESS OPEN"
    return "NOT TOLD APART"

def main():
    with open(REPO / "pipeline/faces/b6623_blind_lot_key.json") as f:
        lot_data = json.load(f)
    key = {item["blind_number"]: item["eye"] for item in lot_data["lot"]}
    sheet_sha = lot_data["blind_sheet_sha256"]

    # 1. Write pipeline/faces/b6644_blind_grade.md
    grade_rows = []
    for cell in range(1, 13):
        eye = key[cell]
        rt, rb, ro, br = FROZEN_COPY[eye]
        max_do = 0
        max_de = 0
        det = {}
        for rk in ("ka7_eye", "ka7_cnt", "mo2_eye", "mo2_cnt"):
            parts = []
            for (t, b, o) in READERS[rk][cell]:
                dt, db, do = rt - t, rb - b, ro - o
                max_do = max(max_do, abs(do))
                max_de = max(max_de, abs(dt), abs(db))
                parts.append(f"{t}/{b}/{o} (dT {fmt_d(dt)}, dB {fmt_d(db)}, dO {fmt_d(do)})")
            det[rk] = " or ".join(parts)
        grade_rows.append((max_do, max_de, cell, eye, rt, rb, ro, br, det))
    grade_rows.sort(key=lambda r: (-r[0], -r[1], r[2]))

    g_lines = [
        "# B6644 Blind Grade: Frozen Rule (`644c10d0e`) vs Four Blind Readings (Sheet `m532`)",
        "",
        f"- Frozen rule commit: `{FROZEN_COMMIT}` (`pipeline/faces/b6636_frozen_rule.py`, untouched)",
        f"- Blind sheet `b6623_blind_12_copy_eyes_8x.png` sha256: `{sheet_sha}`",
        "- Copy sha256s: `F1.png` `bb137d2b8b30864b535bd3002abfbdac223df0c54fc13c3c3a1e4eae45038dbd`; `F2.png` `3fb0dfb9e2d3dc1defa93af45a5feadb40d270a36db7d2cba0a33229b8c0a3a5`; `F3.png` `0fdc9fa0c9c6d4aad9e889a42443198e76d12acf70dc91f5cbd54c634758d4ff`",
        "- Differences are signed `frozen_rule - reader` in px (`dT` at TOP, `dB` at BOTTOM, `dO` in OPENING), sorted misses first.",
        "",
        "| Rank | Cell | Eye | Frozen (TOP/BOT/OPEN, Branch) | ka7 by eye | ka7 by count | mo2 by eye | mo2 by count |",
        "|---:|---:|---|---|---|---|---|---|",
    ]
    for i, (mo, me, cell, eye, rt, rb, ro, br, det) in enumerate(grade_rows, 1):
        g_lines.append(
            f"| {i} | {cell} | {eye} | {rt}/{rb}/{ro} (`{br}`) | {det['ka7_eye']} | {det['ka7_cnt']} | {det['mo2_eye']} | {det['mo2_cnt']} |"
        )
    (REPO / "pipeline/faces/b6644_blind_grade.md").write_text("\n".join(g_lines) + "\n")

    # 2. Compute B6646 (2)-(6) and write pipeline/faces/b6646_built_calls_print.md
    blind_ref = {}
    for cell in range(1, 13):
        eye = key[cell]
        all_o = []
        four_o = []
        for rk in ("ka7_eye", "ka7_cnt", "mo2_eye", "mo2_cnt"):
            os_ = [o for (_, _, o) in READERS[rk][cell]]
            all_o.extend(os_)
            four_o.append(sum(os_) / len(os_))
        blind_ref[eye] = (statistics.median(four_o), min(all_o), max(all_o), FROZEN_COPY[eye][2])

    cache = {}
    def load_still(fn):
        if fn not in cache:
            p = DRAW / fn
            cache[fn] = (np.array(Image.open(p).convert("RGB"), dtype=np.float32), hashlib.sha256(p.read_bytes()).hexdigest()[:12])
        return cache[fn]

    out = [
        "# B6646 Print: Blind Reference, Built-Rest Control, 24 Built-Eye Calls, & Sal Laugh Band Centre",
        "",
        f"- Frozen rule commit: `{FROZEN_COMMIT}` (untouched)",
        f"- Blind sheet sha256: `{sheet_sha}`",
        "- Note (B6581 (3)): On a still of the build the opening is the exact judge's and never the reader's; the frozen rule's count is printed beside it. Scale to approved copy is set by IPD ratio `scale = IPD_copy / IPD_still`.",
        "",
        "## 1. B6646 (2) — Twelve Approved Eyes: Four Blind Readings (Middle, Least..Greatest) & Frozen Rule Aside",
        "",
        "| Cell | Eye | Blind Middle | Blind Least..Greatest | ±2 px Band | Frozen Rule (aside) |",
        "|---:|---|---:|---|---|---:|",
    ]
    for cell in range(1, 13):
        eye = key[cell]
        med, lo, hi, fc = blind_ref[eye]
        out.append(f"| {cell} | {eye} | {med:.1f} | {lo}..{hi} | {lo-2}..{hi+2} | {fc} |")

    out.extend([
        "",
        "## 2. B6646 (3) — Untouched Frozen Rule (`644c10d0e`) vs Exact Judge on Sal & Vince Built Rest Eyes (Misses >1 px First; Donnie Beside)",
        "",
        "| Still (PNG sha256) | Eye | x | Exact Judge | Frozen Rule (Branch) | Diff (px) | Status |",
        "|---|---|---:|---|---|---:|---|",
    ])
    rest_rows = []
    for fn, side, ceye, cx, cy, sipd, j_open, jt, jb in BUILT:
        if "rest" not in fn:
            continue
        arr, sha = load_still(fn)
        r_open, rt, rb, br = frozen_rule(arr, cx, cy)
        diff = r_open - j_open
        status = "MISS (>1 px)" if abs(diff) > 1 else "within 1 px"
        rest_rows.append((-abs(diff), fn, sha, side, cx, j_open, jt, jb, r_open, rt, rb, br, diff, status))
    rest_rows.sort(key=lambda x: (x[0], x[1], x[3]))
    for _, fn, sha, side, cx, j_open, jt, jb, r_open, rt, rb, br, diff, status in rest_rows:
        out.append(f"| `{fn}` (`{sha}`) | {side} | {cx} | {j_open} ({jt}..{jb}) | {r_open} ({rt}..{rb}, `{br}`) | {fmt_d(diff)} | {status} |")

    out.extend([
        "",
        "## 3. B6646 (4)-(5) — 24 Built-Eye Findings (16 Vince & Donnie + 8 Sal) at Approved Scale (`IPD_copy / IPD_still`)",
        "",
        "| Still (PNG sha256) | Eye | Approved Eye | Scale (`IPD_copy/IPD_still`) | Exact Judge -> Scaled | Verdict (Exact Judge) | Frozen Rule -> Scaled (aside) | Blind Middle `[least..greatest]` (`±2 px`) |",
        "|---|---|---|---|---|---|---|---|",
    ])
    for fn, side, ceye, cx, cy, sipd, j_open, jt, jb in BUILT:
        arr, sha = load_still(fn)
        r_open, rt, rb, br = frozen_rule(arr, cx, cy)
        pose_key = " ".join(ceye.split()[:2])
        cipd = COPY_IPD[pose_key]
        scale = cipd / sipd
        js = j_open * scale
        rs = r_open * scale
        med, lo, hi, fc = blind_ref[ceye]
        vj = call_verdict(js, lo, hi)
        vr = call_verdict(rs, lo, hi)
        aside = f"{r_open} -> {rs:.2f}" if vr == vj else f"{r_open} -> {rs:.2f} (rule says {vr})"
        out.append(
            f"| `{fn}` (`{sha}`) | {side} | {ceye} | {scale:.4f} (`{cipd:.2f}/{sipd:.2f}`) | {j_open} -> {js:.2f} | **{vj}** | {aside} | {med:.1f} `[{lo}..{hi}]` (`{lo-2}..{hi+2}`) |"
        )

    rVL, _, _, _ = blind_ref["F1 rest VL"]
    rVR, _, _, _ = blind_ref["F1 rest VR"]
    lVL, _, _, _ = blind_ref["F1 laugh VL"]
    lVR, _, _, _ = blind_ref["F1 laugh VR"]
    raw_VL, raw_VR = lVL / rVL, lVR / rVR
    raw_mean = 0.5 * (raw_VL + raw_VR)
    ipd_fac = COPY_IPD["F1 rest"] / COPY_IPD["F1 laugh"]
    out.extend([
        "",
        "## 4. B6646 (6) — Sal Laugh Band Centre by (2) (Same Formula, No Edit to Test Files)",
        "",
        "- Test files carrying `[0.536, 0.736]` (centred on `0.636`, `±0.100`, untouched): `tests/faces.laugh-shapes.test.ts:170,179-180`, `tests/faces.laugh-squeeze.test.ts:100,103`, `tests/faces.smile-scowl.test.ts:343-344`.",
        f"- Blind middles on `F1` by (2): `F1 rest VL = {rVL:.1f}`, `F1 rest VR = {rVR:.1f}`, `F1 laugh VL = {lVL:.1f}`, `F1 laugh VR = {lVR:.1f}`.",
        f"- Raw `laugh / rest` ratio: `VL = {raw_VL:.3f}`, `VR = {raw_VR:.3f}`, two-eye mean = `{raw_mean:.3f}` (sum ratio `{(lVL+lVR)/(rVL+rVR):.3f}`).",
        f"- IPD-scaled `laugh / rest` ratio (`× 188.02 / 181.01 = {ipd_fac:.4f}`): `VL = {raw_VL*ipd_fac:.3f}`, `VR = {raw_VR*ipd_fac:.3f}`, two-eye mean = `{raw_mean*ipd_fac:.3f}`.",
    ])
    (REPO / "pipeline/faces/b6646_built_calls_print.md").write_text("\n".join(out) + "\n")
    print("WROTE b6644_blind_grade.md and b6646_built_calls_print.md OK")

if __name__ == "__main__":
    main()
