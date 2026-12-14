# sum78.py: a second count for my list's l.186 (45.575). Reads the kept dump alone; writes nothing but its print.
import json, bisect, collections
F = '/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'
PAY = {'ante', 'bet', 'call', 'raise'}
tab = collections.defaultdict(lambda: collections.defaultdict(list))  # seed -> seat -> [(first, action)]
kinds = collections.Counter()
for line in open(F):
    r = json.loads(line)
    if r.get('kind') in PAY and r.get('nth') == 0:
        tab[r['seed']][r['seat']].append((r['first'], r['kind']))
        kinds[r['kind']] += 1
hist = collections.Counter(); at30 = collections.Counter(); leastAfter = {}
pairs = 0
for seed, seats in tab.items():
    for s in seats: seats[s].sort()
    for s, rows in seats.items():
        for f, k in rows:
            best = None
            for o, orows in seats.items():
                if o == s: continue
                i = bisect.bisect_left(orows, (f, ''))
                if i < len(orows) and (best is None or orows[i] < best): best = orows[i]
            if best is None: continue
            pairs += 1; g = best[0] - f; hist[g] += 1
            if g == 30: at30[(k, best[1])] += 1
            if k not in leastAfter or g < leastAfter[k]: leastAfter[k] = g
print('nights', len(tab), 'payments', sum(kinds.values()), dict(kinds))
print('pairs', pairs, 'least gap', min(hist))
print('at exactly 30:', hist[30], dict(at30))
print('under 30:', sum(v for g, v in hist.items() if g < 30))
print('31 to 44:', sum(v for g, v in hist.items() if 31 <= g <= 44))
print('45 to 66:', sum(v for g, v in hist.items() if 45 <= g <= 66))
print('least gap after each kind:', dict(sorted(leastAfter.items())))
