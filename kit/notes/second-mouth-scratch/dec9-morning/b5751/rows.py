# SCRATCH rows.py <json a> <json b> (B5753, bar M5): vitest's json reports of the gate on two trees, set row against row by file and full name.
import json, sys
def rd(p):
    d = json.load(open(p)); r = {}
    for f in d["testResults"]:
        n = f["name"].split("/tests/")[-1]
        for a in f["assertionResults"]: r[(n, a["fullName"])] = a["status"]
    return d, r
da, a = rd(sys.argv[1]); db, b = rd(sys.argv[2])
for nm, d, r in (("A", da, a), ("B", db, b)):
    c = {}
    for v in r.values(): c[v] = c.get(v, 0) + 1
    print(nm, "files", len(d["testResults"]), "rows", len(r), c)
print("rows in A alone:", len([k for k in a if k not in b]), "; rows in B alone:", len([k for k in b if k not in a]))
bad = [k for k in a if a[k] == "passed" and b.get(k, "absent") != "passed"]
print("passed on A and not passed on B:", len(bad))
for k in bad: print("  ", k[0], "|", k[1][:150], "|", b.get(k, "absent"))
turned = [k for k in a if a[k] != "passed" and b.get(k) == "passed"]
print("not passed on A and passed on B:", len(turned))
for k in turned: print("  ", k[0], "|", k[1][:150], "|", a[k])
same = [k for k in a if a[k] == "failed" and b.get(k) == "failed"]
print("failed on both:", len(same))
for k in same: print("  ", k[0], "|", k[1][:150])
new = sorted(k for k in b if k not in a)
fl = {}
for k in new: fl.setdefault(k[0], {}); fl[k[0]][b[k]] = fl[k[0]].get(b[k], 0) + 1
print("B's rows that A lacks, by file:")
for f in sorted(fl): print("  ", f, fl[f])
for k in new:
    if b[k] == "failed": print("   failed:", k[0], "|", k[1][:150])
