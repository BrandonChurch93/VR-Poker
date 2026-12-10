#!/bin/bash
# lp_draw5.sh begin | j <step> [<press> <bite>] | b | s | r <step|B|S> | end   -- the trial "line paint 5" (the lead's B5985), ROUGH ALONE.
# lp_draw4.sh and lp_smile4.sh in one file with these changes and no other: the folder is /tmp/vh/linepaint5; the 14 copies of approved pictures
# lie under /dev/shm/vh_appr5/references/approved (B5985 (5)) and the export /tmp/vh/tip sees them through ONE link (/tmp/vh/tip/references/approved,
# the helper's one path); every python runs under ulimit -v 3000000; no line of a print is cut (where a log's last lines are chosen it is said).
# begin: the copies (read from the game tree's checkout) and the link.
# j    : ONE draw in the export by proofb29f.mjs, join_rest_draw.sh's own command, the made rough head given; stills to /tmp/vh/linepaint5/J_<step>_rough.
#        With <press> <bite>: the export's presets.json set to the step for the draw and put back after it. Refuses beside another run; empties its
#        scratch; stops under 1,600 MB on root; prints memory and disk before and after.
# b    : ONE draw in the game tree, under_lip_normals_draw.sh's rough line (six stills: rest, the laugh's peak C6.21, C6.07 at tick 14) -> B_rough.
# s    : ONE draw in the game tree, lp_smile4.sh's rough line (the drawer's smile alone) -> S_rough.
# r    : NO draw: the readers of record on the step's seat rest still (lips_line_rest.py, upper_lip_red_row.py; film's still the placed pair's held
#        still, carried) and lp_px.py (px that differ outside and inside the mouth box against the held stills of the placed pair). For S: lp_px.py alone.
# end  : deletes the copies and the link; prints the count of copies of approved pictures outside the game's tree.
#        The count: files and links under /tmp, /dev/shm and /home/user/workspace whose path holds references/approved/ or whose name begins 'VR Poker - R',
#        less the game tree, the clone's own references/approved and the clone's own references/drafts (38 files the repo itself tracks, found by the first count).
T=/tmp/vh/tip; LP=/tmp/vh/linepaint5; L=/tmp/vh/ladder; P=$T/pipeline/heads/vince/presets.json; CL=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; AP=/dev/shm/vh_appr5; HEADF=$LP/pair/vince-head.rough.glb; export PYTHONDONTWRITEBYTECODE=1
CAMS='close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70'
py () { ( ulimit -v 3000000; python3 -B "$@" ); }
free_line () { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"; }
busy () { if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi; }
floor () { rf=$(df -BM / | awk 'NR==2{print $4}' | tr -d M); [ "$rf" -ge 1600 ] || { echo "STOP: root free $rf MB is under 1,600"; exit 8; }; }
count () { find /tmp /dev/shm /home/user/workspace \( -path /tmp/vh/game -o -path $CL/references/approved -o -path $CL/references/drafts \) -prune -o \( -path '*references/approved/*' -o -name 'VR Poker - R*' \) \( -type f -o -type l \) -print 2>/dev/null | wc -l; }
after () { rm -rf "$W" /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
  echo "game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD); status [$(git -C /tmp/vh/game status --short | tr '\n' ';')] | clone status [$(git -C $CL status --short | tr '\n' ';')] | the export's head files: film $(git hash-object --no-filters $T/public/assets/men/vince-head.film.glb) rough $(git hash-object --no-filters $T/public/assets/men/vince-head.rough.glb)"; }
case "$1" in
begin) busy; floor; free_line BEGIN
  echo "the export's presets.json: blob $(git hash-object --no-filters $P); kept beside: $(git hash-object --no-filters $L/presets.orig.json)"
  [ -e $T/references/approved ] && { echo "STOP: $T/references/approved is there already"; exit 6; }
  py - <<'PY'
import json, os, shutil
G, C, A = '/tmp/vh/game', '/tmp/vh/tip', '/dev/shm/vh_appr5'; os.makedirs(A + '/references/approved', exist_ok=True); n = 0
for k, v in json.load(open(C + '/config/showcase.json'))['keys'].items():
    assert v['file'].startswith('references/approved/'); shutil.copyfile(G + '/' + v['file'], A + '/' + v['file']); n += 1
