#!/usr/bin/env python3
"""HOW UPRIGHT A HELD FAN OF CARDS STANDS IN A PICTURE (ruling B541, 4: "upright within 10 degrees of H5's").

  python3 pipeline/look/bench/hands_tools/fan_measure.py --image <png>
      --edges "x,y x,y; x,y x,y; ..." [--out <png>] [--json <file>]

--edges: one rough long edge for each card of the fan, back card first, each from the card's top end to its lower
    end (any long edge the picture shows: the lean of a card is the lean of its long sides). Each edge is found again
    by the script (the strongest step of brightness across the rough edge, the steps that agree on one straight line,
    a fitted line: size_measure.py's fit_edge); an edge that is not found is said so and left out.
Prints for each card its lean: degrees from the picture's upright, positive leaning to the right. The fan's lean is
the mean of its first and last cards' leans; its spread is last minus first.
Give only /tmp copies of approved pictures (rule 3).
"""
import argparse, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from size_measure import fit_edge  # noqa: E402


def lean_of(top, low):
    """Degrees from upright of the line from `low` up to `top` (picture: x right, y down)."""
    return math.degrees(math.atan2(top[0] - low[0], -(top[1] - low[1])))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", required=True); ap.add_argument("--edges", required=True)
    ap.add_argument("--out", default=""); ap.add_argument("--json", default="")
    a = ap.parse_args()
    if "references/approved" in a.image:
        sys.exit("fan_measure: give a /tmp copy, never a file inside references/approved")
    im = Image.open(a.image).convert("RGB"); rgb = np.asarray(im, np.float32) / 255.0
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    rough = [[tuple(float(v) for v in p.split(",")) for p in e.split()] for e in a.edges.split(";") if e.strip()]
    cards = []
    for i, (top, low) in enumerate(rough):
        ln = fit_edge(lum, top, low)
        if ln is None or ln["kept"] < 0.5 * ln["of"] or ln["spreadPx"] > 2.5:
            cards.append({"card": i + 1, "found": False, "roughLeanDeg": lean_of(top, low),
                          "why": "no line" if ln is None else f"{ln['kept']} of {ln['of']} steps, spread {ln['spreadPx']:.1f} px"})
            continue
        d = np.array(ln["dir"]); up = np.array(top) - np.array(low)
        if d @ up < 0: d = -d
        cards.append({"card": i + 1, "found": True, "leanDeg": math.degrees(math.atan2(d[0], -d[1])), "roughLeanDeg": lean_of(top, low),
                      "kept": ln["kept"], "of": ln["of"], "spreadPx": ln["spreadPx"], "at": [float(v) for v in ln["at"]], "dir": [float(v) for v in d]})
    found = [c for c in cards if c["found"]]
    res = {"image": a.image, "size": list(im.size), "cards": cards}
    if len(found) >= 2 and cards[0]["found"] and cards[-1]["found"]:
        res["fanLeanDeg"] = (cards[0]["leanDeg"] + cards[-1]["leanDeg"]) / 2
        res["fanSpreadDeg"] = cards[-1]["leanDeg"] - cards[0]["leanDeg"]
        res["stepsDeg"] = [found[k + 1]["leanDeg"] - found[k]["leanDeg"] for k in range(len(found) - 1)]
    print(json.dumps(res, indent=1))
    if a.json: open(a.json, "w").write(json.dumps(res, indent=1))
    if a.out:
        xs = [p[0] for e in rough for p in e]; ys = [p[1] for e in rough for p in e]
        box = (max(0, int(min(xs) - 160)), max(0, int(min(ys) - 120)), min(im.width, int(max(xs) + 160)), min(im.height, int(max(ys) + 160)))
        dr = ImageDraw.Draw(im)
        for c in found:
            p = np.array(c["at"]); d = np.array(c["dir"])
            dr.line([tuple(p - d * 130), tuple(p + d * 130)], fill=(0, 255, 255), width=1)
        im.crop(box).save(a.out)


if __name__ == "__main__":
    main()
