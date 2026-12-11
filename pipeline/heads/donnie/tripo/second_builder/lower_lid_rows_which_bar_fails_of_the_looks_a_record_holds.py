"""lower_lid_rows_which_bar_fails_of_the_looks_a_record_holds.py: lower_lid_rows_which_bar_fails.py's count for an OLDER record of
lid_looks.py, which holds fewer looks than the row reads today (no run).

    python3 -B lower_lid_rows_which_bar_fails_of_the_looks_a_record_holds.py --record R.json [--record R2.json ...] --out OUT.json

For each record: every look but 'rest' that the record itself holds, both tiers, both balls, the reading pagesLids, put to the row's own
three lines as they stand today (ownStep.greatestStepMm under 0.5; fromHisPaintedLine.columnsHalfAMmOrMore empty; fromHisPaintedLine.atMostMm
under 0.5). A record of 5 looks gives 20 places, not the row's 24, and its heads are older files: its count is NOT laid beside the
standing 22 of 24 as a like for like; it says only what those files read at those looks. No bar moved; nothing called met.
"""
import argparse, hashlib, json

ap = argparse.ArgumentParser()
ap.add_argument("--record", required=True, action="append")
ap.add_argument("--out", required=True)
a = ap.parse_args()
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/lower_lid_rows_which_bar_fails_of_the_looks_a_record_holds.py",
       "says": "an older record's own looks; not like for like with the standing 24 rows", "records": []}
for path in a.record:
    d = json.load(open(path))
    n = {"step and columns": 0, "columns alone": 0, "step alone": 0, "neither": 0}
    each, places, front = [], 0, 0.0
    looks = [k for k in d["tiers"]["film"]["looks"] if k != "rest"]
    for tier in ("film", "rough"):
        for ball in ("eyeball_R", "eyeball_L"):
            for look in looks:
                r = d["tiers"][tier]["looks"][look]["pagesLids"][ball]
                s, b, t = r["ownStep"], r["fromHisPaintedLine"], r.get("discThroughTheSkin") or {}
                step = not (s["greatestStepMm"] < 0.5)
                cols = len(b["columnsHalfAMmOrMore"]) != 0 or not (b["atMostMm"] < 0.5)
                n["step and columns" if step and cols else "columns alone" if cols else "step alone" if step else "neither"] += 1
                places += t.get("places", 0)
                front = max(front, t.get("discInFrontOfTheSkinAtMostMm") or 0.0)
                each.append({"tier": tier, "ball": ball, "look": look, "greatestStepMm": s["greatestStepMm"], "columnsHalfAMmOrMore": len(b["columnsHalfAMmOrMore"]), "atMostMmFromHisPaintedLine": b["atMostMm"],
                             "discThroughTheSkinPlaces": t.get("places")})
    R = {"file": path, "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest(), "heads": {t: d["tiers"][t]["headSha256"] for t in ("film", "rough")}, "looks": looks, "places": len(each), "failing": n,
         "discThroughTheSkinPlacesSummed": places, "discInFrontOfTheSkinAtMostMm": front, "each": each}
    out["records"].append(R)
    print(f"{path.split('/')[-1][:70]}: film {R['heads']['film'][:8]}, rough {R['heads']['rough'][:8]}; {len(looks)} looks, {len(each)} places: " + ", ".join(f"{k} {v}" for k, v in n.items())
          + f"; disc through the skin {places} places summed, at most {front} mm in front")
json.dump(out, open(a.out, "w"), indent=1)
