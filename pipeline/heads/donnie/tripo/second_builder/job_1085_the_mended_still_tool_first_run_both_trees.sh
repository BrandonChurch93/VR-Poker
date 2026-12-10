#!/bin/bash
# B5863 (2), first run of ring_still_that_names_the_root_on_any_tip.mjs: the standing rough 0ede6f9a from the seat's eye, fov 26.3,
# 1600 by 900, drawer gl, in my own tree j2 (3ee7ed375) and in the joined tip's tree j3 (bfa3d3fa), at rest with the look held on the
# seat for 180 ticks, and with the young look R (5 ticks old) of job 1082. Read: is the root named, where the mount faces, the look's
# fields after the still. Scratch stills, not a proof, sent to no one, not in git. No head file changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b6; W=/dev/shm/rr3/t1; mkdir -p $G $W; L=$G/first.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
T=$S/ring_still_that_names_the_root_on_any_tip.mjs
one() { xvfb-run -a node $T --root /tmp/w/$2 --tier rough --head /dev/shm/t/w7.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --px 1600,900 --fov 26.3 $3 --drawer gl --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null; say "$1 exit $?"; }
for t in j2 j3; do
  one rest.$t $t "--look 0,1.25,0.898"
  one young.$t $t "--look -0.0012,1.2689,-0.5884 --from 0,1.2,0.9 --into 5"
done
python3 -B - > $G/first.read.txt 2>&1 <<'PY'
import json
for n in ['rest.j2','rest.j3','young.j2','young.j3']:
    try:
        d=json.load(open('/dev/shm/rr3/t1/%s.png.record.json'%n))
        print(n, 'places', d['lightsTsPlacesThatHeldTheLine'], 'root', d['sceneRootNamed'], 'faces', d['mountInTheRoom'] and d['mountInTheRoom']['faces'], 'eye', d['eyeShapesThePageHadSetAtTheStill'], 'fields', json.dumps(d['donnieFieldsAfterTheStill'])[:500], 'errors', len(d['pageErrors']), 'differing', d['checkout']['filesThatDifferFromTheCommit'])
    except Exception as e: print(n, 'no record', e)
PY
say "done"
