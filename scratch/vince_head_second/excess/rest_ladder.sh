#!/bin/bash
# rest_ladder.sh begin | step <name> <press> <bite> | read <name> | end      -- the lead's B5946 (2); steps, control and meanings: rest_ladder.notes.txt (+ .fix).
# begin: copies of the 14 approved pictures into the export (from the game tree's own checkout; deleted at end); the export's presets.json kept beside.
# step : writes the step's numbers into THE EXPORT'S pipeline/heads/vince/presets.json (faces.rest: mouthPressLeft = mouthPressRight = <press>,
#        vince_toothpickBite = <bite>), then ONE draw and ONE page read a tier (rough, then film 4bcaaff2), one after another, by join_rest_draw.sh and
#        join_rest_page.sh as pushed; puts presets.json back and says its blob; L1: what weights.jsonl says was laid. Stops under 1,600 MB on root.
# read : A columns_mm.py (sed copy: stills' names and the row lips_rest_outline.py finds), B lips_gap_mm.py (unchanged), C lips_line_rest.py (unchanged).
# end  : deletes the copies of approved pictures, puts the join's page reads back in /tmp/vh/pwj, says the blobs and the trees' status.
T=/tmp/vh/tip; J=/tmp/vh/joinrest; L=/tmp/vh/ladder; P=$T/pipeline/heads/vince/presets.json; CL=/home/user/workspace/VR-Poker
FH=$CL/public/assets/men/vince-head.film.glb; RH=$T/public/assets/men/vince-head.rough.glb; export PYTHONDONTWRITEBYTECODE=1
free_line () { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"; }
busy () { if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi; }
case "$1" in
begin) busy; free_line BEGIN
  [ -f $L/presets.orig.json ] || cp $P $L/presets.orig.json; echo "the export's presets.json: blob $(git hash-object --no-filters $P); kept beside: $(git hash-object --no-filters $L/presets.orig.json)"
  mkdir -p $L/J_pose; cp /tmp/vh/pwj/restb.rough.json /tmp/vh/pwj/restb.film.json $L/J_pose/
  python3 -B - <<'PY'
import json, os, shutil
G, C = '/tmp/vh/game', '/tmp/vh/tip'; os.makedirs(C + '/references/approved', exist_ok=True); n = 0
for k, v in json.load(open(C + '/config/showcase.json'))['keys'].items():
    assert v['file'].startswith('references/approved/'); shutil.copyfile(G + '/' + v['file'], C + '/' + v['file']); n += 1
print('copies of approved pictures in the export (deleted at end):', len(os.listdir(C + '/references/approved')), 'for', n, 'keys')
PY
  ;;
step) N="$2"; PR="$3"; BI="$4"; busy
  rf=$(df -BM / | awk 'NR==2{print $4}' | tr -d M); [ "$rf" -ge 1600 ] || { echo "STOP: root free $rf MB is under 1,600"; exit 8; }
  [ "$(git hash-object --no-filters $P)" = "$(git hash-object --no-filters $L/presets.orig.json)" ] || { echo "STOP: the export's presets.json is not as kept"; exit 7; }
  free_line "STEP $N (press $PR, bite $BI) BEFORE"
  python3 -B - "$P" "$PR" "$BI" <<'PY'
import json, sys
p, pr, bi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); d = json.load(open(p)); r = d['faces']['rest']
r['mouthPressLeft'] = pr; r['mouthPressRight'] = pr; r['vince_toothpickBite'] = bi; json.dump(d, open(p, 'w'), indent=2); print('   the export\'s copy now says faces.rest =', json.dumps(r))
PY
  ec=0
  for tier in rough film; do D=L_${N}_$tier; [ $tier = rough ] && H=$RH || H=$FH; AG=""; [ "$N" = C ] && { [ $tier = rough ] && AG=$J/D1_rough || AG=$J/D4_film_placed; }
    bash $J/join_rest_draw.sh $D $tier $H $AG || { ec=1; break; }
    bash $J/join_rest_page.sh $tier $H || { ec=1; break; }; cp /tmp/vh/pwj/restb.$tier.json $J/$D/restb.$tier.json
    python3 -B - "$J/$D/weights.jsonl" "$PR" "$BI" "$N" "$tier" <<'PY'
