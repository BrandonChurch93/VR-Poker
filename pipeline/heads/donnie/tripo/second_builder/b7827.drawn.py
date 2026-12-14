# B7827 3: THE DRAWN BOXES OF THE ONE START, READ BESIDE MY SUMS OF THE LEAST SETTING. Rule and forecasts F194 to F198 in
# B7827_3_0. Pushed BEFORE the start. It starts nothing, runs no test, types no line, opens NO copy, paints nothing and writes
# only its json. It is b7820.rule.py's own reader (its lines up to the two settings, run as they stand) with the CELLs the
# DRAWN stills and NO factor laid (1, 1, 1, 1): the px are read as drawn. It chooses no setting.
# usage: as b7820.rule.py's, the CELLs the drawn stills that are back, and SUMS=<b7820_rule.reads.json>.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); s20 = open(os.path.join(here, "b7820.rule.py")).read().split("\n")
z0 = next(i for i, l in enumerate(s20) if l.startswith("import os, sys")); z1 = next(i for i, l in enumerate(s20) if l.startswith("SL = [1.35"))
exec("\n".join(s20[z0:z1]))
out["what"] = "B7827 3: the drawn boxes of the one start (the scratch heads of the least setting, NOT placed), read by the measure of record on burnt px, beside my sums of the least setting; no copy opened; no setting chosen"
SUMJ = json.load(open(arg["SUMS"]))["(2) the rule on the two settings"]["the least setting"]; d = tell([1.0, 1.0, 1.0, 1.0])
KI = "one, two, three's lightness, three's red over green: burnt px in"; KO = "the same, burnt px left out"; KB = "burnt share at 255: cheek box, jaw box, box under"
o = {"stills read": names, "the three, by the rule, on the stills read": d["the three, by the rule"], "all four, by the rule, on the stills read": d["all four, by the rule"]}
for n in names:
    o[n] = {"drawn, burnt px left out": d[n][KO], "my sum, burnt px left out": SUMJ[n][KO], "drawn less my sum, burnt px left out": r4(np.array(d[n][KO]) - np.array(SUMJ[n][KO])),
            "drawn, burnt px in": d[n][KI], "my sum, burnt px in": SUMJ[n][KI], "drawn less my sum, burnt px in": r4(np.array(d[n][KI]) - np.array(SUMJ[n][KI])),
            "burnt share at 255, cheek box, jaw box, box under: drawn": d[n][KB], "the same: my sum": SUMJ[n][KB], "burnt px there, drawn": d[n]["burnt px there"], "greatest level in the cheek box, drawn": d[n]["greatest level in the cheek box"],
            "rooms in the ranges, drawn, burnt px left out": d[n]["rooms, burnt px left out"], "rooms, drawn, burnt px in": d[n]["rooms, burnt px in"], "px in the boxes": [int(len(p)) for p in CE[n][1][:3]]}
    print(n, json.dumps(o[n]))
out["the drawn boxes beside my sums of the least setting"] = o; print(json.dumps({k: o[k] for k in list(o)[:3]}))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
