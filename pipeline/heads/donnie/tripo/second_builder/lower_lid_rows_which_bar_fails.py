"""lower_lid_rows_which_bar_fails.py: of the 24 rows of the lower lids' edge at the looks (B1971 (3)), which of the row's own bars fails (no run).

    python3 -B lower_lid_rows_which_bar_fails.py --record ../lid_looks_on_the_file.json --out OUT.json

It reads lid_looks.py's record as the row of shapes.test.mjs reads it (tiers[tier].looks[look].pagesLids[ball]) and holds each row to the
row's own three lines, in the row's order: ownStep.greatestStepMm under 0.5; fromHisPaintedLine.columnsHalfAMmOrMore empty;
fromHisPaintedLine.atMostMm under 0.5. A row's message prints the first line that fails; this tool says every line that fails.
It moves no bar, runs no row and calls nothing met.
"""
import argparse, hashlib, json

ap = argparse.ArgumentParser()
ap.add_argument("--record", required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()
d = json.load(open(a.record))
LOOKS = ["towardTheNose", "away", "up", "downAtTheCards", "held", "heldEachBallOnItsOwnLine"]
ONE = LOOKS[:3]
rows, n = [], {"step and columns": 0, "columns alone": 0, "step alone": 0, "neither": 0}
by_look = {k: 0 for k in ("the three looks of one shape at 0.9", "the three mixes")}
for tier in ("film", "rough"):
    for ball in ("eyeball_R", "eyeball_L"):
        for look in LOOKS:
            r = d["tiers"][tier]["looks"][look]["pagesLids"][ball]
            s, b = r["ownStep"], r["fromHisPaintedLine"]
            step = not (s["greatestStepMm"] < 0.5)
            cols = len(b["columnsHalfAMmOrMore"]) != 0 or not (b["atMostMm"] < 0.5)
            n["step and columns" if step and cols else "columns alone" if cols else "step alone" if step else "neither"] += 1
            if step or cols:
                by_look["the three looks of one shape at 0.9" if look in ONE else "the three mixes"] += 1
            rows.append({"tier": tier, "ball": ball, "look": look, "greatestStepMm": s["greatestStepMm"], "columnsHalfAMmOrMore": len(b["columnsHalfAMmOrMore"]), "columnsRead": b["columnsRead"],
                         "atMostMmFromHisPaintedLine": b["atMostMm"], "discThroughTheSkinPlaces": r["discThroughTheSkin"]["places"], "stepFails": step, "columnsFail": cols})
far = max(rows, key=lambda x: x["atMostMmFromHisPaintedLine"])
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/lower_lid_rows_which_bar_fails.py", "record": {"file": a.record, "sha256": hashlib.sha256(open(a.record, "rb").read()).hexdigest()},
       "heads": {t: d["tiers"][t]["headSha256"] for t in ("film", "rough")}, "rows": len(rows), "failing": n, "redByLook": by_look, "furthestFromHisPaintedLine": far, "each": rows}
json.dump(out, open(a.out, "w"), indent=1)
print(f"film {out['heads']['film'][:8]}, rough {out['heads']['rough'][:8]}; rows {len(rows)}: " + ", ".join(f"{k} {v}" for k, v in n.items()))
print("red by look: " + ", ".join(f"{k} {v}" for k, v in by_look.items()))
print(f"furthest from his painted line: {far['atMostMmFromHisPaintedLine']} mm ({far['tier']}, {far['look']}, {far['ball']}), {far['columnsHalfAMmOrMore']} of {far['columnsRead']} columns")
