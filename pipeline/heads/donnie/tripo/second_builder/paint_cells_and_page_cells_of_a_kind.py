"""paint_cells_and_page_cells_of_a_kind.py: for the kinds whose rows hold two cells (the head's own paint with no light; the page's
still), how many of each cell passed and how many are red by value, from a rows record of the suite (no run).

    python3 -B paint_cells_and_page_cells_of_a_kind.py --rows ROWS.json --kind "lower lip is redder" [--kind ...] --out OUT.json

A cell is told by its own name: 'in the head's own paint, with no light' is a paint cell; 'on the page from the seat' or 'from the
seat at' is a page cell; any other is written 'other'. ROWS.json holds passedRows (names) and failedByValue (name, says), as
rows_by_value's records do. It counts names; it reads no picture and no head file, holds no bar, and calls nothing met.
"""
import argparse, hashlib, json

ap = argparse.ArgumentParser()
ap.add_argument("--rows", required=True)
ap.add_argument("--kind", required=True, action="append")
ap.add_argument("--out", required=True)
a = ap.parse_args()
x = json.load(open(a.rows))
cell = lambda n: "paint" if "in the head's own paint, with no light" in n else "page" if ("on the page from the seat" in n or "from the seat at" in n) else "other"
tier = lambda n: "film" if (" film" in n.split(")")[-1][:8] or ") film" in n) else "rough" if (" rough" in n.split(")")[-1][:8] or ") rough" in n) else "none"
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/paint_cells_and_page_cells_of_a_kind.py", "rows": a.rows, "rowsSha256": hashlib.sha256(open(a.rows, "rb").read()).hexdigest(),
       "rough": x.get("rough"), "film": x.get("film"), "says": "names counted; no picture and no head file read", "kinds": {}}
for k in a.kind:
    r = {c: {"passed": 0, "redByValue": 0, "red": []} for c in ("paint", "page", "other")}
    for n in x["passedRows"]:
        if k in n:
            r[cell(n)]["passed"] += 1
    for f in x["failedByValue"]:
        if k in f["name"]:
            r[cell(f["name"])]["redByValue"] += 1
            r[cell(f["name"])]["red"].append({"tier": tier(f["name"]), "says": f["says"][:160]})
    unread = sum(1 for f in x.get("failedWithNoReadingOfThisFile", []) if k in (f["name"] if isinstance(f, dict) else f))
    out["kinds"][k] = {**r, "unread": unread}
    print(f"{k}: " + "; ".join(f"{c} cells {r[c]['passed']} passed, {r[c]['redByValue']} red by value" for c in r) + f"; unread {unread}")
json.dump(out, open(a.out, "w"), indent=1)
