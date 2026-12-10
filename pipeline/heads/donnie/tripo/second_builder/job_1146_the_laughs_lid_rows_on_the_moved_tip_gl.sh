#!/bin/bash
# job 1146 (second builder; a read after the joined line's tip moved to 3d532969; no build, no head file changed): the laugh's lid rows on gl,
# rough and film, 26.3 and 13.3, the standing pair by --head, on the scratch tree of the tip /tmp/w/j3, which now stands at 3d532969, drawn by
# rows_on_the_tip_parts_for_jobs_1096_and_1097.sh (parts laughr.gl laughf.gl) as jobs 1094 and 1096 drew them on bfa3d3fa. The new reports
# overwrite the scratch ones in /dev/shm/g/b10; the reports of bfa3d3fa stand committed in second_builder/b5910/ and each new report is set
# beside its committed one: the two stills' sha256 and the eyes' cells. Disk is printed before each browser run; none under 2,000 MB.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b26; mkdir -p $G; L=$G/job1146.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "job 1146 start $(mt) free $(df -m / | tail -1 | awk '{print $4}') MB; j3 $(cd /tmp/w/j3 && git rev-parse --short=9 HEAD), $(cd /tmp/w/j3 && git status --short | wc -l) files differing" > $L
[ "$(cd /tmp/w/j3 && git rev-parse --short=8 HEAD)" = 3d532969 ] || { echo "STOP: j3 is not at 3d532969 $(mt)" >> $L; exit 1; }
JOBLOG=job1146 bash $S/rows_on_the_tip_parts_for_jobs_1096_and_1097.sh laughr.gl laughf.gl
echo "parts done $(mt); j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; main-tracked $(cd $M && git status --short -uno | wc -l) files differing" >> $L
python3 -B - $S/b5910 /dev/shm/g/b10 $G/laugh_rows_3d532969_beside_bfa3d3fa.json >> $L 2>&1 <<'PY'
import json, os, sys
old, new, outp = sys.argv[1:4]; out = []
for tier in ('rough', 'film'):
    for fov in ('26', '13'):
        for r in ('lid_edge', 'lid_edge_lamp_left_out'):
            n = 'laugh.%s.%s.gl.%s.json' % (tier, fov, r)
            try: a = json.load(open(os.path.join(old, n))); b = json.load(open(os.path.join(new, n)))
            except Exception as x: out.append(dict(report=n, notRead=str(x))); print('  ', n, 'not read:', x); continue
            row = dict(report=n, checkoutNew=b.get('checkout'), checkoutOld=a.get('checkout'), headSame=a.get('headSha256') == b.get('headSha256'),
                       namedStillSame=a['named']['sha256'] == b['named']['sha256'], markedStillSame=a['marked']['sha256'] == b['marked']['sha256'],
                       eyesSame=a.get('eyesFromThePicturesLeft') == b.get('eyesFromThePicturesLeft'), everyOtherFieldSame=all(a.get(k) == b.get(k) for k in a if k not in ('checkout', 'named', 'marked')))
            out.append(row); print('  ', n, (b.get('checkout') or '')[:8], 'beside', (a.get('checkout') or '')[:8], 'head same', row['headSame'], '; named still same', row['namedStillSame'], '; marked still same', row['markedStillSame'], '; eyes same', row['eyesSame'], '; every other field same', row['everyOtherFieldSame'])
json.dump(dict(says='the laugh lid rows on gl: reports drawn on the scratch tree of the tip at 3d532969 beside the committed reports drawn on bfa3d3fa (second_builder/b5910)', rows=out), open(outp, 'w'), indent=1)
PY
echo "done $(mt)" >> $L
