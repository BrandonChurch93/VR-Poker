#!/usr/bin/env python3
"""rows98.py (BARS_r98.md): (R4) the 47 rows with VT98r against b5577/rows.B.txt; (R5) the five files of the mouth's own with VT95r (today) and with VT98r."""
import sys, json, os
O = "/dev/shm/mi/vt98"; D = os.path.dirname(os.path.abspath(__file__))
def st(f): return {q["name"].split("/tests/")[-1] + " :: " + x["fullName"]: x["status"] for q in json.load(open(f))["testResults"] for x in q["assertionResults"]}
def files(f): return {q["name"].split("/tests/")[-1]: (q["status"], len(q["assertionResults"]), (q.get("message") or "")[:160].replace("\n", " ")) for q in json.load(open(f))["testResults"]}
base = {}
for ln in open(f"{D}/../../b5577/rows.B.txt").read().splitlines()[1:]:
    s, nm = ln.split("\t", 1); base[nm] = s
new = {k.split(" :: ", 1)[1]: v for k, v in st(f"{O}/rows.B.json").items()}; worse = [k for k, v in base.items() if v == "passed" and new.get(k) != "passed"]; better = [k for k, v in base.items() if v != "passed" and new.get(k) == "passed"]
print(f"(R4) the 47 rows with film VT96f and rough VT98r on the base tree: rows {len(new)}, passed {sum(v == 'passed' for v in new.values())}, failed {sum(v == 'failed' for v in new.values())}; B5577's read: rows {len(base)}, passed {sum(v == 'passed' for v in base.values())}; rows that passed then and do not now {len(worse)}; rows that failed then and pass now {len(better)}; names not matched {len(set(base) ^ set(new))}: {'MET' if not worse and len(new) == 47 and not (set(base) ^ set(new)) else 'NOT MET'}")
for k in worse: print("   WORSE: " + k[:200])
a, b = st(f"{O}/own.before.json"), st(f"{O}/own.after.json"); fa, fb = files(f"{O}/own.before.json"), files(f"{O}/own.after.json")
for nm in sorted(set(fa) | set(fb)): print(f"   {nm}: today (VT95r) {fa.get(nm)}; the trial (VT98r) {fb.get(nm)}")
w5 = [k for k, v in a.items() if v == "passed" and b.get(k) != "passed"]; fw = [nm for nm in fa if fa[nm][0] == "passed" and fb.get(nm, ("",))[0] != "passed"]
print(f"(R5) the mouth's own five files: today rows {len(a)}, passed {sum(v == 'passed' for v in a.values())}, failed {sum(v == 'failed' for v in a.values())}; the trial rows {len(b)}, passed {sum(v == 'passed' for v in b.values())}, failed {sum(v == 'failed' for v in b.values())}; rows green today and not green with the trial {len(w5)}; files that passed today and do not now {len(fw)}; files run {len(fa)} and {len(fb)} of 5: {'MET' if not w5 and not fw and len(fa) == 5 and len(fb) == 5 else 'NOT MET'}")
for k in w5: print("   RED NOW: " + k[:200])
