#!/usr/bin/env python3
# c1_b7118.py (B7118 (1); WORDS_b7118.md pushed first): by file, no page, no start. It reads the tip 0743e0b4 in the scratch clone's git and my
# own tree's patch file, and prints rows (A1) to (A4). It names no cause.
import subprocess, os
C = "/dev/shm/c79"; TIP = "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5"; W = "/home/user/workspace/VR-Poker"
def git(*a):
    r = subprocess.run(["git", "-C", C, *a], capture_output=True, text=True); return r.returncode, r.stdout
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
e, o = git("grep", "-n", "-I", "laughLowerRow", TIP, "--", "src"); low = [l for l in o.split("\n") if l]
row("A1", len(low) == 0, "0 lines under the tip's src/ name laughLowerRow", f"{len(low)} lines (git grep exit {e}) {low[:4]}")
got = {}
for f in ("src/faces/face.ts", "src/faces/live.ts"):
    e, o = git("show", f"{TIP}:{f}"); ls = o.split("\n"); got[f] = [(i + 1, l.strip()[:230]) for i, l in enumerate(ls) if "laughUpperLip" in l]
    print(f"   {f} at the tip: {len(ls)} lines (git show exit {e}); lines that name laughUpperLip: {[n for n, _ in got[f]]}; that name laughLowerRow: {[i + 1 for i, l in enumerate(ls) if 'laughLowerRow' in l]}")
    for n, l in got[f]: print(f"      {n}: {l}")
row("A2", [n for n, _ in got["src/faces/face.ts"]] == [145] and [n for n, _ in got["src/faces/live.ts"]] == [952, 964], "sal_laughUpperLip at face.ts 145 and live.ts 952, 964", f"face.ts {[n for n, _ in got['src/faces/face.ts']]}, live.ts {[n for n, _ in got['src/faces/live.ts']]}")
e, o = git("grep", "-n", "-I", "-c", "laughUpperLip", TIP, "--", "src"); print(f"   files under the tip's src/ that name laughUpperLip (file:lines): {[l.split(':', 1)[1] for l in o.split(chr(10)) if l]}")
p = os.path.join(W, "pipeline/mouth/trials/b4038/b4038_driver.patch"); ok = os.path.isfile(p); t = open(p, encoding="utf-8", errors="replace").read() if ok else ""
pl = [(i + 1, l[:200]) for i, l in enumerate(t.split("\n")) if "laughLowerRow" in l]
row("A3", ok and len(pl) > 0, "the patch b4038_driver.patch is in my tree and names sal_laughLowerRow", f"in the tree: {ok}; {len(t.splitlines())} lines; lines that name it: {pl}; the files it changes: {[l[:80] for l in t.split(chr(10)) if l.startswith('+++ ')]}")
came = []
for f in ("src/faces/face.ts", "src/faces/live.ts"):
    e, o = git("log", "-1", "--format=%h | %an | %ad | %s", "--date=format:%b %-d %H:%M", TIP, "--", f); came.append(f"{f}: last commit {o.strip()[:150]}")
    e, o = git("log", "--format=%an", TIP, "--", f); names = {}
    for n in o.split("\n"):
        if n: names[n] = names.get(n, 0) + 1
    came.append(f"its commits by author's name: {names}")
    e, o = git("log", "--format=%h | %an | %ad | %s", "--date=format:%b %-d %H:%M", "-S", "sal_laughUpperLip", TIP, "--", f); came.append(f"commits that changed the count of sal_laughUpperLip in it: {[l[:110] for l in o.split(chr(10)) if l]}")
row("A4", True, "the last commit of each file and its author's name print", " || ".join(came))
