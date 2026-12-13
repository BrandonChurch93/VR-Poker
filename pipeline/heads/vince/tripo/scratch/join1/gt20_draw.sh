#!/bin/bash
# gt20_draw.sh -- the wrapper of the stills of the ONE start of the lead's B7480 (3)(4) with B7482 (1)(2)(3); gt20_words.txt II (48b8a01f), pushed before
# this file existed. It is gt13_draw.sh's lines as a NEW file (B7434) with these changes: THREE runs, each --faces laugh,speak --line C6.21 --ticks 60
# --speak C6.07 --speakTick 14, four stills a run: run 1 --tiers rough --head the clone's PLACED rough; run 2 --tiers rough --head THE COPY
# /dev/shm/join1/gt19/vince-head.rough.glb (in no commit); run 3 --tiers film --head the clone's PLACED film. No file is laid into /tmp/vh/tip.
# THE SIX-RUN FORM: only if run 1 ends by itself (not by the stop at 225 s, not by the gate) and does not give four stills with the laugh's two lines of
# weights.jsonl naming C6.21 and action laugh and the speak's two naming C6.07: then each side is two runs (laugh; speak), the bound is 1,350 s. No third form.
# BOUND: each run is stopped from outside at 225 s or at what is left of 675 s (1,350 s in the six-run form) since the start, whichever is less; a run that
# does not exit 0 ends the start (but run 1 as said above). WHICH HEAD FILE WAS SERVED: the --head file's sha256 before and after each run, its first 8 beside
# each still, and weights.jsonl whole (the page's own foldRead); at the end jq sums how far the points 1689, 1767, 1776, 1870 stand apart, run 2 against run 1.
# As before: one run after another, never two together; the browser's scratch is in /dev/shm; no python is run; refuses beside another run; refuses with root or
# memory's available column under 1,640 MB, before the first run and before the next; needs the copies' link (gt15_appr.sh begin before, end after); a run is ended
# under 1,600 MB of either. Every line of each run's log that is not WARN is printed, each cut at 220 letters (said here: a longer line of a log is cut in this print;
# each whole log is kept as draw.log in its out folder). The film file, 9,989,532 B (spare 10,468 B), is read and served, not changed. Nothing is placed.
T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1; OUT=$O/gt20_stills; COPY=$O/gt19/vince-head.rough.glb; F=$T/src/world/lights.ts; LK=$T/config/look.json; D=$O/men_draw.mjs; D29=$T/pipeline/mouth/proofb29f.mjs
PR=$C/public/assets/men/vince-head.rough.glb; PF=$C/public/assets/men/vince-head.film.glb
WANT_PR=cf2fda54cd2315dcdf4deddf7d59017eb14bdbad905f7d15a3cdea0c8113137f; WANT_COPY=446df41e6e1dde02296a32348d10154c769b413c32f1960c35b68b3f47d0591d; WANT_PF=29570caa9cfa75581cdbba07cdcfb3a1ad4cd880cbe7569c2d1e96b001deb843
BOTH="--faces laugh,speak --line C6.21 --ticks 60 --speak C6.07 --speakTick 14"; LA="--faces laugh --line C6.21 --ticks 60"; SP="--faces speak --speak C6.07 --speakTick 14"
SIDES=(rough_placed rough_copy film_placed); HEADS=("$PR" "$COPY" "$PF"); TIERS=(rough rough film); FACEW=("$BOTH" "$BOTH" "$BOTH"); WANTS=($WANT_PR $WANT_COPY $WANT_PF); FORM=three; TB=675; PER=4
CAMS='close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70'
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
tipsums () { for f in $T/public/assets/men/{vince,sal,donnie}-head.{rough,film}.glb "$F" "$LK"; do echo "$(sha256sum "$f" | cut -d' ' -f1) ${f#$T/}"; done; }
for f in "$COPY" "$PR" "$PF" "$D" "$D29" "$F" "$LK" $T/public/assets/men/{vince,sal,donnie}-head.{rough,film}.glb; do [ -f "$f" ] || { echo "STOP: $f is not there"; exit 2; }; done
command -v jq >/dev/null || { echo "STOP: jq is not on this machine"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
FREE=$(df -m / | awk 'NR==2{print $4}'); SHM0=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem
echo "gt20_draw.sh: Vince alone, the views close and seat, preset hand.before-draw, 1280 by 720, --head on every run: the placed rough, the copy, the placed film; the laugh (C6.21, tick 60) and the spoken line (C6.07, tick 14) | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB, mem avail $MEM MB (no run with either under 1,640; a run is ended under 1,600); shm free $SHM0 MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
[ "$MEM" -ge 1640 ] || { echo "THE MEMORY STOPS THE DRAW"; exit 96; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (gt15_appr.sh begin)"; exit 6; }
for i in 0 1 2; do s=$(sha256sum "${HEADS[$i]}" | cut -d' ' -f1); [ "$s" = "${WANTS[$i]}" ] || { echo "STOP: ${HEADS[$i]} reads sha256 $s, not ${WANTS[$i]}"; exit 5; }; done
D0=$(git hash-object --no-filters $D); B0=$(git hash-object --no-filters $D29); CH0=$(git -C $C rev-parse HEAD); ST0=$(git -C $C status --short | wc -l); TS0=$(tipsums)
echo "the clone: HEAD $CH0, status lines $ST0 | the export's drawer $D29 blob $B0 | this start's drawer $D blob $D0 | this wrapper blob $(git hash-object --no-filters "$0")"
echo "the export /tmp/vh/tip BEFORE (sha256, file), 8 lines:"; echo "$TS0" | sed 's/^/   /'
[ "$ST0" = 0 ] || { echo "STOP: the clone's status is not 0 lines"; exit 7; }
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"; t00=$(date +%s)
echo "   the scratch is emptied; root free $(df -m / | awk 'NR==2{print $4}') MB; the start: $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; lowd=999999; ec=0; runs=0; i=0; SERVED_OK=1
while [ $i -lt ${#SIDES[@]} ]; do side=${SIDES[$i]}; o=$OUT/$side; mkdir -p "$o"; tier=${TIERS[$i]}; hd=${HEADS[$i]}
  r=$(df -m / | awk 'NR==2{print $4}'); mem
  if [ "$r" -lt 1640 ] || [ "$MEM" -lt 1640 ]; then echo "RUN $((runs + 1)) $side: NOT STARTED: root free $r MB, mem avail $MEM MB: one is under 1,640"; ec=96; break; fi
  left=$((TB - ($(date +%s) - t00))); tb=225; [ "$left" -lt "$tb" ] && tb=$left
  if [ "$tb" -lt 1 ]; then echo "RUN $((runs + 1)) $side: NOT STARTED: nothing is left of the start's $TB s"; ec=95; break; fi
  H0=$(sha256sum "$hd" | cut -d' ' -f1); t0=$(date +%s); lowr=999999; ended=""
  ( cd $T && TMPDIR=$W exec timeout $tb node $D --man Vince --tiers $tier --cams "$CAMS" --views close,seat ${FACEW[$i]} --head "$hd" --preset hand.before-draw --w 1280 --h 720 --out "$o" > $W/draw.log 2>&1 ) &
  pid=$!
  while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$lowr" ] && lowr=$MEM; rd=$(df -m / | awk 'NR==2{print $4}'); [ "$rd" -lt "$lowd" ] && lowd=$rd
    if [ "$MEM" -lt 1600 ] || [ "$rd" -lt 1600 ]; then ended="mem avail $MEM MB, root free $rd MB"; pkill -KILL -f "node $D"; kill -KILL $pid 2>/dev/null; pkill -KILL -f chrome; break; fi
    read -t 1 -u 9 m; done
  wait $pid; ec=$?; [ "$lowr" -lt "$low" ] && low=$lowr; runs=$((runs + 1)); H1=$(sha256sum "$hd" | cut -d' ' -f1); np=$(ls "$o"/*.png 2>/dev/null | wc -l)
  [ -n "$ended" ] && { echo "RUN $runs $side: ENDED BY THE GATE at $ended (under 1,600): the start ends here"; ec=97; }
  echo "RUN $runs $side (--man Vince --tiers $tier ${FACEW[$i]} --head $hd): exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at its $tb s) | root free before it $r MB | memory's low while it ran: $lowr MB | stills: $np | the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all follow, each cut at 220 letters) | the log's lines that name references/approved: $(grep -c 'references/approved' $W/draw.log)"
  echo "   THE HEAD FILE GIVEN TO --head: $hd | sha256 before the run $H0 | after $H1 | $([ "$H0" = "$H1" ] && echo "the same" || echo "NOT the same") | the one meant (${WANTS[$i]:0:8}): $([ "$H0" = "${WANTS[$i]}" ] && [ "$H1" = "${WANTS[$i]}" ] && echo YES || echo NO)"
  { [ "$H0" = "${WANTS[$i]}" ] && [ "$H1" = "${WANTS[$i]}" ]; } || SERVED_OK=0
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$o/draw.log" 2>/dev/null
  for f in "$o"/*.png; do [ -f "$f" ] || continue
    echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | written $(TZ=America/Boise date -r "$f" '+%-I:%M:%S %p') | the head file given to --head for it: ${H0:0:8} before, ${H1:0:8} after"; done
  if [ $ec = 124 ]; then pkill -KILL -f chrome; echo "   the drawer was stopped at its $tb s; what was left of the browser was ended"; fi
  [ -f "$o/ticks.jsonl" ] && { echo "   ticks.jsonl, every line whole:"; sed "s/^/      /" "$o/ticks.jsonl"; }
  [ -f "$o/weights.jsonl" ] && { echo "   weights.jsonl, every line whole:"; sed "s/^/      /" "$o/weights.jsonl"; }
  if [ $runs = 1 ] && [ $FORM = three ]; then
    nl=0; ns=0; [ -f "$o/weights.jsonl" ] && { nl=$(jq -c 'select((.cell | test("_laugh")) and .lineId == "C6.21" and .action == "laugh")' "$o/weights.jsonl" | wc -l); ns=$(jq -c 'select((.cell | test("_speak")) and .lineId == "C6.07")' "$o/weights.jsonl" | wc -l); }
    echo "   DO THE LAUGH AND THE SPEAK FLAGS STAND IN ONE RUN: stills $np (four meant) | laugh lines naming C6.21 with action laugh: $nl (two meant) | speak lines naming C6.07: $ns (two meant)"
    if [ "$np" = 4 ] && [ "$nl" = 2 ] && [ "$ns" = 2 ]; then echo "   THEY STAND: the three-run form goes on"
    elif [ $ec = 124 ] || [ $ec = 97 ]; then echo "   the run was cut from outside: nothing is shown on the flags; the start ends here"; break
    else echo "   THEY DO NOT STAND IN ONE RUN: the start goes on as the SIX runs, bound 1,350 s; this run's folder is kept as it fell"
      FORM=six; TB=1350; PER=2; SIDES=(rough_placed_laugh rough_placed_speak rough_copy_laugh rough_copy_speak film_placed_laugh film_placed_speak); HEADS=("$PR" "$PR" "$COPY" "$COPY" "$PF" "$PF"); TIERS=(rough rough rough rough film film)
      FACEW=("$LA" "$SP" "$LA" "$SP" "$LA" "$SP"); WANTS=($WANT_PR $WANT_PR $WANT_COPY $WANT_COPY $WANT_PF $WANT_PF); i=0; ec=0; continue
    fi
  fi
  [ $ec = 0 ] || { echo "   the run did not exit 0: the start ends here, no next run"; break; }
  i=$((i + 1))
done
if [ $FORM = three ]; then n=$(ls "$OUT"/{rough_placed,rough_copy,film_placed}/*.png 2>/dev/null | wc -l); nr=$runs; wantr=3; A1="$OUT/rough_placed/weights.jsonl"; A2="$OUT/rough_copy/weights.jsonl"; A3="$OUT/film_placed/weights.jsonl"
else n=$(ls "$OUT"/*_laugh/*.png "$OUT"/*_speak/*.png 2>/dev/null | wc -l); nr=$((runs - 1)); wantr=6; A1=$W/a1.jsonl; A2=$W/a2.jsonl; A3=$W/a3.jsonl
  cat "$OUT"/rough_placed_laugh/weights.jsonl "$OUT"/rough_placed_speak/weights.jsonl > $A1 2>/dev/null; cat "$OUT"/rough_copy_laugh/weights.jsonl "$OUT"/rough_copy_speak/weights.jsonl > $A2 2>/dev/null; cat "$OUT"/film_placed_laugh/weights.jsonl "$OUT"/film_placed_speak/weights.jsonl > $A3 2>/dev/null; fi
el=$(( $(date +%s) - t00 ))
echo "THE START (the $FORM-run form): $runs run(s) in $el s (never over $TB s) | stills of the form in all: $n | every still's bytes together: $(cat "$OUT"/*/*.png 2>/dev/null | wc -c) | memory's low: $low MB | root's low: $lowd MB"
echo "D1 ($wantr runs of the form exit 0, $PER stills each, twelve in all; three-run form in 150 to 540 s, six-run form in 300 to 1,080 s): $([ $nr = $wantr ] && [ $ec = 0 ] && [ "$n" = 12 ] && { { [ $FORM = three ] && [ $el -ge 150 ] && [ $el -le 540 ]; } || { [ $FORM = six ] && [ $el -ge 300 ] && [ $el -le 1080 ]; }; } && echo HELD || echo "FELL")"
if [ -s "$A1" ] && [ -s "$A2" ]; then
  echo "RUN 2 (THE COPY) AGAINST RUN 1 (THE PLACED ROUGH), still by still, from the page's own foldRead (px of a 1280 by 720 still), summed by jq:"
  jq -rn --slurpfile a "$A1" --slurpfile b "$A2" '
    def d($u; $v): ($v[0] - $u[0]) as $dx | ($v[1] - $u[1]) as $dy | {dx: $dx, dy: $dy, r: (($dx * $dx + $dy * $dy) | sqrt)};
    def r2: (. * 100 | round) / 100;
    def rng($k): if ($k | test("close_laugh")) then [2.0, 3.4] elif ($k | test("close_speak")) then [2.2, 3.6] elif ($k | test("seat_laugh")) then [0.34, 0.57] elif ($k | test("seat_speak")) then [0.36, 0.61] else [1, 0] end;
    ($a | map({key: (.cell | split("/") | last), value: .}) | from_entries) as $A
    | [ $b[] as $y | ($y.cell | split("/") | last) as $k | $A[$k] as $x | select($x != null)
        | ($x.shapes.jawOpen // 0) as $j1 | ($y.shapes.jawOpen // 0) as $j2
        | (["1689", "1767", "1776", "1870"] | map(. as $p | {p: $p, u: $x.foldRead.fourPx[$p], v: $y.foldRead.fourPx[$p]} | . + d(.u; .v))) as $q
        | ($q | map(select(.p == "1776"))[0]) as $m | ($q | map(select(.p != "1776") | .r) | max) as $o | rng($k) as $g
        | (($m.r >= $g[0]) and ($m.r <= $g[1]) and ($m.dy < 0) and ($o <= 0.02) and ($j1 == $j2) and ($j1 >= 0.30) and ($j1 <= 0.42)) as $ok
        | {k: $k, ok: $ok, zero: ($m.r == 0), line: ("   \($k) | jawOpen run 1 \($j1), run 2 \($j2) | meshPoints \($x.foldRead.meshPoints) and \($y.foldRead.meshPoints) | "
            + ($q | map("\(.p): run 1 \(.u | tojson), run 2 \(.v | tojson), apart \(.r | r2) px (dx \(.dx | r2), dy \(.dy | r2))") | join(" | "))
            + " | 1776 forecast \($g[0]) to \($g[1]) px apart and higher, the other three 0.00 to 0.02, jawOpen 0.30 to 0.42 and alike : \(if $ok then "HELD" else "FELL" end)")} ] as $R
    | ($R[] | .line),
      "D3 (1776 apart as forecast in each of the four stills, the other three points not, jawOpen as forecast): stills compared \($R | length) (four meant); as forecast \($R | map(select(.ok)) | length) : \(if ($R | length) == 4 and ($R | all(.ok)) then "HELD" else "FELL" end)",
      "   stills where 1776 reads 0.00 px apart: \($R | map(select(.zero)) | length)\(if ($R | map(select(.zero)) | length) > 0 then " : RUN 2 S STILLS ARE NOT TAKEN AS STILLS OF THE COPY" else "" end)"'
  m1=$(jq -r '.foldRead.meshPoints' "$A1" | sort -u | tr '\n' ' '); m2=$(jq -r '.foldRead.meshPoints' "$A2" | sort -u | tr '\n' ' '); m3=$([ -s "$A3" ] && jq -r '.foldRead.meshPoints' "$A3" | sort -u | tr '\n' ' ')
  echo "D2 (each --head file's sha256 the same before and after its run and the one meant; meshPoints alike in runs 1 and 2, greater in run 3): the sums $([ $SERVED_OK = 1 ] && echo "as meant in every run" || echo "NOT as meant in every run") | meshPoints run 1: $m1| run 2: $m2| run 3: $m3: $([ $SERVED_OK = 1 ] && [ -n "$m1" ] && [ "$m1" = "$m2" ] && [ -n "$m3" ] && [ "${m3% }" -gt "${m1% }" ] 2>/dev/null && echo HELD || echo "FELL")"
  [ -s "$A3" ] && { echo "RUN 3 (THE PLACED FILM): the page's foldRead, compared with nothing (the four numbers are the rough's):"; jq -r '"   \(.cell | split("/") | last) | jawOpen \(.shapes.jawOpen // 0) | \(.foldRead | tojson)"' "$A3"; }
else echo "D2, D3: NOT READ (run 1's or run 2's weights.jsonl is not there)"; fi
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; D1=$(git hash-object --no-filters $D); B1=$(git hash-object --no-filters $D29); mem; TS1=$(tipsums)
FREE1=$(df -m / | awk 'NR==2{print $4}'); SHM1=$(df -m /dev/shm | awk 'NR==2{print $4}'); CH1=$(git -C $C rev-parse HEAD); ST=$(git -C $C status --short | wc -l); BR=$(pgrep -f chrome | wc -l)
echo "D4 (memory's low 3,000 MB or more; root after not more than 20 MB under before; /dev/shm takes under 100 MB): low $low MB; root $FREE to $FREE1 MB; /dev/shm $SHM0 to $SHM1 MB : $([ "$low" -ge 3000 ] && [ $((FREE - FREE1)) -le 20 ] && [ $((SHM0 - SHM1)) -lt 100 ] && echo HELD || echo "FELL")"
echo "the export /tmp/vh/tip AFTER (sha256, file), 8 lines:"; echo "$TS1" | sed 's/^/   /'
echo "D5 (after): clone HEAD $CH1 ($([ "$CH1" = "$CH0" ] && echo "as before" || echo "NOT as before")), status lines $ST (before: $ST0) | the export's eight sums $([ "$TS1" = "$TS0" ] && echo "the same as before" || echo "NOT the same as before") | the export's drawer $B1 ($([ "$B1" = "$B0" ] && echo "the same blob" || echo "NOT the blob before")) | this start's drawer $D1 ($([ "$D1" = "$D0" ] && echo "the same blob" || echo "NOT the blob before")) | browsers left: $BR | what is left under $T/out/work/site: $(ls $T/out/work/site 2>/dev/null | wc -l) : $([ "$CH1" = "$CH0" ] && [ "$ST" = 0 ] && [ "$TS1" = "$TS0" ] && [ "$B1" = "$B0" ] && [ "$D1" = "$D0" ] && [ "$BR" = 0 ] && echo HELD || echo "FELL")"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: root free $FREE1 MB; shm free $SHM1 MB; mem avail $MEM MB"
exit $ec
