#!/usr/bin/env python3
"""Sets two outputs of oneshape_places.mjs against each other and against the world's own list (B727, item 2a):
  python3 pipeline/look/bench/table_pack/oneshape_places.py <places.off.json> <places.on.json>
For every frame both drew: every id drawn with the trial off is drawn with it on (and the other way), and its place
(16 numbers) is the same number for number. Then, for each run: how far each drawn row's place is from the place
the world's list gives the thing of that id (the list the hands' pads and the shop's landing read), and which kinds
changed place between the frames drawn. And corner for corner: each row of the trial's one shape against the same
id's corners with the trial off (the kind's corners carried by the row's place), the greatest difference in metres
(both rounded to 1e-7 m by the check). Prints one JSON object."""
import json, sys, collections

off, on = (json.load(open(p)) for p in sys.argv[1:3])
out = {"off": {"commit": off["commit"], "trialAsked": off["trialAsked"]}, "on": {"commit": on["commit"], "trialAsked": on["trialAsked"]}, "preset": on["preset"], "frames": []}
moved = collections.Counter()
held = collections.Counter()
in_air = collections.Counter()
drawn_as = collections.defaultdict(set)
kinds_on_one = collections.Counter()
previous = None
worst_all = 0.0
worst_corner_all = 0.0
for a, b in zip(off["result"], on["result"]):
    assert a["frame"] == b["frame"]
    ids_a, ids_b = set(a["rows"]), set(b["rows"])
    differ = [i for i in ids_a & ids_b if a["rows"][i]["place"] != b["rows"][i]["place"]]
    kind = {t["id"]: t["kind"] for t in b["things"]}
    # A row "<thing>/<shape>" (a shape of a kind drawn as a group) is of its thing's kind and at its thing's place.
    for i in list(ids_a | ids_b):
        if "/" in i and i.split("/")[0] in kind:
            kind[i] = kind[i.split("/")[0]]
    # Corner for corner: the instanced row's corners (64-bit sums in the check) against the one shape's (32-bit, the page's).
    corner_rows = corner_count = unlike = 0
    corner_worst = 0.0
    for i in ids_a & ids_b:
        ca, cb = a["rows"][i]["corners"], b["rows"][i]["corners"]
        if not b["rows"][i]["shape"].startswith("every thing on "):
            continue
        if len(ca) != len(cb):
            unlike += 1
            continue
        corner_rows += 1
        corner_count += len(ca) // 3
        corner_worst = max(corner_worst, max((abs(x - y) for x, y in zip(ca, cb)), default=0.0))
    worst_corner_all = max(worst_corner_all, corner_worst)
    world = {t["id"]: t["p"] for t in b["things"]}
    for i in list(ids_b):
        if "/" in i and i.split("/")[0] in world:
            world[i] = world[i.split("/")[0]]
    # Things a hand holds and things in the air at this frame, and the shape each is drawn in with the trial on.
    for t in b["things"]:
        if t["id"] not in b["rows"]:
            continue
        if t.get("heldBy"):
            held[t["kind"]] += 1
            drawn_as["held " + t["kind"]].add(b["rows"][t["id"]]["shape"])
        if t.get("where") == "air":
            in_air[t["kind"]] += 1
            drawn_as["in the air " + t["kind"]].add(b["rows"][t["id"]]["shape"])
    # A drawn row against the world's own place for its id (a thing a man carries or that rides a move is drawn elsewhere on purpose).
    away = {}
    for i, r in b["rows"].items():
        if i not in world or not r["shape"].startswith("every thing on "):
            continue
        d = max(abs(r["place"][12 + k] - world[i][k]) for k in range(3))
        kinds_on_one[kind[i]] += 1
        if d > 0:
            away[i] = d
        worst_all = max(worst_all, d)
    if previous is not None:
        for i, r in b["rows"].items():
            if i in previous and previous[i]["place"] != r["place"] and i in kind:
                moved[kind[i]] += 1
    previous = b["rows"]
    out["frames"].append({
        "frame": a["frame"], "rowsOff": len(ids_a), "rowsOn": len(ids_b), "onlyOff": sorted(ids_a - ids_b)[:8], "onlyOn": sorted(ids_b - ids_a)[:8],
        "placesThatDiffer": len(differ), "onOneShape": sum(1 for r in b["rows"].values() if r["shape"].startswith("every thing on ")),
        "oneShapeRowsNotAtTheWorldsPlace": len(away), "greatestOfThoseM": max(away.values(), default=0.0),
        "oneShapeRowsSetCornerForCorner": corner_rows, "corners": corner_count, "rowsWithAnotherCornerCount": unlike, "greatestCornerDifferenceM": corner_worst,
        "shapes": [s for s in b["shapes"] if not s["instanced"]],
    })
out["kindsOnOneShapeRowsSummedOverFrames"] = dict(kinds_on_one)
out["rowsThatChangedPlaceBetweenDrawnFramesByKind"] = dict(moved)
out["rowsHeldByAHandSummedOverFramesByKind"] = dict(held)
out["rowsInTheAirSummedOverFramesByKind"] = dict(in_air)
out["shapesTheyAreDrawnInWithTheTrialOn"] = {k: sorted(v) for k, v in drawn_as.items()}
if on.get("carried"):
    out["carried"] = on["carried"]
out["greatestDistanceOfAOneShapeRowFromTheWorldsPlaceM"] = worst_all
out["greatestCornerDifferenceM"] = worst_corner_all
print(json.dumps(out, indent=1))
