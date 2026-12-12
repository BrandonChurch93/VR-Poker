#!/bin/bash
# join1_draw2.sh film_standing -- join1_draw.sh (9793bd96, not reworded) with one kind added and memory read beside the film draw (the lead's B6686 (4)):
#   film_standing: the clone's standing film head by the film command, stills to /dev/shm/join1/S_film, compared with the 2:53 AM stills.
#   While the drawer lives this shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low.
# The lines below are join1_draw.sh's own. ONE draw of the trial "join 1" (join1_draw_words.txt, pushed before this tool existed; the lead's B6663 (5) (d)).
# By the lead's B6674: rough is drawn TWICE by this one command back to back: rough_standing (the clone's standing rough head, stills to
#   /dev/shm/join1/S_rough, compared by bytes with the older still of Dec 9) and then rough (the trial's file, stills to R_rough, compared with
#   S_rough and, by bytes, with the older still as well). The lines below on rough's standing still are from before B6674.
# film, like for like (B6674 (2)): printed by file: the drawer's command of fold2_sheet_draw2.sh and this file's own (the two lines of node,
#   from "node" to "--out", compared after "exec " and "timeout 900 " are taken out); the export's files written after 2:53:00 AM MT today
#   (the standing draw began 2:53:30 AM by its print), with and without node_modules; lights.ts and the drawer by blob; the weights after.
# rough: draw6.sh's own command (the game tree /tmp/vh/game, drawer proofb29.mjs, the laugh C6.21 from the seat, ONE still) with the trial's
#   rough file by --head; stills to /dev/shm/join1/R_rough; the standing still is /tmp/vh/sheetD/placed/laughseat/vince_rough_cam_laugh.png.
# film: fold2_sheet_draw2.sh's own command word for word (the export /tmp/vh/tip, drawer proofb29f.mjs, the laugh C6.21 at ticks 18, 60, 70,
#   close and seat, six stills) with the trial's film file by --head; stills to /dev/shm/join1/T_film; the standing stills are
#   /dev/shm/fold2_sheet/tip/. Needs the copies' link (texel11_appr.sh begin before, end after).
# In both: the drawer is stopped at 900 s (timeout 900); the browser's scratch is in /dev/shm (TMPDIR), which draw6.sh did not set.
# No file of any tree is written but the drawer's own out folder. No python is run. Refuses beside another run and under 1,640 MB on root;
# empties its scratch first; prints memory and disk before and after. Memory while the drawer runs is NOT read (no loop beside the draw).
# Every line of the drawer's log that is not WARN is printed, each cut at 220 letters (the whole log is kept in the out folder).
KIND="$1"; TIER=${KIND%_standing}; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/join1
case "$KIND" in
  film_standing) T=/tmp/vh/tip; OUT=$O/S_film; STAND=/dev/shm/fold2_sheet/tip ;;
  rough_standing) T=/tmp/vh/game; OUT=$O/S_rough; STAND=/tmp/vh/sheetD/placed/laughseat ;;
  rough) T=/tmp/vh/game; OUT=$O/R_rough; STAND=$O/S_rough ;;
  film) T=/tmp/vh/tip; OUT=$O/T_film; STAND=/dev/shm/fold2_sheet/tip ;;
  *) echo "usage: film_standing|rough_standing|rough|film"; exit 2 ;;