os.symlink(A + '/references/approved', C + '/references/approved')
print('copies of approved pictures under /dev/shm/vh_appr5 (deleted at end):', len(os.listdir(A + '/references/approved')), 'for', n, 'keys; the export sees them by the link', C + '/references/approved', '->', os.readlink(C + '/references/approved'))
PY
  free_line "BEGIN done" ;;
j) N="$2"; PR="$3"; BI="$4"; OUT=$LP/J_${N}_rough; AG=/tmp/vh/joinrest/L_${N}_rough; busy; floor
  [ -n "$N" ] && [ -f "$HEADF" ] && [ -d "$T/src" ] && [ -d "$AG" ] && [ -L $T/references/approved ] || { echo "usage, or the export, the link, the made head or the held step is not there"; exit 2; }
  [ "$(git hash-object --no-filters $P)" = "$(git hash-object --no-filters $L/presets.orig.json)" ] || { echo "STOP: the export's presets.json is not as kept"; exit 7; }
  rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"
  free_line "DRAW J-$N rough BEFORE"
  if [ -n "$PR" ]; then py - "$P" "$PR" "$BI" <<'PY'
import json, sys
p, pr, bi = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); d = json.load(open(p)); r = d['faces']['rest']
r['mouthPressLeft'] = pr; r['mouthPressRight'] = pr; r['vince_toothpickBite'] = bi; json.dump(d, open(p, 'w'), indent=2); print('   the export\'s copy now says faces.rest =', json.dumps(r))
PY
  fi
  echo "draw J-$N: tier rough | head given $(git hash-object --no-filters "$HEADF") $(stat -c %s "$HEADF") B ($HEADF) | the export's lights.ts $(git hash-object --no-filters $T/src/world/lights.ts), rest.ts $(git hash-object --no-filters $T/src/faces/rest.ts), face.ts $(git hash-object --no-filters $T/src/faces/face.ts) | drawer $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
  t0=$(date +%s); cd $T
  TMPDIR=$W node pipeline/mouth/proofb29f.mjs --man Vince --tiers rough --cams "$CAMS" --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1; ec=$?
  echo "draw exit $ec in $(( $(date +%s) - t0 )) s; the log's last 8 lines that are not WARN (the whole log: $OUT/draw.log):"; grep -v WARN $W/draw.log | grep . | tail -8; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
  cp $L/presets.orig.json $P; echo "   presets.json as kept: blob $(git hash-object --no-filters $P) (kept $(git hash-object --no-filters $L/presets.orig.json))"
  for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | awk '{print $1}')"; done
  [ -f "$OUT/weights.jsonl" ] && py - "$OUT/weights.jsonl" "$AG/weights.jsonl" <<'PY'
import json, sys
a = [json.loads(l) for l in open(sys.argv[1])]; b = [json.loads(l) for l in open(sys.argv[2])]
for r in a: print("   laid on the head at %s: tick %s, %s, line %s | shapes not 0: %s | the stick's place mm %s" % (r["cell"].split("/")[-1], r["tick"], r["action"], r["lineId"], json.dumps(r["shapes"]), r.get("toothpickMm")))
print("   the weights laid are the held step's own: %s" % ("YES" if [r["shapes"] for r in a] == [r["shapes"] for r in b] else "NO"))
PY
  after; free_line "DRAW J-$N rough AFTER"; exit $ec ;;
b|s) busy; floor; if [ "$1" = b ]; then OUT=$LP/B_rough; faces=rest,laugh,speak; else OUT=$LP/S_rough; faces=smile; fi
  [ -f "$HEADF" ] || { echo "the made head is not there"; exit 2; }
  rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p /tmp/vh/w "$OUT"
  free_line "DRAW $1 rough BEFORE"; echo "draw $1: tier rough; faces $faces; C6.07 at tick 14 | head given $(git hash-object --no-filters "$HEADF") ($HEADF) | game tree HEAD $(git -C /tmp/vh/game rev-parse HEAD)"
  t0=$(date +%s); cd /tmp/vh/game
  py - <<'PY' || exit 2
