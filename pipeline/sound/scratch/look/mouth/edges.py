# Scratch: over every shipped voice row with words, the first word's start after the file's first sounding slice and
# the last word's end before its last sounding slice. Reads the shipped json beside each file; decodes no sound.
import json, glob, math, collections, sys
rows = []
for f in sorted(glob.glob('public/audio/opus/voice/*.json')):
    d = json.load(open(f))
    wt = d.get('wordTimes') or []
    t = d.get('timing') or {}
    s = t.get('sound')
    if not wt or not s: continue
    rows.append({'id': d['id'], 'by': t.get('by'), 'passed': t.get('passed'), 'state': t.get('state'), 'a': round(wt[0]['start'] - s['from'], 3), 'b': round(s['to'] - wt[-1]['end'], 3), 'n': len(wt)})
def stats(rs, k):
    v = sorted(rs, key=lambda r: r[k]); n = len(v)
    med = v[(n - 1) // 2] if n % 2 else None
    medv = v[n // 2][k] if n % 2 else round((v[n // 2 - 1][k] + v[n // 2][k]) / 2, 3)
    p = v[math.ceil(0.95 * n) - 1]
    return f"n {n}: median {medv:.3f}{' (' + v[n//2]['id'] + ')' if n % 2 else ' (between ' + v[n//2-1]['id'] + ' and ' + v[n//2]['id'] + ')'}; 95th percentile {p[k]:.3f} ({p['id']}); largest {v[-1][k]:.3f} ({v[-1]['id']}); smallest {v[0][k]:.3f} ({v[0]['id']}); top five " + ", ".join(f"{r['id']} {r[k]:.3f}" for r in v[-5:][::-1])
print('rows with words and a measured sound:', len(rows), '; passed', sum(1 for r in rows if r['passed']), '; not passed', [r['id'] for r in rows if not r['passed']])
print('START (first word after first sound), all:', stats(rows, 'a'))
print('END (last sound after last word), all:', stats(rows, 'b'))
ok = [r for r in rows if r['passed']]
print('START, passed rows:', stats(ok, 'a')); print('END, passed rows:', stats(ok, 'b'))
by = collections.defaultdict(list)
for r in ok: by[r['by']].append(r)
for k, rs in by.items():
    print('--', k, '| START', stats(rs, 'a')); print('--', k, '| END', stats(rs, 'b'))
for i in ['A3.16', 'A10.30', 'D1.157', 'A5.07']:
    r = next(x for x in rows if x['id'] == i); print(i, 'as shipped now:', r)
for k in ('a', 'b'):
    v = sorted(r[k] for r in ok)
    for x in (0.0, 0.2, 0.23, 0.242):
        print(k, 'passed rows at or over', x, ':', sum(1 for y in v if y >= x - 1e-9), 'of', len(v))
