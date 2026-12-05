#!/usr/bin/env python3
"""Numbers from a seat still, the same ones Pass 1 measured: the man's widths on four rows against approved V1 and
six colour patches against V1's.

  python3 pipeline/generated/seat_metrics.py <dir with rest.film.png and plate.film.png> <V1 copy under /tmp> <out.json> [label]

The stills are capture_seat.mjs's (2720 x 1530, the player's eye, film). V1 is read from a COPY only (never from
references/approved). Widths: a pixel is the man's where any channel differs by over 40 from the same still with the man
switched off (plate), in 2 of 3 rows; the span runs from his outermost left to his outermost right pixel on the row
(a shadow he casts on the wall may count). V1's spans are STATED by Sal's Pass 26 record (510/558/632/667 px), not
measured here: V1 has no plate. Patches: median RGB of 24 x 24 px at places picked by eye on Pass 1's pictures; if the
built man's outline moves, a place may fall on another part: patches_drawn.png shows where each one fell.
"""
import sys, os, json, subprocess
import numpy as np
from PIL import Image, ImageDraw

V1S = {"700": 510, "760": 558, "820": 632, "840": 667}
HAND_P26 = {"700": 530, "760": 578, "820": 636, "840": 650}
PASS1 = {"700": 603, "760": 608, "820": 623, "840": 648}        # Pass 1's generated trial, MEASURED in generated_men_pass1/picture_metrics.json
PATCH = {  # centre x, y in the 2720 x 1530 frame: (on the built man, on V1)
    "sleeve (his right upper arm)": ((1090, 690), (1090, 800)),
    "lapel (his right)": ((1230, 690), (1215, 745)),
    "waistcoat": ((1310, 790), (1300, 840)),
    "shirt": ((1316, 690), (1335, 745)),
    "tie": ((1362, 712), (1372, 790)),
    "back of his right hand": ((1190, 862), (1120, 935)),
}

def spans(rest, plate):
    d = np.abs(np.asarray(rest).astype(int) - np.asarray(plate).astype(int)).max(2) > 40; out = {}
    for y in (700, 760, 820, 840):
        row = d[y - 1:y + 2].sum(0) >= 2; xs = np.where(row[900:1850])[0] + 900
        runs = [r for r in np.split(xs, np.where(np.diff(xs) > 1)[0] + 1) if len(r) >= 6]
        out[str(y)] = dict(xL=int(runs[0][0]), xR=int(runs[-1][-1]), span=int(runs[-1][-1] - runs[0][0] + 1), pctVsV1=round(100.0 * (runs[-1][-1] - runs[0][0] + 1 - V1S[str(y)]) / V1S[str(y)], 2)) if runs else None
    return out

def measure(seat_dir, v1_path, out_path, label="built"):
    assert not os.path.abspath(v1_path).count("references/approved"), "V1 is read from a copy under /tmp only"
    op = lambda p: Image.open(p).convert("RGB")
    rest = op(os.path.join(seat_dir, "rest.film.png")); plate = op(os.path.join(seat_dir, "plate.film.png")); v1 = op(v1_path)
    assert rest.size == plate.size == v1.size == (2720, 1530), (rest.size, plate.size, v1.size)
    rec = dict(label=label, still=os.path.join(seat_dir, "rest.film.png"), widthsPx=dict(v1SpansStatedBySalPass26=V1S, handBuiltSpansStatedBySalPass26=HAND_P26, pass1GeneratedMeasured=PASS1, built=spans(rest, plate)), colourPatches={})
    box = (920, 340, 1800, 980); drawn = [rest.crop(box), v1.crop(box)]
    for nm, places in PATCH.items():
        row = {}
        for k, im, (x, y), dr in (("built", rest, places[0], drawn[0]), ("v1", v1, places[1], drawn[1])):
            row[k] = [int(c) for c in np.median(np.asarray(im.crop((x - 12, y - 12, x + 12, y + 12))).reshape(-1, 3), 0)]
            ImageDraw.Draw(dr).rectangle((x - 12 - box[0], y - 12 - box[1], x + 12 - box[0], y + 12 - box[1]), outline=(0, 255, 0), width=2)
        row["distToV1"] = round(float(np.linalg.norm(np.array(row["built"]) - np.array(row["v1"]))), 1); rec["colourPatches"][nm] = row
    s = Image.new("RGB", (880 * 2, 640)); s.paste(drawn[0], (0, 0)); s.paste(drawn[1], (880, 0))
    s.resize((880, 320), Image.LANCZOS).save(os.path.join(os.path.dirname(os.path.abspath(out_path)), "patches_drawn.png"))
    git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
    rec["madeAt"] = dict(codeCommit=git("rev-parse", "HEAD"), uncommittedChanges=git("status", "--short") or "none")
    json.dump(rec, open(out_path, "w"), indent=1)
    print(f"SEAT {label}: widths on rows 700/760/820/840 of the 2720x1530 still (MEASURED) against V1's spans (STATED by Sal's Pass 26 record)")
    for y, s_ in rec["widthsPx"]["built"].items():
        print(f"  row {y}: " + (f"{s_['span']} px  {s_['pctVsV1']:+.2f} % against V1 {V1S[y]}   (Pass 1 trial {PASS1[y]}, hand-built Pass 26 {HAND_P26[y]})" if s_ else "no stretch of the man found"))
    print("  colour patches, Euclidean RGB distance to V1's patch (MEASURED; places picked on Pass 1's pictures):")
    for nm, row in rec["colourPatches"].items(): print(f"    {nm:30s} built {row['built']}  V1 {row['v1']}  distance {row['distToV1']}")
    return rec

if __name__ == "__main__":
    a = sys.argv[1:]; measure(a[0], a[1], a[2], a[3] if len(a) > 3 else "built")
