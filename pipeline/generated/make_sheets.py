#!/usr/bin/env python3
"""The pass's sheets and picture numbers: generated trial body beside the hand-built body beside the approved pictures.

  python3 pipeline/generated/make_sheets.py <gen seat dir> <gen side dir> <hand seat dir> <hand side dir> <hand moments dir>
                                            <V1 copy> <P1 copy> <out dir>

<hand moments dir> holds the hand-built man's playing moments from the same flow (Sal's Pass 26 pictures,
sip3_worst.film.png and so on). The approved pictures are read from COPIES under /tmp only.
Every labelled sheet has a twin in <out>/blind/ where the two built men are only called A and B (which is which is
in <out>/blind_key.json, not in blind/). Numbers go to <out>/picture_metrics.json.
"""
import sys, os, json, hashlib, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

GS, GD, HS, HD, HM, V1, P1, OUT = sys.argv[1:9]
os.makedirs(os.path.join(OUT, "blind"), exist_ok=True)
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
FB = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
NOTE = "Generated trial: Hunyuan3D-2mv mesh (Tencent Hunyuan 3D 2.0 Community License), stand-in, never shipped; made from a derived working input (lead, Dec 4, 3:00 PM MT); colour projected, not generated; hands and head are ours."
GEN = "generated trial"; HAND = "hand-built (Pass 26)"
KEY = {"A": "generated", "B": "hand-built"} if int(hashlib.sha256(open(os.path.join(GS, "rest.film.png"), "rb").read()).hexdigest(), 16) % 2 else {"A": "hand-built", "B": "generated"}
ROLE = {v: k for k, v in KEY.items()}
op = lambda p: Image.open(p).convert("RGB")

def wrap(d, text, font, width):
    out = []; line = ""
    for w in text.split():
        t = (line + " " + w).strip()
        if d.textlength(t, font=font) <= width: line = t
        else: out.append(line); line = w
    return out + [line]

def sheet(name, title, rows, note=NOTE):
    """rows: lists of (label, kind, image); kind is 'generated', 'hand-built' or 'approved'"""
    for blind in (False, True):
        rr = rows
        if blind:        # A always left of B
            rr = [sorted(r, key=lambda c: {"approved": "Z"}.get(c[1], ROLE.get(c[1], "Y"))) for r in rows]
        pad = 16; lab = 34; W = max(sum(c[2].width for c in r) + pad * (len(r) + 1) for r in rr)
        tmp = ImageDraw.Draw(Image.new("RGB", (8, 8))); tl = wrap(tmp, title if not blind else title.split(" — ")[0], FB(26), W - 2 * pad)
        nl = wrap(tmp, note, F(18), W - 2 * pad) if not blind else wrap(tmp, "A and B are two builds of the same man under the same light and camera; the third picture is the approved one.", F(18), W - 2 * pad)
        top = pad + 34 * len(tl) + 24 * len(nl) + 8; H = top + sum(max(c[2].height for c in r) + lab + pad for r in rr)
        im = Image.new("RGB", (W, H), (24, 24, 26)); d = ImageDraw.Draw(im); y = pad
        for l in tl: d.text((pad, y), l, font=FB(26), fill=(240, 240, 240)); y += 34
        for l in nl: d.text((pad, y), l, font=F(18), fill=(190, 190, 190)); y += 24
        y = top
        for r in rr:
            x = pad
            for label, kind, pic in r:
                tail = label[len(GEN if kind == "generated" else HAND):] if kind != "approved" else label
                text = label if not blind else (ROLE[kind] + tail if kind != "approved" else label)
                size = 20
                while size > 11 and d.textlength(text, font=FB(size)) > pic.width: size -= 1        # a label never runs past its own picture
                assert d.textlength(text, font=FB(size)) <= pic.width, text
                d.text((x, y + 4), text, font=FB(size), fill=(255, 214, 120) if kind == "approved" else (235, 235, 235)); im.paste(pic, (x, y + lab)); x += pic.width + pad
            y += max(c[2].height for c in r) + lab + pad
        p = os.path.join(OUT, "blind", name) if blind else os.path.join(OUT, name); im.save(p, optimize=True)
        assert os.path.getsize(p) < 10_000_000, p
        print("SHEET", p, im.size, os.path.getsize(p))

