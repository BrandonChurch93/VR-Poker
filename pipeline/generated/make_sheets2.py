#!/usr/bin/env python3
"""Pass 2's sheets: this pass's trial body beside Pass 1's trial body, the hand-built body and the approved picture.

  python3 pipeline/generated/make_sheets2.py <pass 2 seat dir> <pass 1 seat dir> <hand seat dir> <hand moments dir>
                                             <V1 copy under /tmp> <out dir>

<pass N seat dir> holds capture_seat.mjs's stills (rest, sip3, deal3, push3 .film.png). <hand moments dir> holds the
hand-built man's playing moments from the same flow (Sal's Pass 26 pictures, sip3_worst.film.png and so on).
The approved picture is read from a COPY under /tmp only. No blind pair is made in this pass (lead's ruling, Dec 4,
4:27 PM MT: the blind pair is made again with the first Tripo body).
"""
import sys, os, json, subprocess
from PIL import Image, ImageDraw, ImageFont

G2, G1, HS, HM, V1, OUT = sys.argv[1:7]
assert "references/approved" not in os.path.abspath(V1), "V1 is read from a copy under /tmp only"
os.makedirs(OUT, exist_ok=True)
F = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", s)
FB = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
NOTE = ("Both trials: Hunyuan3D-2mv mesh (Tencent Hunyuan 3D 2.0 Community License), stand-in, never shipped; made from a derived working input "
        "(lead, Dec 4, 3:00 PM MT); colour projected, not generated; hands and head are ours. Pass 2 trial: the hand-built shirt and tie are kept "
        "and the generated mesh is the suit only. No blind pair in this pass.")
P2 = "Pass 2 trial"; P1 = "Pass 1 trial"; HAND = "hand-built (Pass 26)"; APP = "approved V1 (copy)"
op = lambda p: Image.open(p).convert("RGB")

def wrap(d, text, font, width):
    out = []; line = ""
    for w in text.split():
        t = (line + " " + w).strip()
        if d.textlength(t, font=font) <= width: line = t
        else: out.append(line); line = w
    return out + [line]

def sheet(name, title, rows, note=NOTE):
    """rows: lists of (label, approved?, image)"""
    pad = 16; lab = 34; W = max(sum(c[2].width for c in r) + pad * (len(r) + 1) for r in rows)
    tmp = ImageDraw.Draw(Image.new("RGB", (8, 8))); tl = wrap(tmp, title, FB(26), W - 2 * pad); nl = wrap(tmp, note, F(18), W - 2 * pad)
    top = pad + 34 * len(tl) + 24 * len(nl) + 8; H = top + sum(max(c[2].height for c in r) + lab + pad for r in rows)
    im = Image.new("RGB", (W, H), (24, 24, 26)); d = ImageDraw.Draw(im); y = pad
    for l in tl: d.text((pad, y), l, font=FB(26), fill=(240, 240, 240)); y += 34
    for l in nl: d.text((pad, y), l, font=F(18), fill=(190, 190, 190)); y += 24
    y = top
    for r in rows:
        x = pad
        for label, approved, pic in r:
            size = 20
            while size > 11 and d.textlength(label, font=FB(size)) > pic.width: size -= 1        # a label never runs past its own picture
            assert d.textlength(label, font=FB(size)) <= pic.width, label
            d.text((x, y + 4), label, font=FB(size), fill=(255, 214, 120) if approved else (235, 235, 235)); im.paste(pic, (x, y + lab)); x += pic.width + pad
        y += max(c[2].height for c in r) + lab + pad
    p = os.path.join(OUT, name); im.save(p, optimize=True)
    if os.path.getsize(p) >= 10_000_000:        # no file over 10,000,000 bytes: the same sheet at a smaller scale
        k = 0.8; im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(p, optimize=True); print("  (saved at 0.8 of its size to stay under 10,000,000 bytes)")
    assert os.path.getsize(p) < 10_000_000, p
    print("SHEET", p, im.size, os.path.getsize(p))

def crop(im, box, k=1.0):
    c = im.crop(box); return c if k == 1 else c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)

rest = {P2: op(os.path.join(G2, "rest.film.png")), P1: op(os.path.join(G1, "rest.film.png")), HAND: op(os.path.join(HS, "rest.film.png")), APP: op(V1)}
assert all(im.size == (2720, 1530) for im in rest.values())
four = lambda box, k: [(nm, nm == APP, crop(im, box, k)) for nm, im in rest.items()]
ORDER = "Pass 2 trial | Pass 1 trial | hand-built | approved V1"

sheet("1_seat_rest_vs_V1.png", "Sal seated at rest, the player's eye (room.v1), film, 2720x1530 frame, crop x 920-1800, y 340-980 at 0.9 — " + ORDER, [four((920, 340, 1800, 980), 0.9)])
sheet("2_hands_2x_vs_V1.png", "Sal's two hands and cuffs, same seat stills, crop x 980-1720, y 730-1020 at 2x (V1's hands lie lower in its frame than the built ones) — " + ORDER.replace(" | ", " / "),
      [[c] for c in four((980, 730, 1720, 1020), 2.0)])
sheet("3_collar_tie_3x_vs_V1.png", "Sal's collar and tie, same seat stills, crop x 1230-1510, y 590-830 at 3x — " + ORDER, [four((1230, 590, 1510, 830), 3.0)])
sheet("4_shoulders_2x_vs_V1.png", "Sal's shoulders, same seat stills, crop x 1000-1740, y 560-800 at 2x — " + ORDER.replace(" | ", " / "), [[c] for c in four((1000, 560, 1740, 800), 2.0)])
mom = [("sip3", "sip 3, step 24"), ("deal3", "deal 3, step 19"), ("push3", "push the pot 3, step 5")]
box = (860, 330, 1860, 990)
sheet("5_three_moments.png", "Sal in three playing moments, the player's eye, film, crop x 860-1860, y 330-990 at 0.62 — Pass 2 trial (top) / Pass 1 trial / hand-built / approved V1 (the only approved seat picture; rest pose)",
      [[(P2 + ": " + t, False, crop(op(os.path.join(G2, f"{k}.film.png")), box, 0.62)) for k, t in mom],
       [(P1 + ": " + t, False, crop(op(os.path.join(G1, f"{k}.film.png")), box, 0.62)) for k, t in mom],
       [(HAND + ": " + t, False, crop(op(os.path.join(HM, f"{k}_worst.film.png")), box, 0.62)) for k, t in mom],
       [(APP + ", same crop", True, crop(rest[APP], box, 0.62))]])
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.dirname(os.path.abspath(__file__))).stdout.strip()
json.dump(dict(codeCommit=git("rev-parse", "HEAD"), uncommittedChanges=git("status", "--short") or "none", pass2SeatDir=G2, pass1SeatDir=G1, handSeatDir=HS, handMomentsDir=HM, v1=V1,
               note="V1 read from a copy under /tmp; no blind pair in this pass (lead, Dec 4, 4:27 PM MT)"), open(os.path.join(OUT, "sheets.json"), "w"), indent=1)
