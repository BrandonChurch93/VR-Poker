"""B5112 (3) bar (R): roomMade of a trial's report against the refit's, face by face. "Worse" as BARS_f.md sets it: points, farthestMm, farthestToothMm,
gumFarthestMm, gumPoints or notCleared greater, a tooth named that the refit does not name there, or a named tooth's mm greater.
usage: roomworse.py <refit report json> <trial report json>"""
import sys, json
a = json.load(open(sys.argv[1]))['roomMade']; b = json.load(open(sys.argv[2]))['roomMade']; worse = []; other = []
for f in sorted(set(a) | set(b)):
    x, y = a.get(f, {}), b.get(f, {})
    for k in ('points', 'farthestMm', 'farthestToothMm', 'gumFarthestMm', 'gumPoints', 'notCleared'):
        if x.get(k, 0) != y.get(k, 0): (worse if y.get(k, 0) > x.get(k, 0) else other).append(f"{f}/{k}: {x.get(k)} -> {y.get(k)}")
    tx, ty = x.get('teeth', {}), y.get('teeth', {})
    for t in sorted(set(tx) | set(ty)):
        if tx.get(t) != ty.get(t): (worse if ty.get(t, 0) > tx.get(t, 0) else other).append(f"{f}/teeth/{t}: {tx.get(t)} -> {ty.get(t)}")
    for k in sorted((set(x) | set(y)) - {'points', 'farthestMm', 'farthestToothMm', 'gumFarthestMm', 'gumPoints', 'notCleared', 'teeth'}):
        if x.get(k) != y.get(k): other.append(f"{f}/{k}: {x.get(k)} -> {y.get(k)}")
print(f"roomMade: faces {len(set(a) | set(b))}; fields worse than the refit's: {len(worse)}"); [print("  WORSE " + w) for w in worse]
print(f"fields that differ and are not worse: {len(other)}"); [print("  " + w) for w in other]
