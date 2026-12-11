#!/bin/bash
# jobs 1201 and 1202 (second builder; B6030 (4); a read): THE GATE (gate_on_trial_named_in_a_tree.sh, unchanged: tsc and its seven test files)
# on the joined line's tip 0743e0b4 in /tmp/w/j3, one queue file a pair (env K): K=g6t = the scratch film of the sixth rule fitted by that
# tip's mouth beside the standing rough fitted; K=g6s = the standing pair fitted the same way (job 1200 made both). The gate lays the fitted
# pair at public/assets/men of the SCRATCH tree j3 and puts the tree's own back after. With K=g6s, after its gate, the rows of the two gates
# side by side: rows by word a file, and every row whose word differs. One process at a time. No test is changed, skipped or given more
# time; no head file of the repo is changed; nothing is committed by this job.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; K=${K:?K}; L=$G/job_gate_$K.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); echo "gate job $K start $(mt) free $D MB; main $(cd $M && git rev-parse --short=9 HEAD)" > $L
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ "$(git -C /tmp/w/j3 rev-parse --short=8 HEAD)" = 0743e0b4 ] || { say "STOP: j3 is not at 0743e0b4"; exit 1; }
[ "$(git -C /tmp/w/j3 status --short -uno | wc -l)" = 0 ] || { say "STOP: j3 differs before the gate"; exit 1; }
rm -f /dev/shm/g/$K.done
bash $S/gate_on_trial_named_in_a_tree.sh /tmp/w/j3 $K; say "gate exit $?"
cp /dev/shm/g/gates_on_trial_${K}_in_j3.log.txt $G/
say "j3 after: $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB"
[ "$K" = g6s ] && python3 -B - $G >> $L 2>&1 <<'PY'
import json, sys, glob, os
G = sys.argv[1]; out = {'is_': 'the gate on 0743e0b4 in /tmp/w/j3: the scratch film of the sixth rule fitted (g6t) beside the standing pair fitted (g6s); a read; it judges nothing', 'files': {}}
def rows(p):
    try: d = json.load(open(p))
    except Exception as x: return None
    return {a['fullName']: a['status'] for t in d['testResults'] for a in t['assertionResults']}
for p in sorted(glob.glob('/dev/shm/g/g6s.*.json')):
    n = os.path.basename(p)[4:]; s = rows(p); t = rows('/dev/shm/g/g6t.' + n)
    if s is None or t is None: print('  ', n, 'no json:', 'standing' if s is None else '', 'scratch' if t is None else ''); out['files'][n] = 'no json'; continue
    cnt = lambda r: {w: sum(1 for v in r.values() if v == w) for w in sorted(set(r.values()))}
    diff = sorted(k for k in set(s) | set(t) if s.get(k) != t.get(k))
    out['files'][n] = {'standing': cnt(s), 'scratchFilm': cnt(t), 'rowsWhoseWordDiffers': [{'row': k, 'standing': s.get(k), 'scratchFilm': t.get(k)} for k in diff]}
    print('  ', n, 'standing', cnt(s), 'scratch film', cnt(t), 'rows whose word differs', len(diff))
    for k in diff[:6]: print('      ', s.get(k), '->', t.get(k), ':', k[:170])
for k in ('g6s', 'g6t'):
    try: out['tsc_' + k] = open('/dev/shm/g/gates_on_trial_%s_in_j3.log.txt' % k).read().split('tsc exit ')[1].split()[0]
    except Exception as x: out['tsc_' + k] = None
print('   tsc exit: standing', out['tsc_g6s'], '; scratch film', out['tsc_g6t'])
json.dump(out, open(G + '/gate_rows_scratch_film_beside_standing_on_0743e0b4.json', 'w'), indent=1)
PY
say "done"
