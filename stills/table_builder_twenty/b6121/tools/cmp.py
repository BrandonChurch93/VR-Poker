# cmp.py <before.jsonl> <after.jsonl>: every stamp of two dumps of zz_s21count, set side by side by seed, thing and first tick.
import json, sys
NAMED = {"gather", "pot"}
def load(p):
    d = {}
    for line in open(p):
        r = json.loads(line); k = (r["seed"], r["id"], r["first"])
        assert k not in d, k
        d[k] = r
    return d
b, a = load(sys.argv[1]), load(sys.argv[2])
F = ["kind", "seat", "action", "variant", "since", "known", "cut"]
the = {k for k, r in b.items() if r["kind"] not in NAMED and r["since"] == r["first"] - 1}
moves = {(k[0], b[k]["seat"], b[k]["kind"], k[2]) for k in the}
print(f"stamps before {len(b)}, after {len(a)}; only before {len(set(b) - set(a))}, only after {len(set(a) - set(b))}")
print(f"before: began on first less one, not by name: {len(the)} things in {len(moves)} moves")
aft = [k for k, r in a.items() if r["kind"] not in NAMED and r["since"] == r["first"] - 1]
print(f"after: began on first less one, not by name: {len(aft)} things")
other = [k for k in b if k in a and k not in the]
diff = [k for k in other if any(b[k][f] != a[k][f] for f in F)]
print(f"the others, {len(other)}: differ in kind, seat, action, variant, start, written tick or cut tick: {len(diff)}")
for k in sorted(diff)[:12]:
    print("   DIFF", k, {f: (b[k][f], a[k][f]) for f in F if b[k][f] != a[k][f]})
byf = {}
for k in diff:
    for f in F:
        if b[k][f] != a[k][f]: byf[f] = byf.get(f, 0) + 1
if byf: print("   by field:", byf, "seeds:", sorted({k[0] for k in diff}))
# the turned ones, after
rows = {}
for k in sorted(the):
    if k not in a: print("   GONE", k); continue
    r = a[k]; key = (b[k]["kind"], b[k]["action"], r["action"], r["since"] - r["first"], r["known"] - r["first"], None if r["cut"] is None else "cut", r["since"] >= r["first"])
    rows[key] = rows.get(key, 0) + 1
for key, n in sorted(rows.items(), key=str):
    print(f"   turned: {n} things: a {key[0]}, before \"{key[1]}\", after \"{key[2]}\" begun on first plus {key[3]}, written on first plus {key[4]}, later {key[5] or 'not cut'}")
late = [k for k in the if k in a and a[k]["since"] < a[k]["first"]]
print(f"of the {len(the)}, after: written with an action begun before first (taken after the wait): {len(late)}")
for k in sorted(late)[:8]: print("   LATE", k, {f: (b[k][f], a[k][f]) for f in F})
soon = [k for k in the if k in a and a[k]["cut"] is not None and a[k]["cut"] - a[k]["first"] <= 8]
print(f"of the {len(the)}, after: cut within 8 ticks of first: {len(soon)}")
