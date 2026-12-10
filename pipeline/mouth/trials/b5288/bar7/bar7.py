#!/usr/bin/env python3
# bar7.py: bar 7's red rows (the list's next item, worst first, after B5499 (4)): ONE read, by files alone (no run, no build, no draw): each red row of
# tests/faces.head.vince.test.ts with its WHOLE failure print (the fields that differ), from the test's own log in hand: /dev/shm/mi/vt94/gate/
# jf94.was.log (the gate of the tongue trial at 3:12 PM MT, Dec 9: the scratch tree of d3a519d4 with the carried film file e681627e in the film file's
# place) and, beside, jf94.made.log (the made file 30fd4eeb there). The earlier prints (rows79.txt and the gates') kept each row's first line alone, where
# the fields that differ are cut off ("…(4)").
import json, re
def sect(p):
    L = [re.sub(r"\x1b\[[0-9;]*m", "", l.rstrip("\n")) for l in open(p, errors="replace")]; out = []; cur = None
    for l in L:
        if l.startswith(" FAIL ") and " > " in l:
            if cur is None or cur[1]: cur = [[], []]; out.append(cur)
            cur[0].append(l.split(" > ", 1)[1])
        elif cur is not None:
            if re.match(r"^\s*(⎯|Test Files|Tests |Start at|Duration)", l) or l.startswith(" ❯ ") or "❯ tests/" in l:
                if l.lstrip().startswith(("Test Files", "⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[")): cur = None
                continue
            if l.strip(): cur[1].append(l)
    return out
def rows(p):
    j = json.load(open(p)); st = [t["status"] for f in j["testResults"] for t in f["assertionResults"]]; return len(st), st.count("passed"), st.count("failed")
A = sect("/dev/shm/mi/vt94/gate/jf94.was.log"); B = sect("/dev/shm/mi/vt94/gate/jf94.made.log")
print("with the carried film file: rows %d, green %d, red %d; with the made film file: rows %d, green %d, red %d" % (rows("/dev/shm/mi/vt94/gate/jf94.was.json") + rows("/dev/shm/mi/vt94/gate/jf94.made.json")))
print(f"failure prints in the log: {len(A)} holding {sum(len(a[0]) for a in A)} rows; the made file's log holds the same prints line for line: {A == B}\n")
for i, (names, body) in enumerate(A, 1):
    for n in names: print(f"ROWS {i}: {n[:330]}")
    code = [k for k, l in enumerate(body) if re.match(r"^\s*\d+\|", l)]; body = body[:code[0]] if code else body
    for l in body[:70]: print("   | " + l[:230])
    if len(body) > 70: print(f"   | ... {len(body) - 70} more lines")
    print()
# Added in the same read (the same log): the test's own printed lines for the row on the mouth's light parts, which name the part, the columns and the height.
print("The test's own lines for the row on the mouth's light parts (the carried film file's log; the made file's log holds the same eight lines: %s):" % ([l for l in open("/dev/shm/mi/vt94/gate/jf94.was.log", errors="replace") if "round the lips' rim" in l] == [l for l in open("/dev/shm/mi/vt94/gate/jf94.made.log", errors="replace") if "round the lips' rim" in l]))
for l in open("/dev/shm/mi/vt94/gate/jf94.was.log", errors="replace"):
    if "round the lips' rim" in l: print("   | " + re.sub(r"\x1b\[[0-9;]*m", "", l.strip()))
