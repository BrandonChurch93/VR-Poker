#!/usr/bin/env python3
"""The lay, from the dry lay scratch/drylay14 (on the shop's 1ded6476 + Sal's second's a12e5c7c).
Usage: lay2.py <joiner tip short> "<red line for the marks on that tip>"
Picks the six of the aim and the gate (the sixth is the sum commit), then Sal's hair. Prints SUM and NAMED."""
import subprocess, sys
tip, red = sys.argv[1], sys.argv[2]
W = "/home/user/workspace/VR-Poker"
ID = ["-c", "user.name=Brandon Church", "-c", "user.email=200545962+BrandonChurch93@users.noreply.github.com"]
def git(*a, inp=None):
    r = subprocess.run(["git", *a], cwd=W, input=inp, text=True, capture_output=True)
    if r.returncode: sys.exit(f"git {' '.join(a)} failed:\n{r.stdout}\n{r.stderr}")
    return r.stdout
PICKS = ["6a73339b9", "321fffee9", "dd3955189", "9df0a5b4e", "4a436c16b", "0ef67ab63", "7bb5f3579"]
seen_tip = seen_red = 0
for i, c in enumerate(PICKS):
    git(*ID, "cherry-pick", "-n", c)
    m = git("log", "--format=%B", "-1", c).rstrip() + "\n"
    seen_tip += m.count("DRY(1ded6476+a12e5c7c)"); seen_red += m.count("  (dry lay: the red line is read at the real lay)")
    m = m.replace("DRY(1ded6476+a12e5c7c)", tip).replace("  (dry lay: the red line is read at the real lay)", red)
    assert m.count("Co-authored-by: Perplexity <noreply@perplexity.ai>") == 1, m
    assert "DRY" not in m and "dry lay" not in m, m
    git(*ID, "commit", "-q", "-F", "-", inp=m)
    print(git("log", "--format=%h %s", "-1").strip()[:120])
    if i == 5: print("SUM:", git("rev-parse", "HEAD").strip())
assert seen_tip >= 1 and seen_red == 1, (seen_tip, seen_red)
print("NAMED:", git("rev-parse", "HEAD").strip())
