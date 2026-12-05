#!/usr/bin/env python3
"""What the pack's sheets take against the pictures they replace, by cause, from the tool's own record (B768, item 2):
  python3 pipeline/look/bench/table_pack/sheet_cost.py <record.json>
A reckoning, not a count on the page: every picture is taken at 4 bytes a pixel with its chain of smaller copies
(4/3), as the tool's record takes it (`memoryBytes`, `memoryBytesBefore`). For each sheet: its bytes, the bytes of
the pictures it replaces, and the difference split into the gutters (`pixelsWithGutters` less `pixelsUsed`), the
sheet's area with nothing on it (the sheet less `pixelsWithGutters`), and the rest (the places laid, less what they
replace: a small normal or rough-metal picture under a larger colour is laid at the colour's size, and a picture
that repeats is laid once for each place; a picture used by two materials is counted once before). Prints one JSON
object; MB is 1,048,576 bytes."""
import json, sys
r = json.load(open(sys.argv[1]))
MB = 1048576
out = {"record": sys.argv[1], "arguments": {k: r["arguments"][k] for k in ("gutter", "align", "keep", "sheet") if k in r["arguments"]}, "sheets": []}
tot = {"after": 0, "before": 0, "gutters": 0, "unused": 0, "rest": 0, "picturesBefore": 0, "materialsBefore": 0}
for s in r["sheets"]:
    w, h = s["size"]
    n = len([p for p in s["pictures"] if p]) if isinstance(s["pictures"], list) else 3
    after, before = s["memoryBytes"], s["memoryBytesBefore"]
    # Bytes a pixel of the sheet over all its pictures, from the record's own sum (so the specular picture is in it).
    per = after / (w * h)
    gutters = (s["pixelsWithGutters"] - s["pixelsUsed"]) * per
    unused = (w * h - s["pixelsWithGutters"]) * per
    rest = after - before - gutters - unused
    out["sheets"].append({"sheet": s["sheet"], "size": [w, h], "pictures": n, "afterMB": round(after / MB, 2), "beforeMB": round(before / MB, 2), "picturesBefore": s["picturesBefore"], "materialsBefore": s["materialsBefore"], "differenceMB": round((after - before) / MB, 2), "guttersMB": round(gutters / MB, 2), "nothingOnItMB": round(unused / MB, 2), "placesLessWhatTheyReplaceMB": round(rest / MB, 2)})
    for k, v in (("after", after), ("before", before), ("gutters", gutters), ("unused", unused), ("rest", rest), ("picturesBefore", s["picturesBefore"]), ("materialsBefore", s["materialsBefore"])):
        tot[k] += v
out["all"] = {"afterMB": round(tot["after"] / MB, 2), "beforeMB": round(tot["before"] / MB, 2), "differenceMB": round((tot["after"] - tot["before"]) / MB, 2), "guttersMB": round(tot["gutters"] / MB, 2), "nothingOnItMB": round(tot["unused"] / MB, 2), "placesLessWhatTheyReplaceMB": round(tot["rest"] / MB, 2), "picturesBefore": tot["picturesBefore"], "materialsBefore": tot["materialsBefore"]}
print(json.dumps(out, indent=1))
