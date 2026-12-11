#!/bin/bash
# job 1259 (second builder; B6233 (1), a row of my list on the x5 scratch file; a read): THE GATE (gate_on_trial_named_in_a_tree.sh,
# unchanged: tsc and its seven test files) on the joined line's tip 0743e0b4 in /tmp/w/j3 with K=x5t = the scratch rough of rule x5
# fitted by that tip's mouth (job 1258) beside the standing film fitted. The gate lays the fitted pair at public/assets/men of the
# SCRATCH tree j3 and puts the tree's own back after. Then its rows beside the rows of the SAME gate on the standing pair fitted the
# same way (g6s, job 1202, 9:36 PM MT, Dec 10; the same tree and commit): rows by word a file, every row whose word differs, and for
# the rows red in both whether the red's own words (its message) are the same. One process at a time. No test is changed, skipped or
# given more time; no head file of the repo is changed; nothing is named, offered, placed or committed by this job.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b59; mkdir -p $G; K=x5t; L=$G/job_1259.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }; say() { echo "$* $(mt)" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); echo "gate job $K start $(mt) free $D MB; main $(cd $M && git rev-parse --short=9 HEAD)" > $L
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ "$(git -C /tmp/w/j3 rev-parse --short=8 HEAD)" = 0743e0b4 ] || { say "STOP: j3 is not at 0743e0b4"; exit 1; }
[ "$(git -C /tmp/w/j3 status --short -uno | wc -l)" = 0 ] || { say "STOP: j3 differs before the gate"; exit 1; }
[ -f /dev/shm/f/$K.n.rough.glb ] && [ "$(sha256sum /dev/shm/f/$K.n.film.glb | cut -c1-8)" = "$(sha256sum /dev/shm/f/g6s.n.film.glb | cut -c1-8)" ] || { say "STOP: the fitted pair x5t is not there, or its film is not the standing film fitted"; exit 1; }
[ "$(ls /dev/shm/g/g6s.*.json 2>/dev/null | wc -l)" = 7 ] || { say "STOP: the standing pair's gate rows (g6s) are not there"; exit 1; }
rm -f /dev/shm/g/$K.done
bash $S/gate_on_trial_named_in_a_tree.sh /tmp/w/j3 $K; say "gate exit $?"
cp /dev/shm/g/gates_on_trial_${K}_in_j3.log.txt $G/
say "j3 after: $(git -C /tmp/w/j3 status --short -uno | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB"
python3 -B - $G >> $L 2>&1 <<'PY'
import json, sys, glob, os
G = sys.argv[1]; out = {'is_': 'the gate on 0743e0b4 in /tmp/w/j3: the scratch rough of rule x5 fitted beside the standing film fitted (x5t) against the standing pair fitted (g6s, job 1202); a read; it judges nothing', 'files': {}}
def rows(p):
    try: d = json.load(open(p))
    except Exception as x: return None
    return {a['fullName']: (a['status'], ' '.join((a.get('failureMessages') or [''])[0].split())[:400]) for t in d['testResults'] for a in t['assertionResults']}
for p in sorted(glob.glob('/dev/shm/g/g6s.*.json')):
    n = os.path.basename(p)[4:]; s = rows(p); t = rows('/dev/shm/g/x5t.' + n)
    if s is None or t is None: print('  ', n, 'no json:', 'standing' if s is None else '', 'x5t' if t is None else ''); out['files'][n] = 'no json'; continue
    cnt = lambda r: {w: sum(1 for v in r.values() if v[0] == w) for w in sorted(set(v[0] for v in r.values()))}
    diff = sorted(k for k in set(s) | set(t) if s.get(k, ('',))[0] != t.get(k, ('',))[0]); both = sorted(k for k in s if k in t and s[k][0] == 'failed' and t[k][0] == 'failed'); unlike = [k for k in both if s[k][1] != t[k][1]]
    out['files'][n] = {'standing': cnt(s), 'x5t': cnt(t), 'rowsWhoseWordDiffers': [{'row': k, 'standing': s.get(k, ('',))[0], 'x5t': t.get(k, ('',))[0]} for k in diff], 'rowsRedInBoth': len(both),
                       'rowsRedInBothWhoseMessageDiffers': [{'row': k, 'standing': s[k][1], 'x5t': t[k][1]} for k in unlike], 'rowsRedInBothTheirMessage': [{'row': k, 'message': s[k][1]} for k in both if k not in unlike]}
    print('  ', n, 'standing', cnt(s), 'x5t', cnt(t), 'rows whose word differs', len(diff), '; red in both', len(both), '; of them with another message', len(unlike))
    for k in diff[:6]: print('      ', s.get(k, ('',))[0], '->', t.get(k, ('',))[0], ':', k[:170])
    for k in unlike[:6]: print('       MESSAGE DIFFERS:', k[:120], '|', s[k][1][:150], '|', t[k][1][:150])
for k in ('g6s', 'x5t'):
    try: out['tsc_' + k] = open('/dev/shm/g/gates_on_trial_%s_in_j3.log.txt' % k).read().split('tsc exit ')[1].split()[0]
    except Exception as x: out['tsc_' + k] = None
print('   tsc exit: standing', out['tsc_g6s'], '; x5t', out['tsc_x5t'])
json.dump(out, open(G + '/gate_rows_x5_scratch_rough_beside_standing_on_0743e0b4.json', 'w'), indent=1)
PY
say "done"
