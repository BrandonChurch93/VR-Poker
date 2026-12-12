#!/bin/bash
# join1_shadow.sh begin | draw standing | draw made | end | drop -- THE ONE PAGE RUN of the lead's B6878 (2): two draws at the laugh with the
# seat's top light's shadow taken out, on a COPY of the export (join1_shadow_words.txt, pushed before this tool existed).
# begin: refuses beside another run and under 1,640 MB on root; reads the approved check (status and the 15 lines) and stops if it is not
#   as wanted; prints sha256 of config/look.json of the export and of the clone; copies /tmp/vh/tip to /dev/shm/tipcopy (cp -a); takes the
#   one key lightGroups.lamp.men.top.shadow out of the COPY's config/look.json (the lines printed whole) and has node say whether the copy
#   reads as the export with that key deleted and nothing else changed (if not: STOP); lays the copies of approved pictures the page needs
#   (from /tmp/vh/game, under /dev/shm/vh_appr_t11) and ONE link to them in the COPY.
# draw standing | draw made: ONE draw, join1_draw7.sh's command letter for letter but for the stop (367 s), the head and the out folder,
#   run from the COPY. standing = the clone's public/assets/men/vince-head.film.glb by --head, stills to /dev/shm/join1/S_off; made = the
#   seven left in /dev/shm/join1/pair, stills to /dev/shm/join1/M_off. A draw whose out folder is there already is refused (no draw is made
#   twice); "made" is refused unless "standing" ended with exit 0 and six stills. The browser's scratch is in /dev/shm (TMPDIR). While the
#   drawer lives this shell reads MemAvailable once a second (builtins only) and keeps the low. Every line of the drawer's log that is not
#   WARN is printed, each cut at 220 letters, and the print says so here: the whole log is kept in the out folder. Nothing is compared here.
# end: the link and the copies of approved pictures deleted; sha256 of config/look.json of the export and of the clone printed again.
# drop: the copy deleted, with the MB of /dev/shm before and after. No python is run by this tool. No file of the export or the clone is written.
T=/tmp/vh/tip; K=/dev/shm/tipcopy; C=/home/user/workspace/VR-Poker; G=/tmp/vh/game; A=/dev/shm/vh_appr_t11; W=/dev/shm/vh_w; O=/dev/shm/join1; STOP=367
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
free () { FREE=$(df -m / | awk 'NR==2{print $4}'); SHM=$(df -m /dev/shm | awk 'NR==2{print $4}'); mem; }
clock () { TZ=America/Boise date '+%-I:%M:%S %p'; }
busy () { if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
  if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi; }
looks () { echo "   config/look.json $1: the export's sha256 $(sha256sum $T/config/look.json | cut -d' ' -f1) | the clone's sha256 $(sha256sum $C/config/look.json | cut -d' ' -f1) | the copy's $([ -f $K/config/look.json ] && sha256sum $K/config/look.json | cut -d' ' -f1 || echo "(no copy)")"; }
case "$1" in
begin) busy; free; echo "join1_shadow.sh begin | $(clock) MT | root free $FREE MB (no start under 1,640); shm free $SHM MB; mem avail $MEM MB"
  [ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE START"; exit 96; }
  [ -e $K ] || [ -e $A ] || [ -e $O/S_off ] || [ -e $O/M_off ] && { echo "STOP: $K, $A, $O/S_off or $O/M_off is there already"; exit 6; }
  s=$(git -C $C status --short references/approved); n=$( (cd $C/references/approved && sha256sum -c MANIFEST.sha256 2>&1) | grep -c ': OK$')
  echo "   the approved check: status [$s] | lines OK: $n (15 wanted)"; [ -z "$s" ] && [ "$n" = 15 ] || { echo "STOP: the approved check is not as wanted"; exit 4; }
  looks "before the copy"
  cp -a $T $K; ec=$?; f0=$FREE; s0=$SHM; free
  echo "   the copy: cp -a $T $K exit $ec | the export $(du -sm $T | cut -f1) MB by du, the copy $(du -sm $K | cut -f1) MB | root free $f0 -> $FREE MB, shm free $s0 -> $SHM MB | the copy's node_modules is a link: $([ -L $K/node_modules ] && echo "YES, to $(readlink $K/node_modules)" || echo NO); it leads to a folder: $([ -d $K/node_modules/. ] && echo YES || echo NO)"
  [ $ec = 0 ] && [ -L $K/node_modules ] && [ -d $K/node_modules/. ] || { echo "STOP: the copy is not as wanted"; exit 5; }
  L=$K/config/look.json
  s=$(awk '/^ *"men": \{/{m=1} m && /^ *"top": \{/{t=1} t && /^ *"shadow": \{/{print NR; exit}' $L); e=""
  [ -n "$s" ] && e=$(awk -v s="$s" 'NR > s && /^ *\},?[[:space:]]*$/{print NR; exit}' $L)
  [ -n "$s" ] && [ -n "$e" ] || { echo "STOP: the key's lines are not found in the copy's look.json (first [$s], last [$e]). Nothing is changed."; exit 7; }
  echo "   the lines taken out of the COPY's config/look.json ($s to $e of $(wc -l < $L)), whole, each with its number:"; sed -n "${s},${e}p" $L | awk -v s="$s" '{print "      " (s + NR - 1) ": " $0}'
  if sed -n "${e}p" $L | grep -q ',[[:space:]]*$'; then sed -i "${s},${e}d" $L; echo "   the key's last line ends with a comma: no other line is changed"
  else p=$((s - 1)); echo "   the key's last line ends with no comma: the comma at the end of line $p is taken out too; that line before: $(sed -n "${p}p" $L)"; sed -i "${p}s/,[[:space:]]*\$//; ${s},${e}d" $L; echo "      and after: $(sed -n "${p}p" $L)"; fi
  echo "   diff of the export's look.json and the copy's, whole ($(diff $T/config/look.json $L | wc -l) lines):"; diff $T/config/look.json $L | sed 's/^/      /'
  node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));let b;try{b=JSON.parse(fs.readFileSync(process.argv[2],"utf8"))}catch(x){console.log("   NODE: the copy does not parse: "+x.message);process.exit(5)}