s = open('/tmp/vh/foldswap/proofb29f.mjs').read(); old, new = 'for (const i of [1689, 1767, 1776, 1870])', 'for (const i of [1698, 1776, 1689, 1767])'
assert s.count(old) == 1, old
open('pipeline/mouth/proofb29n.mjs', 'w').write(s.replace(old, new))
PY
  node pipeline/mouth/proofb29n.mjs --man Vince --tiers rough --cams "$CAMS" --views close,seat --faces $faces --line C6.21 --speak C6.07 --speakTick 14 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > /tmp/vh/w/draw.log 2>&1; ec=$?
  rm -f pipeline/mouth/proofb29n.mjs
  echo "draw exit $ec in $(( $(date +%s) - t0 )) s; the log's last 10 lines that are not WARN (the whole log: $OUT/draw.log):"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -10; cp /tmp/vh/w/draw.log "$OUT/draw.log" 2>/dev/null
  for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | awk '{print $1}')"; done
  after; free_line "DRAW $1 rough AFTER"; exit $ec ;;
r) N="$2"; busy
  case "$N" in B) A=$LP/B_rough; H=/tmp/vh/normals/draw1_rough_placed; FS=/tmp/vh/lower4/drawB/vince_film_seat_rest.png ;; S) A=$LP/S_rough; H=/tmp/vh/linepaint4/S_rough_placed; FS= ;;
    *) A=$LP/J_${N}_rough; H=/tmp/vh/joinrest/L_${N}_rough; FS=/tmp/vh/joinrest/L_${N}_film/vince_film_seat_rest.png ;; esac
  [ -d "$A" ] && [ -d "$H" ] || { echo "the stills of $N or the held stills are not there"; exit 2; }
  echo "===== READ $N $(TZ=America/Boise date '+%-I:%M:%S %p'): the make's stills $A | the placed pair's held stills $H"
  if [ -n "$FS" ]; then RS=$A/vince_rough_seat_rest.png
    echo "== lips_line_rest.py (film's still the placed pair's held still, carried: $FS)"; py /tmp/vh/lipline/lips_line_rest.py $FS $RS $LP/lips_line_rest.$N.json "K4_$N" 0; echo "exit $?"
    echo "== upper_lip_red_row.py"; py /tmp/vh/ulrow/upper_lip_red_row.py $FS $RS $LP/upper_lip_red_row.$N.json "K4_$N" 0; echo "exit $?"
    echo "== the same two readers on the PLACED pair's held rough still ($H/vince_rough_seat_rest.png), for the row beside"
    py /tmp/vh/lipline/lips_line_rest.py $FS $H/vince_rough_seat_rest.png $LP/placed.lips_line_rest.$N.json "placed_$N" 0 | grep " rough "; py /tmp/vh/ulrow/upper_lip_red_row.py $FS $H/vince_rough_seat_rest.png $LP/placed.upper_lip_red_row.$N.json "placed_$N" 0 | grep " rough "
  fi
  echo "== lp_px.py (run from the clone, where lip_crest_lit.json lies)"; cd $CL; py /tmp/vh/linepaint/lp_px.py rough $A $H; echo "exit $?" ;;
end) busy; rm -f $T/references/approved; rm -rf $AP
  echo "the export's presets.json blob $(git hash-object --no-filters $P), kept $(git hash-object --no-filters $L/presets.orig.json) | copies of approved pictures (and links to them) left outside the game's tree and the clone's own folder, under /tmp, /dev/shm and /home/user/workspace: $(count)"
  echo "    clone: HEAD $(git -C $CL rev-parse HEAD), status [$(git -C $CL status --short | tr '\n' ';')] | game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD), status [$(git -C /tmp/vh/game status --short | tr '\n' ';')]"
  free_line END ;;
count) echo "copies outside the game's tree and the clone's own folder: $(count)" ;;
*) echo "usage"; exit 2 ;;
esac
