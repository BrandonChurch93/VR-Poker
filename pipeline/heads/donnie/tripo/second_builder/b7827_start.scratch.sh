#!/usr/bin/env bash
# B7827 3: ONE start GRANTED by B7827 (no retry): a SCRATCH COPY of b7809_start.sh, which is not typed. Changed: the folder
# (/dev/shm/s1/b7827; the scratch heads stay where b7809.make.py laid them, /dev/shm/s1/b7809, NOT placed), the wall (240 s for
# each launch: bound 245 s), the gates (memory 4,396 MB = the 4,896 MB read just before the spent start less 500; root 1,500 MB)
# and the cd (the copy lies in /dev/shm). The film laugh FIRST; the other three only if its still is back; the whole 1,000 s.
# Run from my folder as: (set -m; RUNS="ML MRL MF MR" BOUND=1000 timeout 1000 bash /dev/shm/s1/b7827/b7827_start.scratch.sh "B7827" > /dev/shm/s1/b7827/start.log 2>&1 &)
# B7816 2: ONE start GRANTED by B7816 (bound 420 s, four launches, no retry): b7764_start.sh's own lines but for the folder
# (/dev/shm/s1/b7809), the env (b7809_env.sh), the runs (ML film laugh, MRL rough laugh, MF film rest, MR rough rest: each with
# the tier's SCRATCH head of b7809.make.py answered, NOT placed) and the memory gate, 4,850 MB FOR THIS ONE START by B7816 2.
# The tool is b7764_one_start_a_scratch_head.tool.mjs, unchanged; its own stop stays 1,600 MB.
# Run as: RUNS="ML MRL MF MR" BOUND=420 timeout 420 bash b7809_start.sh "B7816"
# B7764 4: ONE start GRANTED by B7764 (bound 420 s, four stills at most): b7753_start.sh's own lines but for the folder, the env,
# the runs (KL film laugh, KRL rough laugh, KF film rest, KR rough rest: each with the tier's SCRATCH head answered, not placed)
# and the tool (b7764_one_start_a_scratch_head.tool.mjs). Run as: RUNS="KL KRL KF KR" BOUND=420 timeout 420 bash b7764_start.sh "B7764"
# B7753 3: ONE start GRANTED by B7753 (bound 300 s, four stills at most): b7743_start.sh's own lines but for the folder, the env
# and the runs (QF film rest, QL film laugh, QRL rough laugh, QR rough rest LAST and only if 43 s or more are left).
# Run as: RUNS="QF QL QRL QR" BOUND=300 timeout 300 bash b7753_start.sh "B7753"
# Below, b7743_start.sh's own head, kept: ONE start GRANTED by B7743: the SIX owed stills on served copies, in sequence, never two at once, each in its own
# fresh browser and server, tree /tmp/w/j3, night.later, seed 3, the seat. b7735_start.sh's own lines but for the folder,
# the runs' bounds and one print. WHY B7735's ENDED: its rough bound was 40 s, the tool's wall 35 s (bound less 5), and the
# tool does not load a page with under 30 s left of its wall (tool line 168): the server had 5 s to come up and took 5.3 s.
# NOW: rough 50 s (wall 45 s: the server has 15 s; kept rough launches end in 21.3 to 23.1 s); film 145 s (wall 140 s; kept
# film launches end in 110.1 to 117.3 s). Sum of the bounds 4 x 50 + 2 x 145 = 490 s, under 500 s less 2.
# Order: ZR WR ZRL WRL (rough) then ZL WL (film). Gates before each launch as before: pgrep 0, memory 4,900 MB or more, root
# 1,640 MB or more, else NOT LAUNCHED and it ends. The tool's own stop rule (1,600 MB) is not changed. No retry.
# Run as: RUNS="ZR WR ZRL WRL ZL WL" BOUND=500 timeout 500 bash b7743_start.sh "B7743"
set -u
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder || exit 9
RULING="${1:?the ruling that grants it}"
OUT=/dev/shm/s1/b7827; mkdir -p "$OUT"; HEADS=/dev/shm/s1/b7809
. ./b7809_env.sh; RUNS="${RUNS:?the runs}"; BOUND="${BOUND:?the bound in s}"; export RUN_X_RULING="$RULING"
S0=$(date +%s)
mem() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
np() { pgrep -af "vite|chrom|headless|tsx" | grep -v pgrep | wc -l; }
( while :; do echo "$(( $(date +%s) - S0 )) s; $(mem) MB; $(ps -eo rss,comm --sort=-rss | awk 'NR>1&&NR<=4{printf "%s:%d ",$2,$1/1024}')"; sleep 2; done ) > "$OUT/watch.log" 2>&1 &
WP=$!
trap 'kill $WP 2>/dev/null' EXIT
for R in $RUNS; do
  for i in 1 2 3 4 5 6 7 8 9 10; do [ "$(np)" = 0 ] && [ "$(mem)" -ge 4396 ] && break; sleep 1; done
  N=$(np); M=$(mem); ROOT=$(df -m / | tail -1 | awk '{print $4}')
  echo "$R: before its launch: pgrep $N; memory $M MB; root $ROOT MB; $(( $(date +%s) - S0 )) s"
  if [ "$N" != 0 ] || [ "$M" -lt 4396 ] || [ "$ROOT" -lt 1500 ]; then echo "$R: NOT LAUNCHED; it ends here"; break; fi
  case $R in MR) TIER=rough; CAP=245; AT=;; MF) TIER=film; CAP=245; AT=;; ML) TIER=film; CAP=245; AT=3671;; MRL) TIER=rough; CAP=245; AT=3671;; *) echo "$R: not a run of B7827"; FAIL=7; break;; esac
  LEFT=$(( BOUND - 2 - ( $(date +%s) - S0 ) )); TO=$CAP; [ "$LEFT" -lt "$TO" ] && TO=$LEFT
  if [ "$TO" -lt $(( CAP - 7 )) ]; then echo "$R: $LEFT s left of the bound; NOT LAUNCHED; it ends here"; FAIL=6; break; fi
  echo "$R: its bound $TO s; the tool's wall $(( TO - 5 )) s; over the tool's 30 s rule by $(( TO - 35 )) s"
  SCRATCH_HEAD=$HEADS/donnie-head.$TIER.scratch.glb AT_TICK=$AT AT_LINE=F1.34 AT_ACTION=laugh timeout $TO node b7764_one_start_a_scratch_head.tool.mjs /tmp/w/j3 "$OUT/$R" $TIER $(( TO - 5 )) night.later 3 100 600 60 0,1.2,0.9 0.79,1.25,0 70 "" "$R" > "$OUT/start.$R.log" 2>&1
  E=$?; FAIL=$E; echo "$R: exit $E; $(( $(date +%s) - S0 )) s"
  # B7603 3: my paper does not say what the second does when the first stops itself, so the second is NOT BEGUN then.
  if [ "$E" != 0 ]; then echo "$R: its launch did not end at 0; the next is NOT BEGUN (B7603 3)"; break; fi
  if ! ls "$OUT/$R.$R."*.png >/dev/null 2>&1; then echo "$R: drew NO still; the next is NOT BEGUN (B7638 4)"; FAIL=4; break; fi
  echo "$R: still $(ls "$OUT/$R.$R."*.png)"
done
kill $WP 2>/dev/null; wait $WP 2>/dev/null
echo "seconds $(( $(date +%s) - S0 )); pgrep after $(np); memory $(mem) MB; least memory $(awk -F'; ' '{print $2+0}' "$OUT/watch.log" | sort -n | head -1) MB"
exit ${FAIL:-5}
