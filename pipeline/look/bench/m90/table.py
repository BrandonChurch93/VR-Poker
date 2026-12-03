#!/usr/bin/env python3
"""The three heads' table (M90): main beside the branch in one unit, the largest difference first.

  python3 pipeline/look/bench/m90/table.py NUMBERS.json [KEY.json] > TABLE.md

NUMBERS.json is measure.py's (labels `TREE.TIER.MAN`). Mean luma is 0.2126 R + 0.7152 G + 0.0722 B of the still's
8-bit pixels, 0 to 255. With KEY.json (sheet.py's) every row also names its two codes on the coded form.
"""
import json
import sys

BOXES = [("eyeL", "the eye at the picture's right"), ("eyeR", "the eye at the picture's left"), ("browL", "under the brow, picture's right"), ("browR", "under the brow, picture's left"), ("face", "the face's box")]
MEN = {"sal": "Sal's", "vince": "Vince's", "donnie": "Donnie's"}


def main():
    rows = json.load(open(sys.argv[1]))
    key = json.load(open(sys.argv[2]))["pages"] if len(sys.argv) > 2 else {}
    code = {(v["tree"], v["tier"], v["place"]): k for k, v in key.items()}
    lines = []
    for man in MEN:
        for tier in ("film", "rough"):
            a, b = rows[f"main.{tier}.{man}"], rows[f"branch.{tier}.{man}"]
            for box, words in BOXES:
                lines.append((b[box]["meanLuma"] - a[box]["meanLuma"], man, tier, words, a[box], b[box]))
    lines.sort(key=lambda r: r[0])
    print("| place | tier | box | main, mean luma | branch, mean luma | branch less main | at 255: main | at 255: branch |")
    print("|---|---|---|---:|---:|---:|---:|---:|")
    for diff, man, tier, words, a, b in lines:
        print(f"| {MEN[man]} | {tier} | {words} | {a['meanLuma']:.2f} | {b['meanLuma']:.2f} | {diff:+.2f} | {a['at255']} | {b['at255']} |")
    print()
    print("| place | tier | tree | code | view: draws, triangles | lamp's shadow pass | wide light's pass | of it the head's | textures |")
    print("|---|---|---|---|---|---|---|---|---:|")
    for man in MEN:
        for tier in ("film", "rough"):
            for tree in ("main", "branch"):
                r = rows[f"{tree}.{tier}.{man}"]
                def dt(p):
                    return "none" if not p else f"{p['draws']:g}, {round(p['triangles']):,}"
                print(f"| {MEN[man]} | {tier} | {tree} | {code.get((tree, tier, man), '')} | {dt(r['view'])} | {dt(r['lampPass'])} | {dt(r['widePass'])} | {dt(r.get('widePassHeads'))} | {r['textures']} |")


if __name__ == "__main__":
    main()
