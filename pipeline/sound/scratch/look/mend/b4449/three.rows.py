#!/usr/bin/env python3
# SCRATCH (B3599), the lead's B4472 (3), Dec 8, 2026: the ONE change that would open the tool's guard of B4173 for
# F1.01, F1.02 and F1.17 by name. It is a change of pipeline/sound/rest/first.json alone, and it is NOT applied on
# any pushed tip: it was laid in the working tree for the plans on paper (no call) and taken away again by
# `git checkout -- pipeline/sound/rest/first.json`. Applied for good only on the lead's word.
#   python3 three.rows.py            lays the three rows into pipeline/sound/rest/first.json (run from the clone's root)
# What it does: (1) takes F1.01, F1.02, F1.17 out of `held`; (2) writes each as a row of `rows` with its first string
# (`sentAs`), its take again (`again`) and its kind (`sound`), as the five rows of B4173 stand; (3) names the three in
# `aloneRule.rows` after F1.45 and before the two hums, so that the guard's order (every row before it has its take)
# is met and the hums, which wait, hold none of them.
import json, sys
P = "pipeline/sound/rest/first.json"
NEW = [
    {"id": "F1.01", "man": "Sal", "script": "a short laugh through the nose", "sentAs": "[amused] Hmhmhm.", "spelled": "Hmhmhm", "again": "[wry] Hmhmhmhm.", "sound": "a run"},
    {"id": "F1.02", "man": "Sal", "script": "a real laugh, three or four beats", "sentAs": "[warm] Hahahaha.", "spelled": "Hahahaha", "again": "[hearty] Hahahaha.", "sound": "a run"},
    {"id": "F1.17", "man": "Vince", "script": "one breath out through the nose", "sentAs": "[amused] Hm.", "spelled": "Hm", "again": "[faint] Hmm.", "sound": "one"},
]
d = json.load(open(P))
ids = [r["id"] for r in NEW]
assert sorted(h["id"] for h in d["held"]) == sorted(ids), "the three are not the held three"
assert not any(r["id"] in ids for r in d["rows"]), "a row of the three stands in rows already"
d["held"] = []
for r in NEW:
    d["rows"].append({**r, "ordered": "PROPOSED to the lead, B4472 (3), Dec 8, 2026; not ruled: the first string is the string to send, `again` the one take again"})
rows = d["aloneRule"]["rows"]
at = rows.index("F1.15")
d["aloneRule"]["rows"] = rows[:at] + ids + rows[at:]
json.dump(d, open(P, "w"), indent=1, ensure_ascii=False)
open(P, "a").write("\n")
print("laid:", ", ".join(f"{r['id']} {r['sentAs']!r} / {r['again']!r} ({r['sound']})" for r in NEW))
print("aloneRule.rows:", " ".join(d["aloneRule"]["rows"]))
