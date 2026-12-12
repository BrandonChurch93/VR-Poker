# /dev/shm/b7107/steps.py: B7115 (3), by file. Every print under kit/notes/b6759 with "drawn donnie.action.top-up-his-money.1 step N":
# the ticks by step, per file; the top ups (runs of ticks) and each one's highest step.
import re, glob, collections, os
tot = collections.Counter(); files = 0
for f in sorted(glob.glob('/home/user/wt/kit/notes/b6759/**/*', recursive=True)):
    if not os.path.isfile(f): continue
    try: t = open(f, errors='replace').read()
    except Exception: continue
    if 'drawn donnie.action.top-up-his-money.1 step' not in t: continue
    files += 1; seen = {}
    for l in t.split('\n'):
        m = re.match(r'^Z\w+ (\d+) .*drawn donnie\.action\.top-up-his-money\.1 step (\d+)', l)
        if m: seen[int(m.group(1))] = int(m.group(2))
    ticks = sorted(seen); runs = []
    for k in ticks:
        if runs and k - runs[-1][-1] <= 4: runs[-1].append(k)
        else: runs.append([k])
    c = collections.Counter(seen.values()); tot.update(c)
    print('%s: %d ticks, steps %s; top ups %d: %s' % (os.path.relpath(f, '/home/user/wt/kit/notes/b6759'), len(ticks), dict(sorted(c.items())), len(runs), '; '.join('%d to %d highest step %d' % (r[0], r[-1], max(seen[k] for k in r)) for r in runs[:8])))
print('files %d; ticks by step over all (a tick counted once a file): %s; at step 10: %d, at step 11: %d' % (files, dict(sorted(tot.items())), tot[10], tot[11]))