const t=a.lightGroups&&a.lightGroups.lamp&&a.lightGroups.lamp.men&&a.lightGroups.lamp.men.top;if(!t||!("shadow" in t)){console.log("   NODE: the export holds no lightGroups.lamp.men.top.shadow");process.exit(3)}
const had=JSON.stringify(t.shadow);delete t.shadow;const same=JSON.stringify(a)===JSON.stringify(b);const bt=b.lightGroups&&b.lightGroups.lamp&&b.lightGroups.lamp.men&&b.lightGroups.lamp.men.top;
console.log("   NODE: the export holds lightGroups.lamp.men.top.shadow = "+had+" | the copy holds that key: "+((bt&&("shadow" in bt))?"YES":"NO")+" | the copy reads as the export with that key deleted and nothing else changed: "+(same?"YES":"NO"));process.exit(same?0:4)' $T/config/look.json $L; ec=$?
  [ $ec = 0 ] || { echo "STOP: node's check of the copy's look.json ended with $ec. Nothing is drawn."; exit 7; }
  looks "after the key is out"
  [ -e $K/references/approved ] && { echo "STOP: $K/references/approved is there already"; exit 6; }
  mkdir -p "$A/references/approved" $K/references; n=0; grep -o 'references/approved/[^"]*' $K/config/showcase.json | sort -u > $O/shadow_appr.list
  while IFS= read -r f; do cp "$G/$f" "$A/$f" && n=$((n + 1)); done < $O/shadow_appr.list
  ln -s "$A/references/approved" $K/references/approved; free
  echo "   copies of approved pictures under $A (deleted at end): $(ls "$A/references/approved" | wc -l) for $(wc -l < $O/shadow_appr.list) names of the copy's config ($n copied); the link $K/references/approved -> $(readlink $K/references/approved) | the export's own link there: $([ -e $T/references/approved ] && echo YES || echo NO)"
  echo "begin ended $(clock) MT: root free $FREE MB; shm free $SHM MB; mem avail $MEM MB" ;;
