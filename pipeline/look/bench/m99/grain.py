#!/usr/bin/env python3
"""The dotted grain at the shadow by the brows (M99 point 3), one number a try.
  python3 grain.py TRIALS.json RUN_DIR > grain.json
Region: 320 by 120 pixels about the brow gap's middle of the 1280 by 1280 close still at Sal's place (gap.py's region).
dots: pixels whose luma is more than 4 of 255 away from the median of their 3 by 3 neighbours (single pixels and pairs).
fine: the standard deviation of luma minus its 5 by 5 mean (all fine detail: grain, pores, edges).
differ: pixels of the region more than 2 of 255 from the run's first try in any channel.
shadowDots: the same count of dots, read on the shadow alone: the try's luma divided by the luma of the try whose
name holds "no-wide-shadow" (the skin's own spots and the brows' hairs divide out), a dot being more than 0.03 away
from the median of its 3 by 3 neighbours. shadowPx: pixels of the region where that quotient is under 0.9.
  --strip OUT.png   the region of every try, one above the other, not scaled, its name and numbers beside it."""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

trials, run = json.loads(Path(sys.argv[1]).read_text()), Path(sys.argv[2])
out, first, cuts = {}, None, {}
bare = next((t["name"] for t in trials if "no-wide-shadow" in t["name"]), None)
for t in ([x for x in trials if x["name"] == bare] + [x for x in trials if x["name"] != bare]):
    still = run / f"{t['name']}.on.sal.png"
    j = json.loads(Path(str(still)[:-4] + ".boxes.json").read_text())
    b = j["boxes"]
    im = Image.open(still).convert("RGB")
    rgb = np.asarray(im).astype(float)
    cx = (b["eye.L"]["x"] + b["eye.L"]["w"] / 2 + b["eye.R"]["x"] + b["eye.R"]["w"] / 2) / 2
    cy = b["eye.L"]["y"] + b["eye.L"]["h"] / 2 - 57
    rx, ry = int(round(cx - 160)), int(round(cy - 60))
    grey = Image.fromarray(np.clip(0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2], 0, 255).astype(np.uint8))
    cut = lambda a: np.asarray(a).astype(float)[ry:ry + 120, rx:rx + 320]
    l, med, mean = cut(grey), cut(grey.filter(ImageFilter.MedianFilter(3))), cut(grey.filter(ImageFilter.BoxBlur(2)))
    region = rgb[ry:ry + 120, rx:rx + 320]
    if first is None and t["name"] != bare:
        first = region
    cuts[t["name"]] = (l, im.crop((rx, ry, rx + 320, ry + 120)))
    q = (l + 1) / (cuts[bare][0] + 1) if bare else None
    if q is not None:
        pad = np.pad(q, 1, mode="edge")
        qm = np.median(np.stack([pad[dy:dy + 120, dx:dx + 320] for dy in range(3) for dx in range(3)]), axis=0)
    if first is None:
        first = region
    out[t["name"]] = {"shadowDots": None if q is None else int((np.abs(q - qm) > 0.03).sum()), "shadowPx": None if q is None else int((q < 0.9).sum()), "dots": int((np.abs(l - med) > 4).sum()), "fine": round(float((l - mean).std()), 3),
                      "differ": int((np.abs(region - first).max(axis=2) > 2).sum()), "region": [rx, ry, 320, 120],
                      "shadowOf": (j.get("tried") or {}).get("shadowOf"), "noShadow": (j.get("tried") or {}).get("noShadow")}
out = {t["name"]: out[t["name"]] for t in trials}
if "--strip" in sys.argv:
    from PIL import ImageDraw
    sheet = Image.new("RGB", (320 + 520, 124 * len(trials)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for n, t in enumerate(trials):
        r = out[t["name"]]
        sheet.paste(cuts[t["name"]][1], (0, n * 124))
        w = next(x for x in r["shadowOf"] if x["light"].endswith("wide"))
        d.text((330, n * 124 + 8), f"{t['name']}   {sys.argv[sys.argv.index('--strip') + 2]}", fill=(240, 240, 240))
        d.text((330, n * 124 + 30), f"wide light's shadow: map {w['mapPx']} px, bias {w['bias']}, normalBias {w['normalBias']}, radius {w['radius']}", fill=(210, 210, 210))
        d.text((330, n * 124 + 52), f"dots on the shadow alone {r['shadowDots']}; shadow px {r['shadowPx']}; dots {r['dots']}; fine {r['fine']}", fill=(210, 210, 210))
        d.text((330, n * 124 + 74), "tile 320x120 px of the 1280x1280 close still, not scaled", fill=(160, 160, 160))
    sheet.save(sys.argv[sys.argv.index("--strip") + 1])
print(json.dumps(out, indent=1))