import json, sys
f, pr, bi, n, t = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]; ok = True
for l in open(f):
    s = json.loads(l)['shapes']; g = lambda k: float(s.get(k, 0)); ok = ok and abs(g('mouthPressLeft') - pr) < 1e-6 and abs(g('mouthPressRight') - pr) < 1e-6 and abs(g('vince_toothpickBite') - bi) < 1e-6 and abs(g('mouthFrownLeft') - 0.25) < 1e-6 and abs(g('mouthFrownRight') - 0.3) < 1e-6
print('   L1 step %s %s: the weights laid are the step\'s: %s' % (n, t, 'YES' if ok else 'NO -- NOT READ'))
PY
  done
  cp $L/presets.orig.json $P; echo "   presets.json put back: blob $(git hash-object --no-filters $P) (kept $(git hash-object --no-filters $L/presets.orig.json))"
  free_line "STEP $N AFTER"; exit $ec ;;
read) N="$2"; busy; ulimit -v 3000000; cd $CL || exit 2; SF=$J/L_${N}_film; SR=$J/L_${N}_rough; F=$SF/vince_film_seat_rest.png; R=$SR/vince_rough_seat_rest.png
  echo "===== READ of step $N $(TZ=America/Boise date '+%-I:%M:%S %p') | page's pose of the step: film shapes $(python3 -B -c "import json;print(json.dumps(json.load(open('$SF/restb.film.json'))['shapes']))") | rough $(python3 -B -c "import json;print(json.dumps(json.load(open('$SR/restb.rough.json'))['shapes']))")"
  echo "== C the lips' line: lips_line_rest.py"; python3 -B /tmp/vh/lipline/lips_line_rest.py $F $R $L/lips_line_rest.$N.json ladder_$N 0; echo "exit $?"
  yf=$(python3 -B /tmp/vh/ulrow/lips_rest_outline.py $F film 624 363 369 | grep -o "the line's row is y [0-9]*" | head -1 | grep -o '[0-9]*$'); yr=$(python3 -B /tmp/vh/ulrow/lips_rest_outline.py $R rough 624 363 369 | grep -o "the line's row is y [0-9]*" | head -1 | grep -o '[0-9]*$')
  mkdir -p $L/var/$N; v=$L/var/$N/columns_mm.py
  sed -e "s#/tmp/vh/lower4/drawB/vince_film_seat_rest.png#$F#g" -e "s#/tmp/vh/normals/draw1_rough_placed/vince_rough_seat_rest.png#$R#g" -e "s#LY = {\"film\": 366, \"rough\": 365}#LY = {\"film\": $yf, \"rough\": $yr}#" /tmp/vh/excess/columns_mm.py > $v
  echo "== A columns_mm.py (sed copy; the line's row by lips_rest_outline.py: film $yf, rough $yr; lines of the copy that differ from the tool: $(diff /tmp/vh/excess/columns_mm.py $v | grep -c '^>'))"
  python3 -B $L/rerun_step.py $v $FH $SF $SR 2>&1 | grep -v "^   rest x\|^   fall-off\|^   cells read" | cut -c1-420; echo "exit ${PIPESTATUS[0]}"
  echo "== B lips_gap_mm.py (unchanged)"; python3 -B $L/rerun_step.py /tmp/vh/band/lips_gap_mm.py $FH $SF $SR 2>&1 | grep "^== \|x 64[0-4] \|close columns with both\|^rerun_step\|Error\|Traceback" | cut -c1-330; echo "exit ${PIPESTATUS[0]}"
  echo "===== READ of step $N ended $(TZ=America/Boise date '+%-I:%M:%S %p')" ;;
end) busy; rm -rf $T/references/approved; cp $L/J_pose/restb.rough.json $L/J_pose/restb.film.json /tmp/vh/pwj/
  echo "L2: the export's presets.json blob $(git hash-object --no-filters $P), kept $(git hash-object --no-filters $L/presets.orig.json) | copies of approved pictures left outside the game tree: $(find /tmp/vh /dev/shm/vh -path '*references/approved*' -type f 2>/dev/null | grep -vc '^/tmp/vh/game/')"
  echo "    clone: HEAD $(git -C $CL rev-parse HEAD), status [$(git -C $CL status --short | tr '\n' ';')] | game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD), status [$(git -C /tmp/vh/game status --short | tr '\n' ';')]"
  free_line END ;;
*) echo "usage"; exit 2 ;;
esac
