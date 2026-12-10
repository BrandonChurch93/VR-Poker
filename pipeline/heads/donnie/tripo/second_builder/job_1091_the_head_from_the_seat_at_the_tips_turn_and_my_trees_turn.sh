#!/bin/bash
# job 1091 (second builder; B5893 (2), Dec 10): a read, no build, no head file changed.
# PART 1, my own unit files once on the tip and once on my own tree:
#   pipeline/heads/donnie/head.test.mjs and pipeline/heads/donnie/tripo/shapes.test.mjs as they stand at the main tree's commit.
#   tip: the scratch tree /tmp/w/j3 (bfa3d3fa) does not carry them, so the two files and pipeline/heads/donnie/donnie.json are laid
#   there as files git does not track, run by the unit project, and taken away again. head.test reads the tip's own pair in
#   public/assets/men; shapes.test reads my folder of the main tree (DONNIE_HEAD_DIR), i.e. my standing pair and my records, with the
#   tip's code. own: the main tree as it stands.
# PART 2, stills from the seat (0,1.25,0.898 aimed 0.827,1.26,0; 1600x900; drawer gl), both tiers:
#   faces: rest (idle, look on the table's middle 0,0.74,0), you (idle, look held on the player 0,1.25,0.898), laugh (the laugh's
#   peak shapes on the body's laugh at its peak tick, look on the player), speech (the widest frame of his lines' files, jaw x 0.62,
#   look on the player).  frames: whole (26.3 degrees, lit and bit planes) and close (13.3 degrees, lit).
#   tip = /tmp/w/j3 with its own pair; own = /tmp/w/j2 with the standing pair (--head); tipst = /tmp/w/j3 with the standing pair,
#   whole and lit only (so that the file's share and the turn's share can be told apart).
# Disk is printed before each browser run; none is drawn under 2,000 MB; one browser at a time.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b8; W=/dev/shm/rr3/t6; mkdir -p $G $W; L=$G/job1091.log
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
echo "job 1091 start $(mt) free $(free) MB; main $(cd $M && git rev-parse --short=9 HEAD); j3 $(cd /tmp/w/j3 && git rev-parse --short=9 HEAD) j2 $(cd /tmp/w/j2 && git rev-parse --short=9 HEAD)" > $L
rows() { python3 -B - "$1" >> $L 2>&1 <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))
    print('  rows', d['numTotalTests'], 'passed', d['numPassedTests'], 'failed', d['numFailedTests'], 'skipped', d['numPendingTests'], 'todo', d.get('numTodoTests'))
    for t in d['testResults']:
        n = {}
        for a in t['assertionResults']:
            n[a['status']] = n.get(a['status'], 0) + 1
            if a['status'] != 'passed': print('    ', a['status'].upper() + ':', a['fullName'][:170])
        print('  ', t['name'].split('VR-Poker/')[-1].split('/w/')[-1], n)
except Exception as x:
    print('  no json:', x)
PY
}
# ---- PART 1
U="pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/tripo/shapes.test.mjs"
cd /tmp/w/j3 || exit 1
for f in pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs; do [ -e $f ] && { say "STOP: $f stands in j3 already"; exit 1; }; cp $M/$f $f; done
s=$(date +%s); DONNIE_HEAD_DIR=$M/pipeline/heads/donnie/tripo npx vitest run --project unit $U --reporter=json --outputFile=$G/unit.tip.json > $G/unit.tip.txt 2>&1; e=$?
say "unit files on the tip j3 exit $e $(( $(date +%s) - s )) s"; rows $G/unit.tip.json
rm -f pipeline/heads/donnie/head.test.mjs pipeline/heads/donnie/donnie.json pipeline/heads/donnie/tripo/shapes.test.mjs
say "j3 after: differ $(git status --short | wc -l)"
cd $M; s=$(date +%s); npx vitest run --project unit $U --reporter=json --outputFile=$G/unit.own.json > $G/unit.own.txt 2>&1; e=$?
say "unit files on my own tree exit $e $(( $(date +%s) - s )) s"; rows $G/unit.own.json
# ---- PART 2
T=$S/ring_still_root_named_flat_by_bit_planes.mjs
for t in j3 j2; do python3 -B $S/widest_speech_frame_of_donnies_lines.py --root /tmp/w/$t --out $G/speech.$t.json >> $L 2>&1; done
SP3=$(python3 -c "import json;print(json.dumps(json.load(open('$G/speech.j3.json'))['shapes'],separators=(',',':')))"); SP2=$(python3 -c "import json;print(json.dumps(json.load(open('$G/speech.j2.json'))['shapes'],separators=(',',':')))")
SH3=$(cat /dev/shm/g/b6/laughpeak.j3.shapes.json); SH2=$(cat /dev/shm/g/b5/laughpeak.shapes.json)
say "speech shapes the same on both trees: $([ "$SP3" = "$SP2" ] && echo yes || echo no); laugh shapes the same: $([ "$SH3" = "$SH2" ] && echo yes || echo no)"
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --px 1600,900"; YOU="--look 0,1.25,0.898"; TAB="--look 0,0.74,0"
one() { n=$1; shift; f=$(free); [ "$f" -ge 2000 ] || { say "$n not drawn: $f MB, under 2,000 MB"; return; }; xvfb-run -a node $T "$@" --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $? (free before $f MB)"; }
face() { # tree-name face  -> prints the flags of that face
  case $2 in rest) echo "$TAB";; you) echo "$YOU";;
    laugh) echo "$YOU --action laugh --acted 176 --lasts 476 --face laughpeak --shapes $([ $1 = own ] && echo "$SH2" || echo "$SH3")";;
    speech) echo "$YOU --face speechwidest --shapes $([ $1 = own ] && echo "$SP2" || echo "$SP3")";; esac; }
root() { case $1 in tip) echo "--root /tmp/w/j3 --tier $2";; own) echo "--root /tmp/w/j2 --tier $2 --head /dev/shm/t/w7.$2.glb";; tipst) echo "--root /tmp/w/j3 --tier $2 --head /dev/shm/t/w7.$2.glb";; esac; }
for fc in you laugh speech rest; do for tier in rough film; do for tr in tip own; do
  n=$tr.$tier.$fc.whole; one $n $(root $tr $tier) $SEAT --fov 26.3 $(face $tr $fc) --flat
  python3 -B $S/flat_parts_px_in_a_box_by_bit_planes.py --still $W/$n.png --box 0,0,1599,899 --out $G/parts.$n.json > $G/parts.$n.txt 2>&1 || say "$n parts reader failed"
done; done; say "PART whole $fc done"; done
for fc in you laugh speech rest; do for tier in rough film; do for tr in tip own; do one $tr.$tier.$fc.close $(root $tr $tier) $SEAT --fov 13.3 $(face $tr $fc); done; done; done; say "PART close done"
for fc in you laugh speech rest; do for tier in rough film; do one tipst.$tier.$fc.whole $(root tipst $tier) $SEAT --fov 26.3 $(face tipst $fc); done; done; say "PART tipst done"
rm -rf $S/__pycache__
say "trees: j2 $(cd /tmp/w/j2 && git status --short | wc -l) j3 $(cd /tmp/w/j3 && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