esac
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
if [ "$KIND" != "$TIER" ]; then HEADF=$C/public/assets/men/vince-head.$TIER.glb; else
n=$(ls $O/pair/*.vince-head.$TIER.glb 2>/dev/null | wc -l); [ "$n" = 1 ] || { echo "STOP: trial files of the tier $TIER in $O/pair: $n (one is wanted)"; exit 5; }
HEADF=$(ls $O/pair/*.vince-head.$TIER.glb); NAME=$(basename "$HEADF"); SUM=$(sha256sum "$HEADF" | cut -d' ' -f1)
[ "$SUM" = "${NAME%%.*}" ] || { echo "STOP: the trial file's sha256 $SUM is not its name"; exit 5; }; fi
[ -d "$T/src" ] && [ -d "$STAND" ] || { echo "STOP: the tree or the standing stills are not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
rf=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); [ "$rf" -ge 1640 ] || { echo "REFUSED: root $rf MB, no run under 1,640 MB"; exit 96; }
if [ "$TIER" = film ]; then [ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (texel11_appr.sh begin)"; exit 6; }; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"
echo "join1_draw2.sh $KIND | BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p') MT: mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
if [ "$TIER" = rough ]; then D=pipeline/mouth/proofb29.mjs; else D=pipeline/mouth/proofb29f.mjs; fi
L0=$(git hash-object --no-filters $T/src/world/lights.ts); D0=$(git hash-object --no-filters $T/$D)
echo "head given: $HEADF | $(stat -c %s "$HEADF") B | blob $(git hash-object --no-filters "$HEADF") | the standing head in the clone: blob $(git hash-object --no-filters $C/public/assets/men/vince-head.$TIER.glb) | the tree $T: lights.ts $L0, the drawer $D $D0"
if [ "$TIER" = film ]; then
  if grep -qF "lights.ts before: $L0 | the drawer: blob $D0" /dev/shm/fold2_sheet/draw.tip.print.txt; then echo "   the export's light and drawer are those of the standing stills' draw (draw.tip.print.txt): YES"; else echo "   the export's light and drawer are those of the standing stills' draw (draw.tip.print.txt): NO"; fi
else echo "   the game tree: HEAD $(git -C $T rev-parse HEAD); status [$(git -C $T status --short | tr '\n' ';')]"; fi
if [ "$TIER" = film ]; then
  a=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' /tmp/vh/u3/fold2_sheet_draw2.sh | grep -v '^#' | tail -1); b=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' "$0" | tail -1)
  echo "   the drawer's command of the standing draw (fold2_sheet_draw2.sh, blob $(git hash-object --no-filters /tmp/vh/u3/fold2_sheet_draw2.sh)), $(echo "$a" | wc -c) letters, and this draw's are the same letter for letter: $([ -n "$a" ] && [ "$a" = "$b" ] && echo YES || echo NO)"
  echo "   the command: $b"
  echo "   files of the export written after 2026-12-11 09:53:00 UTC (2:53:00 AM MT): outside node_modules $(find $T -path $T/node_modules -prune -o -type f -newermt '2026-12-11 09:53:00' -print | wc -l); inside node_modules $(find $T/node_modules -type f -newermt '2026-12-11 09:53:00' 2>/dev/null | wc -l) | the export carries no commit's name of its own (no .git): $([ -e $T/.git ] && echo NO || echo YES)"
fi
t0=$(date +%s); cd $T
if [ "$TIER" = rough ]; then
  TMPDIR=$W timeout 900 node pipeline/mouth/proofb29.mjs --man Vince --tiers rough --views cam --faces laugh --line C6.21 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.859,1.23,0,70 --out "$OUT" > $W/draw.log 2>&1; ec=$?
else
  TMPDIR=$W timeout 900 node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces laugh --line C6.21 --ticks 18,60,70 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 & pid=$!
  [ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
  echo "   memory's low while the drawer ran (MemAvailable read once a second by this shell): $low MB"
fi
echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop at 900 s); the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 letters)"
grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at 900 s; what was left of the browser was ended"; fi
for f in "$OUT"/*.png; do [ -f "$f" ] || continue; b=$(basename "$f"); s=$STAND/$b
  if [ -f "$s" ]; then echo "   $b $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | the standing still $s $(stat -c %s "$s") B sha256 $(sha256sum "$s" | cut -d' ' -f1) | the same bytes: $(cmp -s "$f" "$s" && echo YES || echo NO)"
  else echo "   $b $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1) | no standing still of this name in $STAND"; fi
done
if [ "$KIND" = rough ]; then for f in "$OUT"/*.png; do b=$(basename "$f"); s=/tmp/vh/sheetD/placed/laughseat/$b; [ -f "$s" ] && echo "   $b against the older still of Dec 9 ($s, sha256 $(sha256sum "$s" | cut -d' ' -f1)): the same bytes: $(cmp -s "$f" "$s" && echo YES || echo NO)"; done; fi
for n in weights.jsonl ticks.jsonl; do
  if [ -f "$OUT/$n" ] && [ -f "$STAND/$n" ]; then
    grep -o '"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}' "$OUT/$n" > $W/a.$n; grep -o '"tick":[0-9]*\|"askedTick":[0-9]*\|"readBackTick":[0-9]*\|"action":"[^"]*"\|"lineId":"[^"]*"\|"shapes":{[^}]*}' "$STAND/$n" > $W/b.$n
    echo "   $n: the ticks, the action, the line and the weights laid are the standing draw's own, every still ($(wc -l < $W/a.$n) words read): $(cmp -s $W/a.$n $W/b.$n && echo YES || echo NO)"
  else echo "   $n: in the out folder $([ -f "$OUT/$n" ] && echo YES || echo NO), in the standing folder $([ -f "$STAND/$n" ] && echo YES || echo NO): not compared"; fi
done
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "after: the tree's lights.ts $(git hash-object --no-filters $T/src/world/lights.ts) | clone HEAD $(git -C $C rev-parse HEAD), status lines $(git -C $C status --short | wc -l) | the standing head in the clone $(git hash-object --no-filters $C/public/assets/men/vince-head.$TIER.glb) | browsers left: $(pgrep -f chrome | wc -l)"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p') MT: mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
exit $ec
