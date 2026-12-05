"""Prints the table of one commit for RECORD.md from the outputs of measure.py.

    python3 pipeline/look/bench/donnie_hair/tools/record_rows.py --start <measure.json of the start pair> --film <measure.json> --rough <measure.json>
"""
import argparse
import json


def g(d, *ks):
    for k in ks:
        if d is None:
            return None
        d = d.get(k) if isinstance(d, dict) else None
    return d


def fmt(v):
    return "-" if v is None else (f"{v:g}" if isinstance(v, (int, float)) else str(v))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start"); ap.add_argument("--film"); ap.add_argument("--rough")
    a = ap.parse_args()
    S = {k: json.load(open(v)) for k, v in (("start", a.start), ("film", a.film), ("rough", a.rough)) if v}
    ref = S.get("film") or S.get("start")
    rows = []

    def row(name, sheet_path, mine_path):
        rows.append([name, fmt(g(ref, *sheet_path))] + [fmt(g(S.get(k), *mine_path)) for k in ("film", "rough", "start")])
    fr, sd = ("front",), ("side",)
    row("1 strands: grooves per 100 reader px across the crown", fr + ("grooves", "sheet", "per100ReaderPx"), fr + ("grooves", "mine", "per100ReaderPx"))
    row("1 strands: contrast of the grooves in that strip (spread of brightness, of 255)", fr + ("grooves", "sheet", "contrast"), fr + ("grooves", "mine", "contrast"))
    row("1 strands: spread of the grooves' spacing over its mean (0 = evenly spaced)", fr + ("grooves", "sheet", "spacingSpread"), fr + ("grooves", "mine", "spacingSpread"))
    row("1 strands: spread of the grooves' depth over its mean", fr + ("grooves", "sheet", "depthSpread"), fr + ("grooves", "mine", "depthSpread"))
    row("2 fringe: locks counted (tips of the lower outline)", fr + ("fringe", "sheet", "locks"), fr + ("fringe", "mine", "locks"))
    row("2 fringe: tip width 3 mm above the tip, median, mm", fr + ("fringe", "sheet", "medianTipWidthAt3Mm"), fr + ("fringe", "mine", "medianTipWidthAt3Mm"))
    row("2 fringe: tip width 6 mm above the tip, median, mm", fr + ("fringe", "sheet", "medianTipWidthAt6Mm"), fr + ("fringe", "mine", "medianTipWidthAt6Mm"))
    for side_ in ("left of the picture", "right of the picture"):
        row(f"3 brow, {side_}: thickness, median, reader px", fr + ("brows", "sheet", side_, "medianReaderPx"), fr + ("brows", "mine", side_, "medianReaderPx"))
        row(f"3 brow, {side_}: thickness, thickest, reader px", fr + ("brows", "sheet", side_, "thickestReaderPx"), fr + ("brows", "mine", side_, "thickestReaderPx"))
        row(f"3 brow, {side_}: inner end reaches 80% of its thickness after, mm", fr + ("brows", "sheet", side_, "innerEndReaches80PercentAfterMm"), fr + ("brows", "mine", side_, "innerEndReaches80PercentAfterMm"))
    row("4 crown: height over the eye line, mm", sd + ("sheet", "crownMm"), sd + ("mine", "crownMm"))
    row("4 crown: mine less the sheet's, side reader px (0.765 mm)", ("none",), sd + ("mineLessSheet", "crownSidePx"))
    row("4 fringe: its front, mm behind the forehead's front (minus = in front)", sd + ("sheet", "fringeFrontMm"), sd + ("mine", "fringeFrontMm"))
    row("4 fringe: mine less the sheet's, side reader px (plus = further back)", ("none",), sd + ("mineLessSheet", "fringeFrontSidePx"))
    row("4 roll: its front, mm behind the forehead's front", sd + ("sheet", "rollFrontMm"), sd + ("mine", "rollFrontMm"))
    for z in ("0", "-12", "-20"):
        row(f"4 sideburn lock at {z} mm: front edge, mm behind the forehead's front", sd + ("sheet", "sideburnRows", z, "behindTheForeheadMm"), sd + ("mine", "sideburnRows", z, "behindTheForeheadMm"))
        row(f"4 sideburn lock at {z} mm: width, mm", sd + ("sheet", "sideburnRows", z, "widthMm"), sd + ("mine", "sideburnRows", z, "widthMm"))
    row("4 sideburn lock: lowest row that has it, mm over the eye line", sd + ("sheet", "sideburnFootZMm"), sd + ("mine", "sideburnFootZMm"))
    print("| Fault and number | Sheet's copy | Mine, film | Mine, rough | Start 4a1eada6 |")
    print("|---|---|---|---|---|")
    for r in rows:
        print("| " + " | ".join(r) + " |")


if __name__ == "__main__":
    main()
