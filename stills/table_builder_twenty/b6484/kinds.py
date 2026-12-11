# kinds.py <before.jsonl> <after.jsonl>: the stamps that change the action they carry, by kind of move, with the moves named.
import json, sys
def load(p):
    d = {}
    for line in open(p):
        r = json.loads(line); d[(r["seed"], r["id"], r["first"])] = r
    return d
b, a = load(sys.argv[1]), load(sys.argv[2])
F = ["kind", "seat", "action", "variant", "since", "known", "cut"]
ch = [k for k in b if k in a and any(b[k][f] != a[k][f] for f in F)]
print(f"stamps {len(b)} before, {len(a)} after; changed in any field {len(ch)}; changed in the action's name {sum(b[k]['action'] != a[k]['action'] for k in ch)}")
rows = {}; moves = {}
for k in ch:
    key = (b[k]["kind"], b[k]["seat"], b[k]["action"], a[k]["action"])
    rows[key] = rows.get(key, 0) + 1
    moves.setdefault((k[0], b[k]["seat"], k[2]), []).append(k)
for key, n in sorted(rows.items()): print(f"   {n:3d} things: kind {key[0]}, {key[1]}'s, before \"{key[2]}\", after \"{key[3]}\"")
print(f"   in {len(moves)} moves (seed, man, first tick: things by kind):")
for m, ks in sorted(moves.items()):
    kinds = {}
    for k in ks: kinds[b[k]["kind"]] = kinds.get(b[k]["kind"], 0) + 1
    k0 = sorted(ks)[0]
    print(f"      seed {m[0]}, {m[1]}, first {m[2]}: {', '.join(f'{n} {kd}' for kd, n in sorted(kinds.items()))}; before \"{b[k0]['action']}\" begun {b[k0]['since']} cut {b[k0]['cut']}; after \"{a[k0]['action']}\" begun {a[k0]['since']} written {a[k0]['known']} cut {a[k0]['cut']}")
