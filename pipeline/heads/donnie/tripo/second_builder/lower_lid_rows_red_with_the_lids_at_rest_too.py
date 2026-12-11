"""lower_lid_rows_red_with_the_lids_at_rest_too.py: of the 24 rows of the lower lids' edge at the looks (B1971 (3)), which would fail the
row's own lines with the ball turned and NO shape laid (lid_looks.py's reading lidsAtRest), beside the reading the row holds (pagesLids).

    python3 -B lower_lid_rows_red_with_the_lids_at_rest_too.py --record ../lid_looks_on_the_file.json --out OUT.json

The row of shapes.test.mjs holds pagesLids alone; lidsAtRest is held by no row and by none here. Each reading is put to the row's own
three lines (ownStep.greatestStepMm under 0.5; fromHisPaintedLine.columnsHalfAMmOrMore empty; fromHisPaintedLine.atMostMm under 0.5).
Said for each row: fails at both readings (the look's shapes do not mend what the turned ball alone shows), fails with the page's lids
alone (the look's shapes themselves bring it), fails with the lids at rest alone (the look's shapes mend it), fails at neither.
No run, no render, no bar moved; it calls nothing met and names no cause beyond those words.
"""
import argparse, hashlib, json

ap = argparse.ArgumentParser()
ap.add_argument("--record", required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()
d = json.load(open(a.record))
LOOKS = ["towardTheNose", "away", "up", "downAtTheCards", "held", "heldEachBallOnItsOwnLine"]


def fails(r):
    s, b = r["ownStep"], r["fromHisPaintedLine"]
    return (not (s["greatestStepMm"] < 0.5)) or len(b["columnsHalfAMmOrMore"]) != 0 or (not (b["atMostMm"] < 0.5))


def short(r):
    s, b = r["ownStep"], r["fromHisPaintedLine"]
    return {"greatestStepMm": s["greatestStepMm"], "stepAtMmFromTheBallsMiddle": s["atMmFromTheBallsMiddle"], "atMostMmFromHisPaintedLine": b["atMostMm"], "thereAtMmFromTheBallsMiddle": b["atMmFromTheBallsMiddle"],
            "theBallShowsUnderHisLineThere": b.get("theBallShowsUnderHisLineThere"), "columnsHalfAMmOrMore": b["columnsHalfAMmOrMore"]}


n = {"both readings": 0, "the page's lids alone": 0, "the lids at rest alone": 0, "neither": 0}
rows = []
for tier in ("film", "rough"):
    for ball in ("eyeball_R", "eyeball_L"):
        for look in LOOKS:
            L = d["tiers"][tier]["looks"][look]
            p, q = fails(L["pagesLids"][ball]), fails(L["lidsAtRest"][ball])
            w = "both readings" if p and q else "the page's lids alone" if p else "the lids at rest alone" if q else "neither"
            n[w] += 1
            rows.append({"tier": tier, "ball": ball, "look": look, "fails": w, "pagesLids": short(L["pagesLids"][ball]), "lidsAtRest": short(L["lidsAtRest"][ball])})
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/lower_lid_rows_red_with_the_lids_at_rest_too.py", "record": {"file": a.record, "sha256": hashlib.sha256(open(a.record, "rb").read()).hexdigest()},
       "heads": {t: d["tiers"][t]["headSha256"] for t in ("film", "rough")}, "rows": len(rows), "fails": n, "each": rows}
json.dump(out, open(a.out, "w"), indent=1)
print(f"film {out['heads']['film'][:8]}, rough {out['heads']['rough'][:8]}; rows {len(rows)}; fails at: " + ", ".join(f"{k} {v}" for k, v in n.items()))
for r in rows:
    if r["fails"] != "both readings":
        p, q = r["pagesLids"], r["lidsAtRest"]
        print(f"  {r['tier']:<5} {r['ball'][-1]} {r['look'][:16]:<16} {r['fails']}: page's lids step {p['greatestStepMm']}, line {p['atMostMmFromHisPaintedLine']}, columns {len(p['columnsHalfAMmOrMore'])}; lids at rest step {q['greatestStepMm']}, line {q['atMostMmFromHisPaintedLine']}, columns {len(q['columnsHalfAMmOrMore'])}")
