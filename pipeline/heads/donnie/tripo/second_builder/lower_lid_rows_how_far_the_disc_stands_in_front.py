"""lower_lid_rows_how_far_the_disc_stands_in_front.py: at each of the 24 rows of the lower lids' edge at the looks, how far the painted disc
stands in front of the lid's skin, as lid_looks.py's record holds it (no run of lid_looks.py, no render, no row).

    python3 -B lower_lid_rows_how_far_the_disc_stands_in_front.py --record ../lid_looks_on_the_file.json --out OUT.json

For each tier, ball and look, from tiers[tier].looks[look][reading][ball].discThroughTheSkin, for both readings (lidsAtRest: the ball turned
and no shape laid; pagesLids: the ball turned and the look's shapes laid): the places, the mm2, the most the disc stands in front of the
skin in mm, and how far under the ball's middle the places reach. No row holds discThroughTheSkin to a bar and this tool holds it to none;
it is the size of what a lid would have to cover, read for a forecast on paper (B6356 (4)). It calls nothing met.
"""
import argparse, hashlib, json

ap = argparse.ArgumentParser()
ap.add_argument("--record", required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()
d = json.load(open(a.record))
LOOKS = ["towardTheNose", "away", "up", "downAtTheCards", "held", "heldEachBallOnItsOwnLine"]
rows = []
for tier in ("film", "rough"):
    for ball in ("eyeball_R", "eyeball_L"):
        for look in LOOKS:
            r = {"tier": tier, "ball": ball, "look": look}
            for reading in ("lidsAtRest", "pagesLids"):
                t = d["tiers"][tier]["looks"][look][reading][ball]["discThroughTheSkin"]
                r[reading] = {"places": t["places"], "mm2": t.get("mm2"), "inFrontAtMostMm": t.get("discInFrontOfTheSkinAtMostMm"), "mmUnderTheBallsMiddleFromTo": t.get("mmUnderTheBallsMiddleFromTo")}
            rows.append(r)
most = max(rows, key=lambda r: r["pagesLids"]["inFrontAtMostMm"] or 0)
fewer = sum(r["pagesLids"]["places"] < r["lidsAtRest"]["places"] for r in rows)
more = sum(r["pagesLids"]["places"] > r["lidsAtRest"]["places"] for r in rows)
out = {"tool": "pipeline/heads/donnie/tripo/second_builder/lower_lid_rows_how_far_the_disc_stands_in_front.py", "record": {"file": a.record, "sha256": hashlib.sha256(open(a.record, "rb").read()).hexdigest()},
       "heads": {t: d["tiers"][t]["headSha256"] for t in ("film", "rough")}, "rows": len(rows),
       "withThePagesLidsAgainstTheLidsAtRest": {"fewerPlaces": fewer, "morePlaces": more, "theSame": len(rows) - fewer - more},
       "inFrontAtMostWithThePagesLids": most, "each": rows}
json.dump(out, open(a.out, "w"), indent=1)
print(f"film {out['heads']['film'][:8]}, rough {out['heads']['rough'][:8]}; rows {len(rows)}; with the page's lids against the lids at rest: fewer places in {fewer}, more in {more}, the same in {len(rows) - fewer - more}")
for r in rows:
    p, q = r["pagesLids"], r["lidsAtRest"]
    print(f"  {r['tier']:<5} {r['ball'][-1]} {r['look'][:14]:<14} page's lids: {p['places']:>4} places, {p['inFrontAtMostMm']} mm in front at most, under the middle {p['mmUnderTheBallsMiddleFromTo']}; lids at rest: {q['places']:>4}, {q['inFrontAtMostMm']}")