def crop(im, box, k=1.0):
    c = im.crop(box); return c if k == 1 else c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)

g_rest = op(os.path.join(GS, "rest.film.png")); h_rest = op(os.path.join(HS, "rest.film.png")); v1 = op(V1); p1 = op(P1)
assert g_rest.size == h_rest.size == v1.size == (2720, 1530)
three = lambda box, k, tag="": [(GEN + tag, "generated", crop(g_rest, box, k)), (HAND + tag, "hand-built", crop(h_rest, box, k)), ("approved V1 (copy)" + tag, "approved", crop(v1, box, k))]

# 1 seated at rest from the player's eye
sheet("1_seat_rest_vs_V1.png", "Sal seated at rest, the player's eye (room.v1), film, 2720x1530 frame, crop x 920-1800, y 340-980 at 0.9 — generated trial | hand-built | approved V1", [three((920, 340, 1800, 980), 0.9)])
# 2 the two hands close
sheet("2_hands_2x_vs_V1.png", "Sal's two hands and cuffs, same seat stills, crop x 980-1720, y 730-1020 at 2x (V1's hands lie lower in its frame than the built ones) — generated trial / hand-built / approved V1",
      [[c] for c in three((980, 730, 1720, 1020), 2.0)])
# 3 collar and tie close
sheet("3_collar_tie_3x_vs_V1.png", "Sal's collar and tie, same seat stills, crop x 1230-1510, y 590-830 at 3x — generated trial | hand-built | approved V1", [three((1230, 590, 1510, 830), 3.0)])
# 4 three playing moments
mom = [("sip3", "sip 3, step 24"), ("deal3", "deal 3, step 19"), ("push3", "push the pot 3, step 5")]
box = (860, 330, 1860, 990)
sheet("4_three_moments.png", "Sal in three playing moments, the player's eye, film, crop x 860-1860, y 330-990 at 0.62 — generated trial (top) / hand-built (middle) / approved V1 (the only approved seat picture; rest pose)",
      [[(GEN + ": " + t, "generated", crop(op(os.path.join(GS, f"{k}.film.png")), box, 0.62)) for k, t in mom],
       [(HAND + ": " + t, "hand-built", crop(op(os.path.join(HM, f"{k}_worst.film.png")), box, 0.62)) for k, t in mom],
       [("approved V1 (copy), same crop", "approved", crop(v1, box, 0.62))]])
# 5 from the side, beside P1
sb = (360, 40, 1160, 765)
pside = crop(p1, (980, 110, 1500, 1700), 725 / 1590)        # the side figure of P1 (the middle one of its three)
sheet("5_side_rest_vs_P1.png", "Sal seated at rest from his left side (camera 1.85 m to his left, 44 degrees, 1360x765 frame, crop x 360-1160; the stand-in man beside him switched off) — generated trial | hand-built | approved P1 (standing; middle figure)",
      [[(GEN, "generated", crop(op(os.path.join(GD, "side.rest.film.png")), sb)), (HAND, "hand-built", crop(op(os.path.join(HD, "side.rest.film.png")), sb)), ("approved P1 (copy), side", "approved", pside)]])
sheet("6_side_moments.png", "Sal in the same three playing moments from his left side (same side camera) — generated trial (top) / hand-built (bottom); approved P1 side figure at right",
      [[(GEN + ": " + t, "generated", crop(op(os.path.join(GD, f"side.{k}.film.png")), sb, 0.7)) for k, t in mom] + [("P1 (copy), side", "approved", crop(pside, (0, 0, pside.width, pside.height), 0.7))],
       [(HAND + ": " + t, "hand-built", crop(op(os.path.join(HD, f"side.{k}.film.png")), sb, 0.7)) for k, t in mom]])
json.dump(dict(rule="A/B from the parity of the sha256 of the generated seat still", key=KEY), open(os.path.join(OUT, "blind_key.json"), "w"), indent=1)