draw) case "$2" in
  standing) HEADF=$C/public/assets/men/vince-head.film.glb; OUT=$O/S_off ;;
  made) n=$(ls $O/pair/*.vince-head.film.seven.glb 2>/dev/null | wc -l); [ "$n" = 1 ] || { echo "STOP: files in $O/pair whose name ends .vince-head.film.seven.glb: $n (one is wanted)"; exit 5; }
    HEADF=$(ls $O/pair/*.vince-head.film.seven.glb); NAME=$(basename "$HEADF"); SUM=$(sha256sum "$HEADF" | cut -d' ' -f1); OUT=$O/M_off
    [ "$SUM" = "${NAME%%.*}" ] || { echo "STOP: the made file's sha256 $SUM is not its name"; exit 5; }
    [ "$(cat $O/S_off/exit.txt 2>/dev/null)" = 0 ] && [ "$(ls $O/S_off/*.png 2>/dev/null | wc -l)" = 6 ] || { echo "STOP: the standing draw did not end with exit 0 and six stills. The second draw is not started."; exit 8; } ;;
  *) echo "draw standing or draw made"; exit 2 ;; esac
  busy; free; echo "join1_shadow.sh draw $2 | BEFORE $(clock) MT | root free $FREE MB (no draw under 1,640); shm free $SHM MB; mem avail $MEM MB"
  [ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 96; }
  [ -d $K/src ] && [ -L $K/references/approved ] || { echo "STOP: the copy or its link to the copies of approved pictures is not there (begin first)"; exit 6; }
  [ -e "$OUT" ] && { echo "STOP: $OUT is there already. No draw is made twice."; exit 6; }
  echo "head given: $HEADF | $(stat -c %s "$HEADF") B | blob $(git hash-object --no-filters "$HEADF") | the standing head in the clone: blob $(git hash-object --no-filters $C/public/assets/men/vince-head.film.glb)"
  echo "   the copy: lights.ts $(git hash-object --no-filters $K/src/world/lights.ts) (the export's $(git hash-object --no-filters $T/src/world/lights.ts)), the drawer $(git hash-object --no-filters $K/pipeline/mouth/proofb29f.mjs) (the export's $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs))"
  looks "before the draw"
  a=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' $O/join1_draw7.sh | tail -1); b=$(grep -o 'node pipeline/mouth/proofb29f.mjs.*--out' "$0" | tail -1)
  [ -n "$a" ] && [ "$a" = "$b" ] && y=YES || y=NO
  echo "   the drawer's command of join1_draw7.sh (blob $(git hash-object --no-filters $O/join1_draw7.sh)), $(echo "$a" | wc -c) letters, and this draw's are the same letter for letter: $y"
  echo "   the command: $b"
  [ "$y" = YES ] || { echo "STOP: the command is not as the words say. Nothing is drawn."; exit 7; }
  rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$OUT"; touch $W/stamp; t0=$(date +%s)
  [ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
  ( cd $K && TMPDIR=$W exec timeout $STOP node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces laugh --line C6.21 --ticks 18,60,70 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ) &
  pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
  echo "draw exit $ec in $(( $(date +%s) - t0 )) s (124 would be the stop from outside at $STOP s); memory's low while it ran: $low MB; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 letters)"
  grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null; echo "$ec" > "$OUT/exit.txt"
  if [ $ec = 124 ]; then pkill -f chrome; echo "   the drawer was stopped at $STOP s; what was left of the browser was ended"; fi
  echo "   stills in $OUT: $(ls "$OUT"/*.png 2>/dev/null | wc -l)"
  for f in "$OUT"/*.png; do [ -f "$f" ] || continue; echo "   $(basename "$f") $(stat -c %s "$f") B sha256 $(sha256sum "$f" | cut -d' ' -f1)"; done
  echo "   files newer than this draw's start: under $G/node_modules/.vite $(find $G/node_modules/.vite -newer $W/stamp 2>/dev/null | wc -l) (that folder is there: $([ -d $G/node_modules/.vite ] && echo YES || echo NO)) | in the copy $(find $K -newer $W/stamp -not -type l 2>/dev/null | wc -l) | in the export $(find $T -newer $W/stamp -not -type l 2>/dev/null | wc -l)"
  rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; looks "after the draw"; free
  echo "   clone HEAD $(git -C $C rev-parse HEAD), status lines $(git -C $C status --short | wc -l) | browsers left: $(pgrep -f chrome | wc -l)"
  echo "AFTER $(clock) MT: root free $FREE MB; shm free $SHM MB; mem avail $MEM MB"; exit $ec ;;
end) rm -f $K/references/approved; rm -rf "$A"; looks "after the draws"; free
  echo "the link in the copy: $([ -e $K/references/approved ] && echo YES || echo NO) | files left under $A: $(find "$A" -type f 2>/dev/null | wc -l) | the export's own link: $([ -e $T/references/approved ] && echo YES || echo NO) | $(clock) MT: root free $FREE MB; shm free $SHM MB; mem avail $MEM MB" ;;
drop) [ "$K" = /dev/shm/tipcopy ] || exit 2; [ -e $K/references/approved ] || [ -e "$A" ] && { echo "STOP: the copies of approved pictures or their link are still there (end first)"; exit 6; }
  busy; free; f0=$FREE; s0=$SHM; m0=$MEM; d=$(du -sm $K 2>/dev/null | cut -f1); rm -rf $K; free
  echo "the copy $K ($d MB by du) deleted: shm free $s0 MB before, $SHM MB after | root free $f0 MB before, $FREE MB after | mem avail $m0 -> $MEM MB | the copy there: $([ -e $K ] && echo YES || echo NO) | the export there: $([ -d $T/src ] && echo YES || echo NO) | $(clock) MT" ;;
*) echo "begin | draw standing | draw made | end | drop"; exit 2 ;;
esac
