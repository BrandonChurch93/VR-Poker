"""The cigar's side against the lip, read by lines cast from the camera: the rule and the tally, with no Blender in it.

pipeline/faces/strip_stills.py casts the lines (one through the middle of every pixel of a still where the cigar can
stand) and hands each line's meetings to `read_line`; `tally` sums a still. Kept apart from Blender so that a test can
hold the rule:  python3 pipeline/faces/cigar_lines.py < lines.json  prints the tally of made lines.

WHY (Dec 2, 2026, the lead's word): the old count, `cigar_and_skin` of strip_stills.py, asks only the cigar's own
points, and the cigar has none between 2 and 47 mm from its mouth end, where the lip holds it. This count asks every
pixel instead. It says where the cigar is SEEN although the lip's skin stands inside it. It calls no still good.

A line's meetings, nearest first, are [thing, part, mm from the camera, facing]:
  thing   "cigar" (the cigar or a child of it), "head", or any other name (not read)
  part    for the head, the part of the face met ("skin", "mouth_interior", "gums", ...); for the cigar, its material
  facing  above 0 when the line meets the face from its outer side, 0 or under from its back
A line is read like this. It counts only when the FIRST thing it meets is the cigar from its outer side: the cigar is
what that pixel shows. Then the line is followed through the cigar's body until it leaves it (a child inside the
cigar is entered and left in the same way). The first face of the head it meets on that way decides:
  "skin"      the skin's OUTER side stands inside the cigar: the cigar's side has come through the lip there
  "skinBack"  the skin is met from its back inside the cigar (counted apart)
  "other"     another part of the head stands inside the cigar: the mouth's inside, gums, teeth, tongue (apart)
  "clear"     nothing of the head inside the cigar on this line
The gap is how far behind the cigar's seen surface that face stands, in mm along the line. A small gap is the cigar
breaking a thin skin; a large one is the lip standing deep in the cigar, seen through it.
"""
import json
import sys

BANDS_MM = (0.5, 2.0, 5.0)  # the gap's bands: up to 0.5 mm, up to 2, up to 5, over 5
BAND_NAMES = ("to0.5mm", "to2mm", "to5mm", "over5mm")


def read_line(hits):
    """One line's meetings -> None when the cigar is not what the pixel shows, else (kind, gap mm, part)."""
    if not hits or hits[0][0] != "cigar" or hits[0][3] <= 0:
        return None
    start = hits[0][2]
    depth = 1
    for thing, part, mm, facing in hits[1:]:
        if thing == "cigar":
            depth += 1 if facing > 0 else -1
            if depth <= 0:
                break
        elif thing == "head":
            kind = "skin" if part == "skin" and facing > 0 else "skinBack" if part == "skin" else "other"
            return (kind, round(mm - start, 3), part)
    return ("clear", None, None)


def band_of(gap):
    for i, top in enumerate(BANDS_MM):
        if gap <= top:
            return i
    return len(BANDS_MM)


def tally(lines):
    """lines: {(x, y): what read_line gave} for the pixels of one still in one view -> the still's numbers.
    `thinPatchPx`: pixels of the first band (the skin up to 0.5 mm behind the cigar's surface) that have that band on
    all four sides. A thin rim where the lip meets the cigar has few; a patch of the cigar come through the skin has many."""
    seen = {k: v for k, v in lines.items() if v is not None}
    skin = {k: v for k, v in seen.items() if v[0] == "skin"}
    bands = [0] * (len(BANDS_MM) + 1)
    for v in skin.values():
        bands[band_of(v[1])] += 1
    thin = {k for k, v in skin.items() if band_of(v[1]) == 0}
    core = sum(1 for (x, y) in thin if (x - 1, y) in thin and (x + 1, y) in thin and (x, y - 1) in thin and (x, y + 1) in thin)
    other = {}
    for v in seen.values():
        if v[0] == "other":
            other[v[2]] = other.get(v[2], 0) + 1
    return {
        "cigarSeenPx": len(seen),
        "skinInsidePx": len(skin),
        "byGap": dict(zip(BAND_NAMES, bands)),
        "thinPatchPx": core,
        "largestGapMm": round(max((v[1] for v in skin.values()), default=0.0), 2),
        "skinBackInsidePx": sum(1 for v in seen.values() if v[0] == "skinBack"),
        "otherInsidePx": dict(sorted(other.items())),
    }


if __name__ == "__main__":
    # made lines in, the tally out: [[x, y, [[thing, part, mm, facing], ...]], ...]
    made = json.load(sys.stdin)
    print(json.dumps(tally({(x, y): read_line(h) for x, y, h in made})))
