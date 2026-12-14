#!/usr/bin/env bash
# B7948 4: NOT GRANTED when written, ASKED on paper only: ONE start of ONE rough launch AT REST (tick 190, as MR's and SR's
# launches had it): run ZR, the page as it stands, the head the scratch head Z ALREADY MADE at 4:20 PM (no make), answered,
# NOT placed. b7937_start.sh's own lines (which ran ZRL at 4:20 PM) but for the env (b7948_env.sh), the run's name (ZR) and
# the laugh's three words, which are NOT given (so the tool draws at rest, its old way). Run as, from my folder, ONCE and
# only on the lead's word:  (set -m; timeout 100 bash b7948_start.sh <the ruling> ZR > /dev/shm/s1/b7948.ZR.start.log 2>&1 &)
# BUILDS, and only these: in /dev/shm/s1/b7937: ZR.record.json, ZR.ZR.rough.night.later.s3.t190.png (the still),
# start.ZR.log, watch.ZR.log; and the start log named above. REMOVES NOTHING. The words below are b7937_start.sh's.
# B7937 5 (a): NOT GRANTED AND NOT REFUSED when written: ONE start of ONE rough launch at his laugh's hold (tick 3671, F1.34):
# run ZRL, the page as it stands, the head the scratch head Z of b7937.make.py (boxes marked flat), answered, NOT placed.
# b7888_start.sh's own lines but for the folder (/dev/shm/s1/b7937), the env (b7937_env.sh), the run's name, the head
# (which must lie there: else NO START) and the laugh's three words (AT_TICK=3671 AT_LINE=F1.34 AT_ACTION=laugh, as MRL's
# launch of 12:21 PM had them). Run as, from my folder, ONCE and only on the lead's word:
#   (set -m; timeout 100 bash b7937_start.sh <the ruling> ZRL > /dev/shm/s1/b7937.ZRL.start.log 2>&1 &)
# BUILDS, and only these: in /dev/shm/s1/b7937: ZRL.record.json, ZRL.ZRL.rough.night.later.s3.t3671.png (the still),
# start.ZRL.log, watch.ZRL.log; and the start log named above. REMOVES NOTHING. The words below are b7888_start.sh's.
# B7888 4: ONE start of ONE rough launch at rest with the lamp's bounce at 0 (GRANTED once by B7888 4; no retry): run SRN,
# the page's own head. Run as, from my folder, once:
#   (set -m; timeout 100 bash b7888_start.sh B7888 SRN > /dev/shm/s1/b7888.SRN.start.log 2>&1 &)
# BUILDS, and only these: the folder /dev/shm/s1/b7888 (if not there); in it SRN.record.json, SRN.SRN.rough.night.later.
# s3.t190.png (the still), start.SRN.log, watch.SRN.log; (on a miss of the text only) SRN.SRN.served.lights.ts.txt; and
# the start log named above. REMOVES NOTHING. Changes no file of the tree, of record or of my folder.
# GATES at the begin: nothing running by pgrep, memory 3,000 MB or more, / 1,000 MB or more; else NO START, the sum said.
# FLOORS read once a second while it runs: memory under 3,000 MB or / under 1,000 MB: CUT at once (the launch's own
# process group ended), the sum said. BOUND 100 s by the timeout outside; the launch's own bound 95 s less what is
# spent; the tool's wall 5 s less. The tool is b7764_one_start_a_scratch_head.tool.mjs, unchanged (its own stop 1,600 MB).
# b7869_start.sh's own lines below, but for the folder, the env file and the run's name.
set -u
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder || exit 9
RULING="${1:?the ruling that grants it}"; R="${2:?the run: SRN}"
OUT=/dev/shm/s1/b7937; MEMF=3000; ROOTF=1000; S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
root() { df -m / | tail -1 | awk '{print $4}'; }
case $R in ZR) HEAD=$OUT/donnie-head.rough.scratch.glb;; *) echo "$R: not a run of B7948; NO START"; exit 7;; esac
if [ ! -s "$HEAD" ]; then echo "$R: no scratch head at $HEAD (the make is not made); NO START"; exit 6; fi
if [ -e "$OUT/$R.record.json" ] || ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: its start is already spent (a record or a still lies in $OUT); NO START, no retry"; exit 8; fi
N=$(np); M=$(mem); ROOT=$(root)
echo "$R: at the begin: pgrep $N; memory $M MB (floor $MEMF); root $ROOT MB (floor $ROOTF)"
if [ "$N" != 0 ] || [ "$M" -lt $MEMF ] || [ "$ROOT" -lt $ROOTF ]; then echo "$R: a gate does not hold at the begin: NO START"; exit 3; fi
mkdir -p "$OUT"; . ./b7948_env.sh; export RUN_X_RULING="$RULING"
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
