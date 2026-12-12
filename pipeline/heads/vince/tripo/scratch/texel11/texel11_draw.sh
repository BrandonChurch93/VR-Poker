#!/bin/bash
# texel11_draw.sh -- ONE draw of the trial "texel 11" (texel11_bars.txt): Vince at rest, film, by the export /tmp/vh/tip and proofb29f.mjs,
# join_rest_draw.sh's own command word for word (the draw that gave the placed pair's kept stills, D4), the page given the trial's head
# /dev/shm/texel11/pair/vince-head.film.glb in place of his head. No file of the export or of the clone is changed. No python is run.
# Stills to /dev/shm/texel11/T_film; the browser's scratch in /dev/shm. Refuses beside another run and under 1,640 MB on root; empties its
# scratch first; prints memory and disk before and after. Where a log's last lines are chosen it is said.
T=/tmp/vh/tip; OUT=/dev/shm/texel11/T_film; W=/dev/shm/vh_w; HEADF=/dev/shm/texel11/pair/vince-head.film.glb; CL=/home/user/workspace/VR-Poker; KEPT=/tmp/vh/joinrest/L_C_film
[ -f "$HEADF" ] && [ -d "$T/src" ] && [ -d "$KEPT" ] || { echo "the made head, the export or the kept stills are not there"; exit 2; }
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
if pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: a python3 stands"; exit 9; fi
rf=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); [ "$rf" -ge 1640 ] || { echo "REFUSED: root $rf MB, no run under 1,640 MB"; exit 96; }
P=$T/pipeline/heads/vince/presets.json
[ "$(git hash-object --no-filters $P)" = "$(git hash-object --no-filters /tmp/vh/ladder/presets.orig.json)" ] || { echo "STOP: the export's presets.json is not as kept"; exit 7; }
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" "$OUT" 2>/dev/null; mkdir -p "$W" "$OUT"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
E="the export's lights.ts $(git hash-object --no-filters $T/src/world/lights.ts), rest.ts $(git hash-object --no-filters $T/src/faces/rest.ts), face.ts $(git hash-object --no-filters $T/src/faces/face.ts) | drawer $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
echo "draw T_film: tier film | head given $(git hash-object --no-filters "$HEADF") $(stat -c %s "$HEADF") B ($HEADF) | $E | presets.json $(git hash-object --no-filters $P)"
if grep -qF "$E" /tmp/vh/joinrest/D4.out; then echo "   the export's light, rest, face and drawer are those of the draw of the placed pair's kept stills (D4.out): YES"; else echo "   the export's light, rest, face and drawer are those of the draw of the placed pair's kept stills (D4.out): NO"; fi
t0=$(date +%s); cd $T
TMPDIR=$W node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s; the log's last 8 lines that are not WARN, each cut at 220 letters (the whole log: $OUT/draw.log):"; grep -v WARN $W/draw.log | grep . | tail -8 | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
if [ -f "$OUT/weights.jsonl" ]; then
  grep -o '"tick":[0-9]*\|"action":"[^"]*"\|"shapes":{[^}]*}\|"toothpickMm":\[[^]]*\]' "$OUT/weights.jsonl" > $W/w.new; grep -o '"tick":[0-9]*\|"action":"[^"]*"\|"shapes":{[^}]*}\|"toothpickMm":\[[^]]*\]' "$KEPT/weights.jsonl" > $W/w.kept
  echo "   laid on the head (tick, action, shapes not 0, the stick's place), the first still's:"; head -4 $W/w.new | tr '\n' ' '; echo
  if cmp -s $W/w.new $W/w.kept; then echo "   the tick, the action, the weights laid and the stick's place are the kept stills' own, both stills: YES"; else echo "   the tick, the action, the weights laid and the stick's place are the kept stills' own, both stills: NO"; fi
fi
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null
echo "game tree: HEAD $(git -C /tmp/vh/game rev-parse HEAD) | clone HEAD $(git -C $CL rev-parse HEAD), status [$(git -C $CL status --short | tr '\n' ';')] | the placed film in the clone $(git hash-object --no-filters $CL/public/assets/men/vince-head.film.glb)"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
exit $ec
