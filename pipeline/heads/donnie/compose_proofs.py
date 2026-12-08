"""Put each render beside its panel of the model sheet: same millimetres to the pixel, eye lines level.

    python3 pipeline/heads/donnie/compose_proofs.py --renders out/work/donnie_head/renders --sheets /tmp/ref --out pipeline/look/bench/donnie_head_pass1

The sheets are read from copies (never from references/approved). Where each panel's eye line and middle
line sit, and how many millimetres one of its pixels is, was measured by measure_sheet.py (sheet_rows.json)
and is written in shots.json's neighbour, panels.json. No picture carries a word about which pass it is.
"""
import argparse
import json
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PAN = json.load(open(os.path.join(HERE, "panels.json")))
GREY = (46, 46, 46)


def panel(sheets, name, px_per_mm, frame_mm, centre_up_mm):
    """the sheet panel cut to the same frame as a render: frame_mm wide and high, eye line at the same row."""
    p = PAN["panels"][name]
    im = Image.open(os.path.join(sheets, p["sheet"])).convert("RGB")
    mm = p["mmPerPx"]
    w, h = frame_mm
    cx, ey = p["midX"] + p.get("centreMm", 0) / mm, p["eyeY"]
    top = ey - (h / 2 + centre_up_mm) / mm
    left = cx - (w / 2) / mm
    box = [left, top, left + w / mm, top + h / mm]
    lim = p.get("clip", [0, 0, im.width, im.height])
    canvas = Image.new("RGB", (int(round(w * px_per_mm)), int(round(h * px_per_mm))), GREY)
    ibox = [max(box[0], lim[0]), max(box[1], lim[1]), min(box[2], lim[2]), min(box[3], lim[3])]
    crop = im.crop([int(round(v)) for v in ibox])
    k = mm * px_per_mm
    crop = crop.resize((max(1, int(round(crop.width * k))), max(1, int(round(crop.height * k)))), Image.LANCZOS)
    canvas.paste(crop, (int(round((ibox[0] - box[0]) * k)), int(round((ibox[1] - box[1]) * k))))
    return canvas


def beside(ims, gap=16):
    h = max(i.height for i in ims)
    out = Image.new("RGB", (sum(i.width for i in ims) + gap * (len(ims) - 1), h), GREY)
    x = 0
    for i in ims:
        out.paste(i, (x, 0)); x += i.width + gap
    return out


def above(ims, gap=16):
    w = max(i.width for i in ims)
    out = Image.new("RGB", (w, sum(i.height for i in ims) + gap * (len(ims) - 1)), GREY)
    y = 0
    for i in ims:
        out.paste(i, (0, y)); y += i.height + gap
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--renders", required=True); ap.add_argument("--sheets", default="/tmp/ref"); ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="")
    ap.add_argument("--tag", default="")          # added to each file name, e.g. the commit the pictures came from
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    shots = json.load(open(os.path.join(HERE, "shots.json")))
    px = shots["pxPerMm"]

    def r(n):
        return Image.open(os.path.join(a.renders, n + ".png")).convert("RGB")

    def rec(n):
        return json.load(open(os.path.join(a.renders, n + ".json")))

    def write(name, im, sources):
        layout = PAN["layouts"].get(name, "")
        name = name + a.tag
        im.save(os.path.join(a.out, name + ".png"))
        recs = [rec(s) for s in sources]
        assert len({x["commitLabel"] for x in recs}) == 1, "renders from different commits"
        json.dump(dict(file=name + ".png", commit=recs[0]["commitLabel"], changes=recs[0]["changes"], renders=recs,
                       layout=layout), open(os.path.join(a.out, name + ".record.json"), "w"), indent=1)
        print("WROTE", name, recs[0]["commitLabel"])

    for name, lay in PAN["compose"].items():
        if a.only and name not in a.only.split(","):
            continue
        rows = []
        for row in lay:
            ims = []
            for cell in row:
                if cell.startswith("panel:"):
                    pn, view = cell[6:].split("@")
                    v = shots["views"][view]
                    ims.append(panel(a.sheets, pn, px, v["frameMm"], v["centreMm"][1]))
                else:
                    ims.append(r(cell))
            rows.append(beside(ims))
        write(name, above(rows), [c for row in lay for c in row if not c.startswith("panel:")])


if __name__ == "__main__":
    main()
