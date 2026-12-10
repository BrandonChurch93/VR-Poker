# seedplan.py <dump>: the player's dealt cards of a dump (zz_dealdump), as the words handdraw.sh and the take want:
# ids, the scan's ticks, the "b" list (landing tick:card), the landing ticks.
import sys
ways = {}
for l in open(sys.argv[1]):
    w = l.split()
    if len(w) < 16 or w[2] != 'goes' or w[4] != 'deal' or int(w[0]) > 5300: continue
    ways.setdefault(w[1], []).append((int(w[0]), float(w[7])))
mine = sorted(((v[0][0] - 1, v[-1][0] + 1, c) for c, v in ways.items() if v[-1][1] > 300))
print(",".join(c for _, _, c in mine)); print(f"{mine[0][0]}-{mine[-1][1]}/1"); print(",".join(f"{b}:{c}" for _, b, c in mine)); print(",".join(str(b) for _, b, _ in mine))
