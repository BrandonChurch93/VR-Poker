# sum79.py: neighbours in one sorted list of a night's payments (45.576). Reads the kept dump alone; prints only.
import json, collections
F = '/dev/shm/b6484/dump.night.list.on0743e0b4.jsonl'
PAY = {'ante', 'bet', 'call', 'raise'}
night = collections.defaultdict(list)
for line in open(F):
    r = json.loads(line)
    if r.get('kind') in PAY and r.get('nth') == 0: night[r['seed']].append((r['first'], r['seat'], r['kind']))
other = same = 0; gaps = collections.Counter()
for rows in night.values():
    rows.sort()
    for a, b in zip(rows, rows[1:]):
        if a[1] != b[1]: other += 1; gaps[b[0] - a[0]] += 1
        else: same += 1
print('neighbours of other seats', other, 'of the same seat', same)
print('least gap', min(gaps), 'at 30:', gaps[30], 'at 31 to 44:', sum(v for g, v in gaps.items() if 31 <= g <= 44), 'at 45 to 66:', sum(v for g, v in gaps.items() if 45 <= g <= 66))
