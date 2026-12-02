#!/usr/bin/env python3
"""Counts the lips' gap on the pictures player_sheet.mjs kept, and lays the sheets out.

  python3 pipeline/faces/player_sheet.py <folder with job.json and frames/>

Called by player_sheet.mjs. Needs Pillow.

THE GAP, IN PIXELS. On the picture of the parts (skin red; teeth, tongue, gums and the mouth's inside
in their own colours; the cigar white; all else black) take seven columns of pixels beside the middle
of the mouth (the point where the lips meet at rest, carried with the head): SIDE_MM to the side that
has less of the cigar, because on Sal's head the cigar's end stands at the very middle and the lips
part around it at rest. In each column find the run of pixels that are not skin and that lies nearest
the lips' line, no farther than 6 mm from it; its length is that column's gap. The gap of the picture
is the middle one of the seven. Lips drawn shut give 0. The count at the very middle is kept too
("gapAtTheMiddlePx"), and how many of the columns saw the cigar.

These are stills. Nobody watched the row move and nobody heard it.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

folder = sys.argv[1]
job = json.load(open(os.path.join(folder, "job.json")))
FONTS = ["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/truetype/lato/Lato-Medium.ttf"]
BOLD = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/lato/Lato-Bold.ttf"]


def font(size, bold=False):
    for f in (BOLD if bold else FONTS):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def is_skin(p):
    return p[0] > 127 and p[1] < 128 and p[2] < 128


def is_cigar(p):
    return p[0] > 127 and p[1] > 127 and p[2] > 127


SIDE_MM = 9


def side_away_from_the_cigar(parts, at, px_per_mm):
    """-1 or +1: the side of the mouth's middle, on the picture, that shows less of the cigar."""
    px = parts.load()
    x0, y0 = int(round(at[0])), int(round(at[1]))
    count = {-1: 0, 1: 0}
    for side in (-1, 1):
        for dx in range(1, int(30 * px_per_mm)):
            for y in range(y0 - int(20 * px_per_mm), y0 + int(20 * px_per_mm)):
                if is_cigar(px[x0 + side * dx, y]):
                    count[side] += 1
    return -1 if count[-1] <= count[1] else 1


def gap_of(parts, at, px_per_mm, shift_px=0):
    """The lips' gap in pixels in seven columns, `shift_px` beside the middle of the mouth, and what was seen in it."""
    w, h = parts.size
    x0, y0 = int(round(at[0])) + shift_px, int(round(at[1]))
    reach = int(round(60 * px_per_mm))
    near = 6 * px_per_mm
    px = parts.load()
    gaps, cigar = [], 0
    for x in range(x0 - 3, x0 + 4):
        best, best_far, saw_cigar = 0, None, False
        y = max(0, y0 - reach)
        end = min(h - 1, y0 + reach)
        while y <= end:
            if is_skin(px[x, y]):
                y += 1
                continue
            a = y
            c = False
            while y <= end and not is_skin(px[x, y]):
                c = c or is_cigar(px[x, y])
                y += 1
            b = y - 1
            far = 0 if a <= y0 <= b else min(abs(a - y0), abs(b - y0))
            if far <= near and (best_far is None or far < best_far):
                best, best_far, saw_cigar = b - a + 1, far, c
        gaps.append(best)
        cigar += 1 if saw_cigar else 0
    gaps.sort()
    return gaps[3], gaps[0], gaps[6], cigar


def label_of(shot):
    """The word and the sounds at the frame the player shows."""
    t = shot["frame"] / job["hz"] if shot["frame"] >= 0 else shot["second"]
    here = [s for s in job["sounds"] if s["start"] <= t < s["end"]]
    if not here:
        a, b = shot["second"], shot["second"] + 1 / job["stepHz"]
        here = [s for s in job["sounds"] if s["start"] < b and s["end"] > a]
    if not here:
        return "(no word)", ""
    word = job["words"][here[0]["word"]]["word"]
    letters = " ".join("".join(ch for ch in s["sound"] if not ch.isdigit()) for s in here)
    return word, "[" + letters + "]"


