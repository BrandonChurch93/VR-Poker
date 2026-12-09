import re, json, collections
L = open("/tmp/fg/wait.clean.log").read().split("\n")
start = next(i for i, l in enumerate(L) if "Failed Tests" in l)
blocks = []; cur = None
for l in L[start:]:
    if l.startswith(" FAIL "):
        if cur is None or cur["err"] is not None: cur = {"names": [], "err": None, "frames": [], "more": []}; blocks.append(cur)
        cur["names"].append(re.sub(r"^ FAIL +unit +", "", l))
    elif cur is not None:
        if cur["err"] is None and re.match(r"^(\w*Error)\b", l): cur["err"] = l
        elif l.startswith(" ❯ "): cur["frames"].append(l[3:].strip())
        elif cur["err"] is not None and len(cur["more"]) < 14 and l.strip() and not l.startswith("⎯"): cur["more"].append(l)
rows = []
for b in blocks:
    for n in b["names"]:
        f = n.split(" > ")[0]
        top = b["frames"][-1] if b["frames"] else ""
        rows.append({"file": f, "name": " > ".join(n.split(" > ")[1:]), "err": b["err"], "frames": b["frames"], "more": b["more"]})
json.dump(rows, open("/tmp/fg/wait.rows.json", "w"), indent=0)
print(len(blocks), "blocks;", len(rows), "rows")
c = collections.Counter(r["file"] for r in rows)
for f, n in sorted(c.items()): print(n, f)
