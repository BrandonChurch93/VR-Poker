"""The pictures of tripo_hair_views.py set beside the model sheet's panels (copies in /tmp/ref, never the approved files themselves).

    python3 tripo_hair_sheet.py --views <folder> --sheets /tmp/ref --out <file.jpg> [--backMidX 1980.5] [--panels <man>.hair.panels.json]

--panels: for a man without a panels.json of his head builder's: {"front": {...}, "side": {...}, "back": {...}}, each with sheet, mmPerPx,
midX (side: the column of the eye's front), eyeY, clip, and "how" (how the numbers were measured).

Rows: front, side, back. Columns: the sheet's panel (F3 rest for the front; P3's profile and P3's back view), his file whole (if drawn),
his file's hair cut out, the film tier, the rough tier. Every picture is the same millimetres to the pixel with the eye line on the same
row, by the head builder's panels.json (the sheet) and his cut's numbers (the file). The back view's middle column on the sheet is
measured here from the copy (the middle of the hair's columns); it is not in panels.json.
"""
import argparse, json, os, sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "../../../../.."))
PAN = json.load(open(os.path.join(ROOT, "pipeline/heads/donnie/panels.json")))["panels"]; GREY = (46, 46, 46)


def cut(sheets, sheet, mm, mid_x, eye_y, clip, px, frame):
    im = Image.open(os.path.join(sheets, sheet)).convert("RGB"); w, h = frame
    box = [mid_x - w / 2 / mm, eye_y - h / 2 / mm, mid_x + w / 2 / mm, eye_y + h / 2 / mm]
    ib = [max(box[0], clip[0]), max(box[1], clip[1]), min(box[2], clip[2]), min(box[3], clip[3])]; k = mm * px
    crop = im.crop([int(round(v)) for v in ib]); crop = crop.resize((max(1, int(round(crop.width * k))), max(1, int(round(crop.height * k)))), Image.LANCZOS)
    c = Image.new("RGB", (int(round(w * px)), int(round(h * px))), GREY); c.paste(crop, (int(round((ib[0] - box[0]) * k)), int(round((ib[1] - box[1]) * k)))); return c


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--views", required=True); ap.add_argument("--sheets", default="/tmp/ref"); ap.add_argument("--out", required=True)
    ap.add_argument("--backMidX", type=float, default=1980.5); ap.add_argument("--panels", default=""); a = ap.parse_args()
    v = json.load(open(os.path.join(a.views, "views.json"))); px, frame = v["pxPerMm"], v["frameMm"]; f, p = PAN["F3_rest"], PAN["P3_profile"]
    b = dict(p, midX=a.backMidX, clip=[1650, 0, 2330, 900]); label = "F3 rest / P3 profile / P3 back"
    if a.panels:
        q = json.load(open(a.panels)); f, p, b = q["front"], q["side"], q["back"]; label = q.get("label", "the sheet")
    sheet = dict(front=cut(a.sheets, f["sheet"], f["mmPerPx"], f["midX"], f["eyeY"], f["clip"], px, frame),
                 side=cut(a.sheets, p["sheet"], p["mmPerPx"], p["midX"] + (-1 if v.get("sideFaces") == "right" else 1) * v["sideCentreMm"] / p["mmPerPx"], p["eyeY"], p["clip"], px, frame),
                 back=cut(a.sheets, b["sheet"], b["mmPerPx"], b["midX"], b["eyeY"], b["clip"], px, frame))
    cols = [("sheet", None)] + [(n, n) for n in ("whole", "his", "film", "rough") if os.path.exists(os.path.join(a.views, n + ".front.png"))]
    names = dict(sheet="the sheet (copy): " + label, whole="his file, whole", his="his file's hair, cut out", film="film tier", rough="rough tier")
    w, h = sheet["front"].size; g = 8; top = 22; C = Image.new("RGB", (len(cols) * (w + g) - g, 3 * (h + g) - g + top), (0, 0, 0)); d = ImageDraw.Draw(C)
    for ci, (n, fn) in enumerate(cols):
        d.text((ci * (w + g) + 6, 5), names[n], fill=(255, 255, 255))
        for ri, view in enumerate(("front", "side", "back")):
            im = sheet[view] if fn is None else Image.open(os.path.join(a.views, "%s.%s.png" % (fn, view))).convert("RGB")
            C.paste(im, (ci * (w + g), top + ri * (h + g)))
    C.save(a.out, quality=88)
    json.dump(dict(file=os.path.basename(a.out), rows=["front", "side", "back"], columns=[names[n] for n, _ in cols], pxPerMm=px, frameMm=frame,
                   eyeLine="the middle row of every picture", sheetPanels=dict(front=f, side=p, back=b), views=v),
              open(os.path.splitext(a.out)[0] + ".json", "w"), indent=1)
    print(C.size)


if __name__ == "__main__":
    main()
