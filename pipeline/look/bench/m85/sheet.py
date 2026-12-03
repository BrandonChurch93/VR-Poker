#!/usr/bin/env python3
"""The eyes' point: ONE sheet (M85). Today's setting above and the try below, at rest, in the smile and in the
laugh's face, under a copy of F1's rest panel's eyes at the same size.

  python3 pipeline/look/bench/m85/sheet.py NUMBERS.json F1_COPY.png OUT TODAY_WORDS TRY_WORDS FACE=TODAY_STILL,TRY_STILL ...

NUMBERS.json is point.py's. F1_COPY.png is a COPY of F1 under out/work/ (2400 by 1792; never the file in
references/approved/). Every band is 620 by 80 pixels of a 1280 by 1280 still (x 330 to 950, y 590 to 670: both eyes,
from the player's eye) drawn at 2 times, nearest pixel. F1's band is the same span about its pupils, enlarged so
that its pupils stand as far apart as the stills' (smooth). Writes OUT.png, OUT.jpg and OUT.f1.json (F1's point).
"""
import json
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, __file__.rsplit("/", 2)[0] + "/m90")
from sheet import font  # noqa: E402

X0, Y0, W, H, UP = 330, 590, 620, 80, 2
GAP, BAR, TOP = 16, 56, 34
F1_EYES = ((504.5, 347.0), (692.0, 343.0))  # the pupils' middles in F1's rest panel, by eye, then refined below
MM = 26.0 / 116.0


def f1_band(path, apart):
    f1 = Image.open(path).convert("RGB")
    assert f1.size == (2400, 1792), f1.size
    px = f1.load()
    eyes = []
    for cx, cy in F1_EYES:  # the pupil: the darkest pixels about the guess; the point: the lightest inside the iris
        dark = [(x, y) for y in range(int(cy) - 14, int(cy) + 15) for x in range(int(cx) - 14, int(cx) + 15) if sum(px[x, y]) < 3 * 45]
        mx, my = sum(p[0] for p in dark) / len(dark), sum(p[1] for p in dark) / len(dark)
        lit = [(x, y) for y in range(int(cy) - 22, int(cy) + 23) for x in range(int(cx) - 22, int(cx) + 23) if min(px[x, y]) >= 235]
        eyes.append({"pupilPx": [round(mx, 1), round(my, 1)], "darkPixels": len(dark), "litPixels": len(lit), "litPx": [round(sum(p[0] for p in lit) / len(lit), 1), round(sum(p[1] for p in lit) / len(lit), 1)] if lit else None})
    far = eyes[1]["pupilPx"][0] - eyes[0]["pupilPx"][0]
    scale = apart / far
    for e in eyes:
        if e["litPx"]:
            e["mm"] = [round((e["litPx"][0] - e["pupilPx"][0]) * scale * MM, 2), round((e["pupilPx"][1] - e["litPx"][1]) * scale * MM, 2)]
            e["litAcrossMm"] = round(e["litPixels"] ** 0.5 * scale * MM, 2)
    midx = (eyes[0]["pupilPx"][0] + eyes[1]["pupilPx"][0]) / 2
    midy = (eyes[0]["pupilPx"][1] + eyes[1]["pupilPx"][1]) / 2
    w, h = W / scale, H / scale
    up = (640 - Y0) / scale  # the stills' eyes stand at y 640
    box = (midx - w / 2, midy - up, midx + w / 2, midy - up + h)
    band = f1.resize((W * UP, H * UP), Image.LANCZOS, box=box)
    return band, {"pupilsApartPx": round(far, 1), "enlarged": round(scale * UP, 2), "cut": [round(v, 1) for v in box], "eyes": {"picture's left": eyes[0], "picture's right": eyes[1]}}


def words(row):
    said = []
    for side, name in (("right", "picture's left eye"), ("left", "picture's right eye")):
        e = row["eyes"][side]
        if e["light"]:
            x, y = e.get("mm", [None, None])
            more = "".join(f"; a second point, {m['pixels']} px, {m['mm'][1]:.1f} mm up" for m in e.get("more", []))
            said.append(f"{name}: {e['light']['pixels']} px at 255, the point {abs(x):.1f} mm {'right' if x >= 0 else 'left'} and {y:.1f} mm up of the pupil's middle{more}")
        else:
            said.append(f"{name}: {e['at255']} px at 255, no point")
    return "\n".join(said)


def main():
    numbers = json.load(open(sys.argv[1]))
    out, today_words, try_words = sys.argv[3], sys.argv[4], sys.argv[5]
    faces = [a.split("=") for a in sys.argv[6:]]
    first = numbers[faces[0][1].split(",")[0]]
    apart = first["eyes"]["left"]["pupil"]["middlePx"][0] - first["eyes"]["right"]["pupil"]["middlePx"][0]
    band, f1 = f1_band(sys.argv[2], apart)
    rows = [(f"A COPY OF F1's REST PANEL's EYES, enlarged {f1['enlarged']} times (smooth), so that its pupils stand as far apart as in the stills below.\n" + "\n".join(f"{k} eye: the point {abs(e['mm'][0]):.1f} mm {'right' if e['mm'][0] >= 0 else 'left'} and {e['mm'][1]:.1f} mm up of the pupil's middle, {e['litPixels']} px of 235 and more" for k, e in f1["eyes"].items() if e.get("mm")), band)]
    for face, stills in faces:
        for which, name in zip((today_words, try_words), stills.split(",")):
            still = Image.open(numbers[name]["still"]).convert("RGB")
            cut = still.crop((X0, Y0, X0 + W, Y0 + H)).resize((W * UP, H * UP), Image.NEAREST)
            rows.append((f"{face.upper()}, {which}.\n{words(numbers[name])}", cut))
    sheet = Image.new("RGB", (GAP * 2 + W * UP, TOP + len(rows) * (BAR + H * UP) + GAP), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 8), "The eyes' point on head T1, from the player's eye, film tier. Bands of 620 by 80 pixels of the still at 2 times, nearest pixel.", fill=(235, 235, 235), font=font(16))
    for i, (label, picture) in enumerate(rows):
        y = TOP + i * (BAR + H * UP)
        for n, line in enumerate(label.split("\n")):
            d.text((GAP, y + 4 + n * 17), line, fill=(235, 235, 235), font=font(13))
        sheet.paste(picture, (GAP, y + BAR))
    sheet.save(out + ".png")
    sheet.save(out + ".jpg", quality=92, subsampling=0)
    json.dump(f1, open(out + ".f1.json", "w"), indent=1)
    print(sheet.size, json.dumps(f1))


if __name__ == "__main__":
    main()
