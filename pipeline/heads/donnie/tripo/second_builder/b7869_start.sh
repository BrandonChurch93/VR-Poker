#!/usr/bin/env bash
# B7869 3: ONE start of ONE rough launch at rest with the felt at 0 (GRANTED twice by B7869 3: the twin SR0, then the
# drawn MR0, each ONE start, one after the other; no retry). Run as, from my folder, once for each:
#   (set -m; timeout 100 bash b7869_start.sh B7869 SR0 > /dev/shm/s1/b7869.SR0.start.log 2>&1 &)
#   (set -m; timeout 100 bash b7869_start.sh B7869 MR0 > /dev/shm/s1/b7869.MR0.start.log 2>&1 &)
# BUILDS, and only these: the folder /dev/shm/s1/b7869 (if not there); in it <R>.record.json, <R>.<R>.rough.night.later.
# s3.t190.png (the still), start.<R>.log, watch.<R>.log; (on a miss of the text only) <R>.<R>.served.lights.ts.txt; and
# the start log named above. REMOVES NOTHING. Changes no file of the tree, of record or of my folder.
# GATES at the begin: nothing running by pgrep, memory 3,000 MB or more, / 1,000 MB or more; else NO START, the sum said.
# FLOORS read once a second while it runs: memory under 3,000 MB or / under 1,000 MB: CUT at once (the launch's own
# process group ended), the sum said. BOUND 100 s by the timeout outside; the launch's own bound 95 s less what is
# spent; the tool's wall 5 s less. The tool is b7764_one_start_a_scratch_head.tool.mjs, unchanged (its own stop 1,600 MB).
set -u
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder || exit 9
RULING="${1:?the ruling that grants it}"; R="${2:?the run: SR0 or MR0}"
OUT=/dev/shm/s1/b7869; HEADS=/dev/shm/s1/b7809; MEMF=3000; ROOTF=1000; S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
root() { df -m / | tail -1 | awk '{print $4}'; }
case $R in SR0) HEAD=;; MR0) HEAD=$HEADS/donnie-head.rough.scratch.glb;; *) echo "$R: not a run of B7869; NO START"; exit 7;; esac
if [ -e "$OUT/$R.record.json" ] || ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: its start is already spent (a record or a still lies in $OUT); NO START, no retry"; exit 8; fi
N=$(np); M=$(mem); ROOT=$(root)
echo "$R: at the begin: pgrep $N; memory $M MB (floor $MEMF); root $ROOT MB (floor $ROOTF)"
if [ "$N" != 0 ] || [ "$M" -lt $MEMF ] || [ "$ROOT" -lt $ROOTF ]; then echo "$R: a gate does not hold at the begin: NO START"; exit 3; fi
mkdir -p "$OUT"; . ./b7869_env.sh; export RUN_X_RULING="$RULING"
TO=$(( 95 - ( $(date +%s) - S0 ) ))
echo "$R: its bound $TO s; the tool's wall $(( TO - 5 )) s"
SCRATCH_HEAD=$HEAD setsid timeout $TO node b7764_one_start_a_scratch_head.tool.mjs /tmp/w/j3 "$OUT/$R" rough $(( TO - 5 )) night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1 &
PID=$!; CUT=; LEAST=$M
while kill -0 $PID 2>/dev/null; do
  M=$(mem); ROOT=$(root); [ "$M" -lt "$LEAST" ] && LEAST=$M
  echo "$(( $(date +%s) - S0 )) s; $M MB; root $ROOT MB" >> "$OUT/watch.$R.log"
  if [ "$M" -lt $MEMF ] || [ "$ROOT" -lt $ROOTF ]; then
    CUT="memory $M MB, root $ROOT MB at $(( $(date +%s) - S0 )) s"; echo "$R: a floor does not hold: CUT: $CUT"
    kill -TERM -- -$PID 2>/dev/null; sleep 2; kill -KILL -- -$PID 2>/dev/null; break
  fi
  sleep 1
done
wait $PID 2>/dev/null; E=$?
for i in 1 2 3 4 5; do [ "$(np)" = 0 ] && break; sleep 1; done
echo "$R: exit $E; $(( $(date +%s) - S0 )) s; least memory $LEAST MB; pgrep after $(np); memory $(mem) MB; root $(root) MB${CUT:+; CUT: $CUT}"
if ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: still $(ls "$OUT/$R.$R."*.png)"; else echo "$R: drew NO still"; fi
[ -n "$CUT" ] && exit 2
exit $E
