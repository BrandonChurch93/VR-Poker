#!/bin/bash
# fold2_sheet_draw2.sh tip|trial (fold2_sheet_draw.sh with the guard changed and nothing else but this comment and the name in the first line it prints: the machine's own python3 "asi-cli-telemetry flush", which a git command starts, is not counted; the first tool refused itself twice on it, 2:51:59 and 2:52:36 AM, no draw made) -- ONE draw for the blind sheet of fold2_sheet_words.txt (pushed before this tool existed): the film
# handed to proofb29f.mjs by --head in the export /tmp/vh/tip (w5_draw.sh's own command line for its kind "lines", with --faces laugh,
# --line C6.21 and --ticks 18,60,70 in place of --faces rest): six stills 1280 x 720 (close and seat at three ticks) to /dev/shm/fold2_sheet/<who>.
# tip: the clone's public/assets/men/vince-head.film.glb; trial: /dev/shm/fold2/vince-head.film.glb. Each must be the blob git names
# (read by command, no hash is typed here). No file of any tree is written but the drawer's own out folder; TMPDIR and scratch in /dev/shm.
# Refuses beside another run; no draw with root under 1,640 MB; needs the copies' link (lp_draw5.sh begin). While the drawer lives this
# shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low. Root is read before and after, not during.
WHO="$1"; T=/tmp/vh/tip; C=/home/user/workspace/VR-Poker; W=/dev/shm/vh_w; O=/dev/shm/fold2_sheet; F=$T/src/world/lights.ts; export PYTHONDONTWRITEBYTECODE=1
case "$WHO" in
  tip) HEADF=$C/public/assets/men/vince-head.film.glb; WANT=$(git -C $C rev-parse 85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7:public/assets/men/vince-head.film.glb) ;;
  trial) HEADF=/dev/shm/fold2/vince-head.film.glb; WANT=$(git -C $C rev-parse refs/heads/scratch/vince_head_second-fold2:pipeline/heads/vince/tripo/scratch/fold2/vince-head.film.glb) ;;
  *) echo "usage: tip|trial"; exit 2 ;;
esac
if pgrep -f 'chrome|vitest|vite |tsc|gate5|tar -xz' >/dev/null || pgrep -ax python3 | grep -v 'asi-cli-telemetry' | grep -q .; then echo "REFUSED: another run stands"; exit 9; fi
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
FREE=$(df -m / | awk 'NR==2{print $4}'); mem
echo "fold2_sheet_draw2.sh $WHO | $(TZ=America/Boise date '+%-I:%M:%S %p') MT | root free $FREE MB (no draw under 1,640); shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB"
[ "$FREE" -ge 1640 ] || { echo "THE DISK STOPS THE DRAW"; exit 4; }
[ -L $T/references/approved ] || { echo "STOP: the copies' link is not laid (lp_draw5.sh begin)"; exit 6; }
HAVE=$(git hash-object --no-filters "$HEADF"); [ -n "$WANT" ] && [ "$HAVE" = "$WANT" ] || { echo "STOP: the head given is blob $HAVE, git names $WANT"; exit 5; }
L0=$(git hash-object --no-filters $F)
echo "head given: $HEADF blob $HAVE $(stat -c %s "$HEADF") B (as git names it) | the export's lights.ts before: $L0 | the drawer: blob $(git hash-object --no-filters $T/pipeline/mouth/proofb29f.mjs)"
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* "$W" 2>/dev/null; mkdir -p "$W" "$O"; OUT=$O/$WHO; rm -rf "$OUT"; mkdir -p "$OUT"; t0=$(date +%s)
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
( cd $T && TMPDIR=$W exec node pipeline/mouth/proofb29f.mjs --man Vince --tiers film --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces laugh --line C6.21 --ticks 18,60,70 --head "$HEADF" --preset hand.before-draw --w 1280 --h 720 --out "$OUT" > $W/draw.log 2>&1 ) &
pid=$!; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; ec=$?
echo "draw exit $ec in $(( $(date +%s) - t0 )) s; memory's low while it ran: $low MB; the log's lines without WARN: $(grep -v WARN $W/draw.log | grep -c .) (all of them follow, each cut at 220 chars)"
grep -v WARN $W/draw.log | grep . | cut -c1-220; cp $W/draw.log "$OUT/draw.log" 2>/dev/null
for f in "$OUT"/*.png; do [ -f "$f" ] && echo "   $(basename $f) $(stat -c %s $f) B sha256 $(sha256sum $f | cut -d' ' -f1)"; done
(ulimit -v 3000000; python3 -B - "$OUT" <<'PY')
import sys, json, os
o = sys.argv[1]
for n in ("weights.jsonl", "ticks.jsonl"):
    p = o + "/" + n
    if not os.path.exists(p): print("   %s: NOT THERE" % n); continue
    for l in open(p):
        r = json.loads(l); s = r.get("shapes", {})
        if n == "weights.jsonl":
            a, b = s.get("mouthStretchLeft", 0), s.get("mouthStretchRight", 0)
            print("   laid on %s: tick %s, line %s since %s, action %s | mouthStretchLeft %s, mouthStretchRight %s (forecast 0.45, 0.45: %s) | jawOpen %s | shapes with a weight %d" % (os.path.basename(r["cell"]), r.get("tick"), r.get("lineId"), r.get("lineSince"), r.get("action"), a, b, "AS FORECAST" if abs(a - 0.45) < 1e-6 and abs(b - 0.45) < 1e-6 else "NOT AS FORECAST", s.get("jawOpen", 0), sum(1 for v in s.values() if v)))
        else: print("   tick of %s: asked %s, read back %s" % (os.path.basename(r["cell"]), r.get("askedTick"), r.get("readBackTick")))
PY
rm -rf "$W" /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; L1=$(git hash-object --no-filters $F); mem
echo "after: the export's lights.ts $L1: $([ "$L1" = "$L0" ] && echo "the same blob as before" || echo "NOT the blob before") | clone status lines $(git -C $C status --short | wc -l) | exit $ec | root free $(df -m / | awk 'NR==2{print $4}') MB; shm free $(df -m /dev/shm | awk 'NR==2{print $4}') MB; mem avail $MEM MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
exit $ec