# a sound the script asks for before the first word (a laugh, a cough): STATED by script/lines.json
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
lead_sound = ""
try:
    lead_sound = next((r.get("sound_lead") or "" for r in json.load(open(os.path.join(ROOT, "script/lines.json"))) if r.get("id") == job["row"]), "")
except (OSError, ValueError):
    pass

result = {"row": job["row"], "text": job["text"], "head": job["head"], "note": job["note"], "timing": job["timing"], "soundBeforeTheFirstWord": lead_sound, "modes": {}}
for mode, shots in job["modes"].items():
    first = Image.open(os.path.join(folder, shots[0]["parts"])).convert("RGB")
    side = side_away_from_the_cigar(first, shots[0]["at"], shots[0]["pxPerMm"])
    for s in shots:
        parts = Image.open(os.path.join(folder, s["parts"])).convert("RGB")
        s["gap"], s["gapLow"], s["gapHigh"], s["cigarColumns"] = gap_of(parts, s["at"], s["pxPerMm"], side * int(round(SIDE_MM * s["pxPerMm"])))
        s["gapMiddle"] = gap_of(parts, s["at"], s["pxPerMm"])[0]
        s["word"], s["letters"] = label_of(s)
    widest = max(shots, key=lambda s: s["gap"])
    in_words = [s for s in shots if s["letters"]]
    widest_word = max(in_words, key=lambda s: s["gap"]) if in_words else widest
    per = job["per"]
    closures = []
    for snd in job["sounds"]:
        if not snd["closed"]:
            continue
        # the sound's own span, widened by one step each side, as the score on the mesh does
        a = round(snd["start"] * job["hz"]) - per
        b = round(snd["end"] * job["hz"]) + per
        inside = [s for s in shots if a <= s["frame"] <= b]
        best = min(inside, key=lambda s: s["gap"]) if inside else None
        closures.append({
            "sound": snd["sound"], "word": job["words"][snd["word"]]["word"], "start": snd["start"], "end": snd["end"],
            "stepsLookedAt": [s["k"] for s in inside], "smallestGapPx": best["gap"] if best else None, "atStep": best["k"] if best else None,
            "atFrame": best["frame"] if best else None, "thePlayerSaysClosedThere": bool(best and best["closed"]),
            "shareOfTheWidestGap": round(best["gap"] / widest["gap"], 3) if best and widest["gap"] else None,
        })
    result["modes"][mode] = {
        "steps": len(shots), "pxPerMm": round(shots[0]["pxPerMm"], 3),
        "gapCountedAt": f"{SIDE_MM} mm to the picture's {'left' if side < 0 else 'right'} of the mouth's middle (the side with less of the cigar)",
        "widestGapPx": widest["gap"], "widestAtStep": widest["k"], "widestAtFrame": widest["frame"], "widestWord": widest["word"] + " " + widest["letters"],
        "widestInAWordPx": widest_word["gap"], "widestInAWordAtStep": widest_word["k"], "widestInAWord": widest_word["word"] + " " + widest_word["letters"],
        "stepsThePlayerSaysClosed": [s["k"] for s in shots if s["closed"]],
        "closures": closures,
        "everyStep": [{"k": s["k"], "second": s["second"], "frame": s["frame"], "word": s["word"], "letters": s["letters"], "gapPx": s["gap"], "gapAtTheMiddlePx": s["gapMiddle"], "gapLowHighPx": [s["gapLow"], s["gapHigh"]], "closed": s["closed"], "cigarColumns": s["cigarColumns"], "jawOpen": round(s["jawOpen"], 3), "blink": round(s["blink"], 3)} for s in shots],
    }


