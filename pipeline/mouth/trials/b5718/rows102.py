#!/usr/bin/env python3
"""rows102.py (b5711/BARS_p6.md; rows101.py with the folder, the names and the bars letters changed, nothing else): (Q7) the 47 rows with VT102f and VT95r against b5577/rows.B.txt; (Q7) second part, the mouth's own four files: today (the 9:53 PM run with VT96f and
VT95r, /dev/shm/mi/vt98/own.before.json, not run again) against the trial's one run."""
import json, os
O = "/dev/shm/mi/vt102"; D = os.path.dirname(os.path.abspath(__file__))
def st(f): return {q["name"].split("/tests/")[-1] + " :: " + x["fullName"]: x["status"] for q in json.load(open(f))["testResults"] for x in q["assertionResults"]}
def files(f): return {q["name"].split("/tests/")[-1]: (q["status"], len(q["assertionResults"])) for q in json.load(open(f))["testResults"]}
base = {}
for ln in open(f"{D}/../b5577/rows.B.txt").read().splitlines()[1:]:
    s, nm = ln.split("\t", 1); base[nm] = s
new = {k.split(" :: ", 1)[1]: v for k, v in st(f"{O}/rows.B.json").items()}; worse = [k for k, v in base.items() if v == "passed" and new.get(k) != "passed"]; better = [k for k, v in base.items() if v != "passed" and new.get(k) == "passed"]
print(f"(Q7) first part, the 47 rows with film VT102f and rough VT95r on the base tree: rows {len(new)}, passed {sum(v == 'passed' for v in new.values())}, failed {sum(v == 'failed' for v in new.values())}; B5577's read: rows {len(base)}, passed {sum(v == 'passed' for v in base.values())}; rows that passed then and do not now {len(worse)}; rows that failed then and pass now {len(better)}; names not matched {len(set(base) ^ set(new))}: {'MET' if not worse and len(new) == 47 and not (set(base) ^ set(new)) else 'NOT MET'}")
for k in worse: print("   WORSE: " + k[:200])
for k in better: print("   passes now: " + k[:200])
a, b = st("/dev/shm/mi/vt98/own.before.json"), st(f"{O}/own.after.json"); fa, fb = files("/dev/shm/mi/vt98/own.before.json"), files(f"{O}/own.after.json")
for nm in sorted(set(fa) | set(fb)): print(f"   {nm}: today (VT96f, VT95r) {fa.get(nm)}; the trial (VT102f, VT95r) {fb.get(nm)}")
w5 = [k for k, v in a.items() if v == "passed" and b.get(k) != "passed"]
print(f"(Q7) second part, the mouth's own four files: today rows {len(a)}, passed {sum(v == 'passed' for v in a.values())}, failed {sum(v == 'failed' for v in a.values())}; the trial rows {len(b)}, passed {sum(v == 'passed' for v in b.values())}, failed {sum(v == 'failed' for v in b.values())}; rows green today and not green with the trial {len(w5)}; files that report {len(fb)} of 4: {'MET' if not w5 and len(fb) == 4 and len(fa) == 4 else 'NOT MET'}")
for k in w5: print("   RED NOW: " + k[:200])
import sys; sys.exit(0 if (not worse and len(new) == 47 and not (set(base) ^ set(new)) and not w5 and len(fb) == 4 and len(fa) == 4) else 8)  # the one line added to rows101.py: the exit says whether both parts hold
