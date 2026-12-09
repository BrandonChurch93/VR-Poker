#!/usr/bin/env python3
"""The trial above the named commit, from the dry lay scratch/drylay14. Messages as they stand there."""
import subprocess, sys
W = "/home/user/workspace/VR-Poker"
ID = ["-c", "user.name=Brandon Church", "-c", "user.email=200545962+BrandonChurch93@users.noreply.github.com"]
def git(*a, inp=None):
    r = subprocess.run(["git", *a], cwd=W, input=inp, text=True, capture_output=True)
    if r.returncode: sys.exit(f"git {' '.join(a)} failed:\n{r.stdout}\n{r.stderr}")
    return r.stdout
for c in ["a618769cd", "6bff92885", "42cbe932a"]:
    git(*ID, "cherry-pick", "-n", c)
    m = git("log", "--format=%B", "-1", c).rstrip() + "\n"
    assert m.count("Co-authored-by: Perplexity <noreply@perplexity.ai>") == 1 and m.startswith("TRIAL"), m[:80]
    git(*ID, "commit", "-q", "-F", "-", inp=m)
    print(git("log", "--format=%h %s", "-1").strip()[:120])
print("TIP:", git("rev-parse", "HEAD").strip())