def sheet(mode, tile, cols, text_px, out, quality=None):
    shots = job["modes"][mode]
    info = result["modes"][mode]
    pad, edge = max(2, tile // 60), max(2, tile // 50)
    lines = 3
    lab = (text_px + 3) * lines + 6
    head_lines = [
        f"{job['row']}  {job['man']}: \"{job['text']}\"   {mode.upper()}   {job['note']}",
        f"Drawn by the face player in the browser, one frame a step ({job['stepHz']} a second). {len(shots)} steps. Timing: {job['timing']}. Red edge: the player says the lips are closed.",
        f"gap = pixels between the lips, counted {info['gapCountedAt']}, on the full-size picture ({info['pxPerMm']} pixels a millimetre). Widest: {info['widestGapPx']} px at step {info['widestAtStep']}; widest in a word: {info['widestInAWordPx']} px at step {info['widestInAWordAtStep']}.",
        "STILLS ONLY. Nobody watched this move. Nobody heard it.",
    ]
    if lead_sound:
        head_lines.insert(3, f"Before the first word the script asks for a sound (\"{lead_sound}\"): the open mouths marked (no word) before the first word are that sound.")
    hf = font(text_px + 1, True)
    top = (text_px + 6) * len(head_lines) + 8
    rows = (len(shots) + cols - 1) // cols
    w = cols * (tile + pad) + pad
    h = top + rows * (tile + lab + pad) + pad
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    for i, line in enumerate(head_lines):
        d.text((pad + 2, 4 + i * (text_px + 6)), line, fill="black", font=hf if i in (0, len(head_lines) - 1) else font(text_px))
    f, fb = font(text_px), font(text_px, True)
    for i, s in enumerate(shots):
        pic = Image.open(os.path.join(folder, s["picture"])).convert("RGB")
        mm = s["pxPerMm"]
        # the face: 170 mm across, from 90 mm above the lips to 80 mm under them
        box = (int(s["at"][0] - 85 * mm), int(s["at"][1] - 90 * mm), int(s["at"][0] + 85 * mm), int(s["at"][1] + 80 * mm))
        crop = pic.crop(box).resize((tile, tile), Image.LANCZOS)
        x = pad + (i % cols) * (tile + pad)
        y = top + (i // cols) * (tile + lab + pad)
        img.paste(crop, (x, y))
        if s["closed"]:
            for e in range(edge):
                d.rectangle((x + e, y + e, x + tile - 1 - e, y + tile - 1 - e), outline=(230, 0, 0))
        ty = y + tile + 2
        d.text((x + 2, ty), f"step {s['k']}  {s['second']:.2f} s  f{int(round(s['frame']))}", fill="black", font=f)
        d.text((x + 2, ty + text_px + 3), f"{s['word']} {s['letters']}", fill="black", font=fb)
        d.text((x + 2, ty + 2 * (text_px + 3)), f"gap {s['gap']} px" + ("  CLOSED" if s["closed"] else ""), fill=(200, 0, 0) if s["closed"] else "black", font=f)
    if quality:
        img.save(out, quality=quality)
    else:
        img.save(out, optimize=True)
    return img.size


for mode in job["modes"]:
    full = sheet(mode, 440, 8, 22, os.path.join(folder, f"{job['row']}.{mode}.png"))
    # the small one: no side over 1568 pixels, so a reviewer sees it unscaled (nine across, up to 54 steps)
    small = sheet(mode, 170, 9, 11, os.path.join(folder, f"{job['row']}.{mode}.jpg"), quality=88)
    if max(small) > 1568:
        print(f"player_sheet: the small sheet of {mode} is {small[0]} by {small[1]}: over 1568 pixels a side, a reviewer sees it scaled down")
    result["modes"][mode]["files"] = {f"{job['row']}.{mode}.png": list(full), f"{job['row']}.{mode}.jpg": list(small)}
    info = result["modes"][mode]
    print(f"player_sheet: {job['row']} {mode}: {info['steps']} steps; widest gap {info['widestGapPx']} px at step {info['widestAtStep']} ({info['widestWord']}), in a word {info['widestInAWordPx']} px at step {info['widestInAWordAtStep']} ({info['widestInAWord']}); " +
          "; ".join(f"closure {c['sound']} of \"{c['word']}\": smallest gap {c['smallestGapPx']} px at step {c['atStep']} (frame {c['atFrame']}), {c['shareOfTheWidestGap']} of the widest" for c in info["closures"]) +
          f"; png {full[0]}x{full[1]}, jpg {small[0]}x{small[1]}")
json.dump(result, open(os.path.join(folder, f"{job['row']}.json"), "w"), indent=1)
