# B7827 3: THE DRAWN STILLS READ ON THE BOXES OF THE PICTURES AS THEY STOOD. Rule and forecasts F199 to F203 in B7827_3_1_0.
# Pushed BEFORE it is run. It starts nothing, runs no test, types no line, opens NO copy, paints nothing and writes only its
# json. b7820.rule.py's own reader (its lines up to the two settings) is run with the CELLs the pictures AS THEY STOOD, so the
# boxes are my sums' boxes; then each cell's px are taken from its DRAWN twin on the same boxes. No factor laid.
# usage: as b7820.rule.py's, with SUMS=<b7820_rule.reads.json> and DRAWN.<cell>=<the drawn still>.
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); s20 = open(os.path.join(here, "b7820.rule.py")).read().split("\n")
z0 = next(i for i, l in enumerate(s20) if l.startswith("import os, sys")); z1 = next(i for i, l in enumerate(s20) if l.startswith("SL = [1.35"))
exec("\n".join(s20[z0:z1]))
out["what"] = "B7827 3: the drawn stills of the one start read on the boxes of the pictures as they stood (my sums' boxes), by the measure of record on burnt px, beside my sums of the least setting; no copy opened; no setting chosen"
SUMJ = json.load(open(arg["SUMS"]))["(2) the rule on the two settings"]["the least setting"]; chk = {}
for n in names:
    pa = arg["CELL." + n].split("|")[0]; dr = arg["DRAWN." + n]
    if pa == arg["A"]: mp = mpA
    else: ride, mp, info = carry(pa)
    sp = mp["sp"] > 0.5; nr = ~(mp["rep"] > 0.5); Ms = [sp & inbox(mp["x"], mp["y"], BB), sp & inbox(mp["x"], mp["y"], CB) & nr, sp & inbox(mp["x"], mp["y"], TB) & nr]
    So = rd(pa); Sd = rd(dr); off = ~(mp["skin"] > 0.5); same = (np.abs(Sd - So).max(-1) <= 1.0)
    chk[n] = {"the boxes' px now": [int(m.sum()) for m in Ms], "the boxes' px in my sums": CE[n][3], "share of px off the skin the same (within 1) in the drawn still and its twin": round(float(same[off].mean()), 4),
              "share of the skin's px the same": round(float(same[~off].mean()), 4), "mean level, twin then drawn: cheek box, jaw box, box under": [r4(So[m].mean(0)) + r4(Sd[m].mean(0)) for m in Ms]}
    assert chk[n]["the boxes' px now"] == CE[n][3], (n, chk[n])
    pd_ = backl(lin(Sd)); CE[n] = (CE[n][0], [pd_[m] for m in Ms], CE[n][2], CE[n][3])
out["CHECKS"] = chk; print("checks", json.dumps(chk))
d = tell([1.0, 1.0, 1.0, 1.0])
KI = "one, two, three's lightness, three's red over green: burnt px in"; KO = "the same, burnt px left out"; KB = "burnt share at 255: cheek box, jaw box, box under"
o = {"stills read": names, "the three, by the rule, on the stills read": d["the three, by the rule"], "all four, by the rule, on the stills read": d["all four, by the rule"]}
for n in names:
    o[n] = {"drawn, burnt px left out": d[n][KO], "my sum, burnt px left out": SUMJ[n][KO], "drawn less my sum, burnt px left out": r4(np.array(d[n][KO]) - np.array(SUMJ[n][KO])),
            "drawn, burnt px in": d[n][KI], "my sum, burnt px in": SUMJ[n][KI], "drawn less my sum, burnt px in": r4(np.array(d[n][KI]) - np.array(SUMJ[n][KI])),
            "burnt share at 255, cheek box, jaw box, box under: drawn": d[n][KB], "the same: my sum": SUMJ[n][KB], "burnt px there, drawn": d[n]["burnt px there"], "greatest level in the cheek box, drawn": d[n]["greatest level in the cheek box"],
            "rooms in the ranges, drawn, burnt px left out": d[n]["rooms, burnt px left out"], "rooms, drawn, burnt px in": d[n]["rooms, burnt px in"]}
    print(n, json.dumps(o[n]))
out["the drawn boxes beside my sums of the least setting"] = o; print(json.dumps({k: o[k] for k in list(o)[:3]}))
json.dump(out, open(fout, "w"), indent=1); print("seconds", round(time.time() - t0, 1))