# ---- numbers from the pictures
rec = {}
plate = np.asarray(op(os.path.join(GS, "plate.film.png"))).astype(int)
def spans(im):
    d = np.abs(np.asarray(im).astype(int) - plate).max(2) > 40; out = {}
    for y in (700, 760, 820, 840):
        row = d[y - 1:y + 2].sum(0) >= 2; xs = np.where(row[900:1850])[0] + 900        # the man's stretch of the row, runs of under 6 px dropped
        runs = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1); runs = [r for r in runs if len(r) >= 6]
        out[str(y)] = dict(xL=int(runs[0][0]), xR=int(runs[-1][-1]), span=int(runs[-1][-1] - runs[0][0] + 1)) if runs else None
    return out
V1S = {"700": 510, "760": 558, "820": 632, "840": 667}; P26 = {"700": 530, "760": 578, "820": 636, "840": 650}
rec["widthsPx"] = dict(rule="seat still against the same still with Sal switched off (plate.film.png): a pixel is the man's where any channel differs by over 40 in 2 of 3 rows; the span is from his outermost left to outermost right pixel on the row (shadow he casts on the wall may count)",
                       v1SpansStatedBySalPass26=V1S, handBuiltSpansStatedBySalPass26=P26, generated=spans(g_rest), handBuilt=spans(h_rest))
for k in ("generated", "handBuilt"):
    for y, s in rec["widthsPx"][k].items():
        if s: s["pctVsV1"] = round(100.0 * (s["span"] - V1S[y]) / V1S[y], 2)
PATCH = {  # centre x, y of a 24x24 px patch in the 2720x1530 frame, picked by eye on each picture
    "sleeve (his right upper arm)": dict(generated=(1090, 690), handBuilt=(1110, 760), v1=(1090, 800)),
    "lapel (his right)": dict(generated=(1230, 690), handBuilt=(1250, 720), v1=(1215, 745)),
    "waistcoat": dict(generated=(1310, 790), handBuilt=(1300, 800), v1=(1300, 840)),
    "shirt": dict(generated=(1316, 690), handBuilt=(1295, 715), v1=(1335, 745)),
    "tie": dict(generated=(1362, 712), handBuilt=(1362, 770), v1=(1372, 790)),
    "back of his right hand": dict(generated=(1190, 862), handBuilt=(1200, 862), v1=(1120, 935)),
}
pics = dict(generated=g_rest, handBuilt=h_rest, v1=v1); rec["colourPatches"] = dict(rule="median RGB of a 24x24 px patch, places picked by eye (drawn on patches_drawn.png); distance = Euclidean in RGB to the V1 patch", patches={})
drawn = {k: crop(im, (920, 340, 1800, 980)) for k, im in pics.items()}
for nm, where in PATCH.items():
    row = {}
    for k, (x, y) in where.items():
        px = np.asarray(pics[k].crop((x - 12, y - 12, x + 12, y + 12))).reshape(-1, 3); row[k] = [int(c) for c in np.median(px, 0)]
        ImageDraw.Draw(drawn[k]).rectangle((x - 12 - 920, y - 12 - 340, x + 12 - 920, y + 12 - 340), outline=(0, 255, 0), width=2)
    for k in ("generated", "handBuilt"): row[k + "DistToV1"] = round(float(np.linalg.norm(np.array(row[k]) - np.array(row["v1"]))), 1)
    rec["colourPatches"]["patches"][nm] = row
s = Image.new("RGB", (880 * 3, 640)); [s.paste(drawn[k], (i * 880, 0)) for i, k in enumerate(("generated", "handBuilt", "v1"))]
s.resize((1320, 320), Image.LANCZOS).save(os.path.join(OUT, "patches_drawn.png"))
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
rec["sheetsMadeAt"] = dict(codeCommit=git("rev-parse", "HEAD"), uncommittedChanges=git("status", "--short") or "none")
json.dump(rec, open(os.path.join(OUT, "picture_metrics.json"), "w"), indent=1)
print(json.dumps(rec["widthsPx"]["generated"]), json.dumps(rec["widthsPx"]["handBuilt"]))
for nm, row in rec["colourPatches"]["patches"].items(): print(nm, row)
