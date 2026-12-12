#!/usr/bin/env python3
# c222.py <print limit> <label> <names|grep|lines|keys> <arg> [arg2] [arg3]
# B7026 (1) and (2), by file, no start, NO FETCH: reads of the branch agent/head-donnie-second as my main clone holds it,
# over its WHOLE tree (c220b.sh reads the second builder's folder alone).
#   names <path regex>                 the paths of the tree that match, each with its blob and whether my clone holds it
#   grep <path regex> <line regex>     among the held files whose path matches, the lines that match (cut at 300 letters)
#   lines <path> <from> <to>           the lines of one file, numbered
#   keys <path> [depth]                the shape of one json file: its keys, kinds and lengths, to the depth (default 4)
# READ ONLY. It writes its print to /tmp/l99/c222.<label>.full.txt and nothing else. Nothing deleted. It meets nothing.
import json
import os
import re
import subprocess
import sys

L = int(sys.argv[1]); LABEL = sys.argv[2]; MODE = sys.argv[3]; A = sys.argv[4]
A2 = sys.argv[5] if len(sys.argv) > 5 else ""
A3 = sys.argv[6] if len(sys.argv) > 6 else ""
D = "/tmp/l99"; M = "/home/user/workspace/vr-poker"; R = "origin/agent/head-donnie-second"
ENV = dict(os.environ, GIT_NO_LAZY_FETCH="1")
BIG = 3000000
out = []


def G(args, inp=None):
    p = subprocess.run(["timeout", "20", "git", "-C", M] + args, input=inp, capture_output=True, env=ENV)
    if p.returncode not in (0, 1):
        out.append("   git %s: rc %d" % (" ".join(args[:2]), p.returncode))
    return p.stdout


def tree(cm):
    ents = []
    for ln in G(["ls-tree", "-r", cm]).decode(errors="replace").splitlines():
        head, _, path = ln.partition("\t")
        f = head.split()
        if len(f) == 3 and f[1] == "blob":
            ents.append((f[2], path))
    return ents


def held(shas):
    res = {}
    if not shas:
        return res
    o = G(["cat-file", "--batch-check"], ("\n".join(shas) + "\n").encode()).decode(errors="replace")
    for ln in o.splitlines():
        f = ln.split()
        if len(f) >= 3 and f[1] == "blob":
            res[f[0]] = int(f[2])
    return res


def blobs(shas):
    res = {}
    if not shas:
        return res
    o = G(["cat-file", "--batch"], ("\n".join(shas) + "\n").encode())
    i = 0
    while i < len(o):
        j = o.find(b"\n", i)
        if j < 0:
            break
        f = o[i:j].decode(errors="replace").split()
        if len(f) == 3:
            n = int(f[2]); res[f[0]] = o[j + 1:j + 1 + n]; i = j + 1 + n + 1
        else:
            i = j + 1
    return res


def shape(v, depth, pad):
    if isinstance(v, dict):
        if depth <= 0:
            out.append("%s{%d keys: %s}" % (pad, len(v), " ".join(list(v.keys())[:14])))
            return
        for k, w in list(v.items())[:40]:
            if isinstance(w, dict):
                out.append("%s%s: {%d keys}" % (pad, k, len(w))); shape(w, depth - 1, pad + "   ")
            elif isinstance(w, list):
                kind = type(w[0]).__name__ if w else "empty"
                out.append("%s%s: [%d of %s] %s" % (pad, k, len(w), kind, json.dumps(w)[:150]))
                if w and isinstance(w[0], dict):
                    shape(w[0], depth - 1, pad + "   ")
            else:
                out.append("%s%s: %s" % (pad, k, json.dumps(w)[:200]))
        if len(v) > 40:
            out.append("%s(%d more keys)" % (pad, len(v) - 40))
    else:
        out.append("%s%s" % (pad, json.dumps(v)[:200]))


cm = G(["rev-parse", "-q", "--verify", R + "^{commit}"]).decode().strip()
out.append("c222 %s %s %s %s: the ref %s at %s as my clone holds it" % (MODE, A, A2, A3, R, cm[:8]))
if not cm:
    out.append("THE REF IS NOT HELD")
elif MODE in ("names", "grep"):
    ents = tree(cm)
    pick = [(s, p) for s, p in ents if re.search(A, p, re.I)]
    sizes = held([s for s, _ in pick])
    out.append("paths in the tree %d; that match the path rule %d; of them held by my clone %d, NOT HELD %d" % (
        len(ents), len(pick), sum(1 for s, _ in pick if s in sizes), sum(1 for s, _ in pick if s not in sizes)))
    if MODE == "names":
        for s, p in pick:
            out.append("   %s  blob %s  %s" % (p, s[:10], ("%d bytes" % sizes[s]) if s in sizes else "NOT HELD"))
    else:
        rx = re.compile(A2, re.I)
        small = [(s, p) for s, p in pick if s in sizes and sizes[s] <= BIG]
        out.append("read %d files; left unread for size over %d bytes: %d" % (len(small), BIG, sum(1 for s, _ in pick if s in sizes and sizes[s] > BIG)))
        data = blobs(sorted(set(s for s, _ in small)))
        files = 0; hits = 0
        for s, p in small:
            b = data.get(s)
            if b is None:
                out.append("   %s: NOT READ" % p); continue
            if b"\0" in b[:4000]:
                continue
            rows = [(n, t) for n, t in enumerate(b.decode(errors="replace").splitlines(), 1) if rx.search(t)]
            if not rows:
                continue
            files += 1; hits += len(rows)
            out.append("%s (blob %s): %d lines match" % (p, s[:10], len(rows)))
            for n, t in rows[:30]:
                out.append("   %d: %s" % (n, t.strip()[:300]))
            if len(rows) > 30:
                out.append("   (%d more lines of this file left out)" % (len(rows) - 30))
        out.append("files with a match %d; lines that match %d" % (files, hits))
elif MODE in ("lines", "keys"):
    s = G(["rev-parse", "-q", "--verify", "%s:%s" % (cm, A)]).decode().strip()
    sz = held([s]) if s else {}
    if not s or s not in sz:
        out.append("%s: NOT HELD" % A)
    else:
        b = blobs([s]).get(s, b"")
        if MODE == "lines":
            rows = b.decode(errors="replace").splitlines()
            a = int(A2 or 1); z = int(A3 or len(rows))
            out.append("%s: blob %s, %d lines; lines %d to %d:" % (A, s[:10], len(rows), a, z))
            for n in range(a, min(z, len(rows)) + 1):
                out.append("   %d: %s" % (n, rows[n - 1][:320]))
        else:
            out.append("%s: blob %s, %d bytes; its shape:" % (A, s[:10], len(b)))
            try:
                shape(json.loads(b.decode(errors="replace")), int(A2 or 4), "   ")
            except Exception as e:
                out.append("   NOT JSON: %s" % str(e)[:200])
else:
    out.append("NO SUCH MODE %s" % MODE)
out.append("Read only. No fetch. Nothing started. Nothing deleted. It meets nothing.")
out.append("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;")
out.append("   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw.")
O = "%s/c222.%s.full.txt" % (D, re.sub(r"[^A-Za-z0-9._]", "_", LABEL)[:60])
with open(O, "w") as fh:
    fh.write("\n".join(out) + "\n")
for t in out[:L]:
    print(t[:330])
print("(%d lines left out of %d; limit %d)" % (max(0, len(out) - L), len(out), L))
