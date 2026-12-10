#!/usr/bin/env python3
"""rows103.py (b5758/BARS_r6.md (U7)): the 47 rows of tests/faces.head.vince.test.ts and the mouth's own four files on the base tree b581e6db: the CONTROL
(the carried film VT102f and the carried rough ad91a0d7, run by base103.sh before the build) against the TRIAL (VT102f and VT103r, run by run103.sh). Asked:
no row that passes in the control fails with the trial; 47 rows and 4 files report in both. The control's own counts are said beside my forecast (36 passed,
11 failed; 8 passed, 2 failed). With the one word 'control' it prints the control's counts alone (exit 0 if 47 rows and 4 files report)."""
import json, os, sys
O = "/dev/shm/mi/vt103"
def st(f): return {q["name"].split("/tests/")[-1] + " :: " + x["fullName"]: x["status"] for q in json.load(open(f))["testResults"] for x in q["assertionResults"]}
def files(f): return {q["name"].split("/tests/")[-1]: (q["status"], len(q["assertionResults"])) for q in json.load(open(f))["testResults"]}
def cnt(d): return f"rows {len(d)}, passed {sum(v == 'passed' for v in d.values())}, failed {sum(v == 'failed' for v in d.values())}"
c47, c4 = st(f"{O}/rows.ctl.json"), st(f"{O}/own.ctl.json"); fc = files(f"{O}/own.ctl.json")
print(f"(U7) the CONTROL (film VT102f, the carried rough): the 47 rows: {cnt(c47)} (forecast 36 passed, 11 failed); the mouth's own four files: {cnt(c4)} (forecast 8 passed, 2 failed); files that report {len(fc)} of 4")
for nm in sorted(fc): print(f"   {nm}: the control {fc[nm]}")
if len(sys.argv) > 1 and sys.argv[1] == "control": sys.exit(0 if len(c47) == 47 and len(fc) == 4 else 8)
t47, t4 = st(f"{O}/rows.tr.json"), st(f"{O}/own.tr.json"); ft = files(f"{O}/own.tr.json")
w47 = [k for k, v in c47.items() if v == "passed" and t47.get(k) != "passed"]; b47 = [k for k, v in c47.items() if v != "passed" and t47.get(k) == "passed"]; w4 = [k for k, v in c4.items() if v == "passed" and t4.get(k) != "passed"]; b4 = [k for k, v in c4.items() if v != "passed" and t4.get(k) == "passed"]
print(f"(U7) the TRIAL (film VT102f, rough VT103r): the 47 rows: {cnt(t47)}; rows that pass in the control and not with the trial {len(w47)}; that fail in the control and pass with the trial {len(b47)}; names not matched {len(set(c47) ^ set(t47))}")
for k in w47: print("   WORSE: " + k[:200])
for k in b47: print("   passes now: " + k[:200])
for nm in sorted(set(fc) | set(ft)): print(f"   {nm}: the control {fc.get(nm)}; the trial {ft.get(nm)}")
print(f"(U7) the mouth's own four files: the trial {cnt(t4)}; rows that pass in the control and not with the trial {len(w4)}; that fail in the control and pass with the trial {len(b4)}; names not matched {len(set(c4) ^ set(t4))}; files that report {len(ft)} of 4")
for k in w4: print("   RED NOW: " + k[:200])
ok = not w47 and not w4 and len(t47) == 47 and len(c47) == 47 and not (set(c47) ^ set(t47)) and not (set(c4) ^ set(t4)) and len(ft) == 4 and len(fc) == 4
print(f"(U7): {'MET' if ok else 'NOT MET'}"); sys.exit(0 if ok else 8)
