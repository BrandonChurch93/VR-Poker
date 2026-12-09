"""records_differ.py <folder before> <folder after> [<word a path must hold> ...]
A PRINT: every .json record that stands in both folders under one name is laid flat (a path to each leaf) and the
leaves that differ are listed, before and after; leaves that say only where and when the record was made (commit,
changes, sha256, blob, seconds, the folders' own paths) are left out and counted. A list of numbers longer than 12 is
said as its length, its sum and how many places differ. Nothing is written. With words after the two folders only the
paths that hold one of them are listed (the count is of all)."""
import json, os, sys
a, b = sys.argv[1:3]; only = sys.argv[3:]; SKIP = ("commit", "changes", "sha256", "blob", "seconds", "took", "made", "when", "work", "folder", "path", "file")
def flat(v, p, out):
    if isinstance(v, dict):
        for k in v: flat(v[k], p + "/" + str(k), out)
    elif isinstance(v, list) and len(v) > 12 and all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in v): out[p] = ("list", len(v), round(float(sum(v)), 4), tuple(v))
    elif isinstance(v, list):
        for i, x in enumerate(v): flat(x, p + "/%d" % i, out)
    else: out[p] = v
said = lambda v: ("%d numbers, sum %s" % (v[1], v[2])) if isinstance(v, tuple) and v and v[0] == "list" else json.dumps(v)
names = sorted(n for n in os.listdir(a) if n.endswith(".json") and os.path.exists(os.path.join(b, n)))
print("records_differ.py: before %s, after %s; records under one name in both: %d" % (a, b, len(names)))
for n in names:
    A, B = {}, {}; flat(json.load(open(os.path.join(a, n))), "", A); flat(json.load(open(os.path.join(b, n))), "", B); keys = sorted(set(A) | set(B)); left = [k for k in keys if any(s in k.lower().rsplit("/", 1)[-1] for s in SKIP)]
    diff = [k for k in keys if k not in left and A.get(k, "(not there)") != B.get(k, "(not there)")]
    print("%s: %d leaves, %d left out as the making's own, %d differ" % (n, len(keys), len(left), len(diff)))
    for k in diff:
        if only and not any(w in k for w in only): continue
        va, vb = A.get(k, "(not there)"), B.get(k, "(not there)"); extra = ""
        if isinstance(va, tuple) and isinstance(vb, tuple) and va[1] == vb[1]: extra = " (%d places differ)" % sum(1 for x, y in zip(va[3], vb[3]) if x != y)
        print("    %s: %s -> %s%s" % (k, said(va), said(vb), extra))
