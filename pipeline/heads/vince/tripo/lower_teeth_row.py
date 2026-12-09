#!/usr/bin/env python3
"""lower_teeth_row.py <work of lip_crest_lit.sh on a pair> <out json>

The lower teeth's strip in the opening at the laugh's still (lead's B4221 (2), for reader y2's find on sheet m301: "on
the rough rows the placed pair alone shows the lower teeth's strip the copy shows").

Counted as opening_form_row.py counts it: the px of the page's paint that are the lower teeth's and lie in the opening's
piece, at the 13.3 degree still of the laugh, on each tier; beside it the same px a column and their rows under the
opening's top in the middle columns. The bar is on rough alone and is the count of the pair that stood placed when the
row was written (film 9a83d8be, rough 85eb304c): at least 157 px. It was set by the lead before any pair was read
against it and is not moved after one. Film is printed without a bar (0 px on that pair: the film's lower teeth do not
show in the opening at all, which is with the mouth's builder)."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import opening_form_row as F
BAR = {"roughsLowerTeethPxInSightAtLeast": 157, "ruledBy": "the lead's B4221 (2): the count on the pair placed then (film 9a83d8be, rough 85eb304c)"}
if __name__ == "__main__":
    work, outp = sys.argv[1:3]; git = lambda *a: subprocess.run(["git", "-C", HERE] + list(a), capture_output=True, text=True).stdout.strip(); tiers = {}
    for t in ("film", "rough"):
        o = F.pair(work, t); tiers[t] = None if o is None else {"lowerTeethPxInSight": o["lowerTeethPxInSight"], "inTheMiddleColumns": o["byPart"]["middle"].get("lowerTeeth"), "inTheLeftQuartersColumns": o["byPart"]["leftQuarter"].get("lowerTeeth"), "theOpeningsWidthPx": o["widthPx"]}
    met = bool(tiers["rough"] and tiers["rough"]["lowerTeethPxInSight"] >= BAR["roughsLowerTeethPxInSightAtLeast"])
    rec = {"what": __doc__.split("\n\n", 1)[1].replace("\n", " "), "commit": git("rev-parse", "HEAD"), "changes": "zero +changes" if not git("status", "--porcelain") else "+changes", "headMirrored": False, "bar": BAR, "tiers": tiers, "met": {"rough": met}}
    json.dump(rec, open(outp, "w"), indent=1)
    print("lower_teeth_row film (no bar)", json.dumps(tiers["film"])); print("lower_teeth_row rough", "MET" if met else "NOT MET", "at least %d:" % BAR["roughsLowerTeethPxInSightAtLeast"], json.dumps(tiers["rough"])); sys.exit(0 if met else 1)
