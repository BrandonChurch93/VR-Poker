#!/bin/bash
# /dev/shm/b7798/lid.run.sh HASH: B7902 8 as B7908 3 lets it. ONE typecheck, then ONE vitest (one worker; the new scratch file and
# tests/table.handsteps.test.ts together), each bound 120 s and cut at the bound, on the scratch tree HASH with nothing changed.
# Gates before each: the tree is HASH and clean; no run alive; / free at least 1,640 MB; memory available at least 5,000 MB.
# Beside each a loop reads memory and df -m / each second; under 1,600 MB on / it ends the run (the stop). No retry of either.
cd /home/user/wt
D=/dev/shm/b7798; R=$1
gate() {
  free=$(df -m / | tail -1 | awk '{print $4}'); mem=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)
  alive=$(pgrep -f "[v]itest|[s]till-file|[c]hrome|[t]sc --noEmit|[v]ite build|[p]laywright|[b]lender" | wc -l)
  if [ "$(git rev-parse HEAD)" != "$R" ] || [ -n "$(git status --short)" ]; then echo "NOT STARTED the tree is not $R clean"; return 1; fi
  if [ "$alive" != 0 ]; then echo "NOT STARTED a run is alive"; return 1; fi
  if [ "$free" -lt 1640 ] || [ "$mem" -lt 5000 ]; then echo "NOT STARTED under 1640 on / or 5000 of memory: $free MB, $mem MB"; return 1; fi
  echo "GATE commit $(git rev-parse HEAD) changes 0; / free $free MB; available $mem MB; runs alive 0; START $(TZ=America/Denver date '+%-I:%M:%S %p')"
}
one() {
  name=$1; shift; out=$D/lid.$name.out.txt; lows=$D/lid.$name.lows.txt
  if ! gate > $out; then cat $out; return 1; fi
  echo "COMMAND $*" >> $out
  s=$(date +%s.%N)
  "$@" >> $out 2>&1 & P=$!
  ( while kill -0 $P 2>/dev/null; do d=$(df -m / | tail -1 | awk '{print $4}'); echo "$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) $d" >> $lows; if [ "$d" -lt 1600 ]; then echo "THE STOP: / free $d MB, the run is ended" >> $out; kill $P; fi; sleep 1; done ) & L=$!
  wait $P; x=$?
  e=$(date +%s.%N); kill $L 2>/dev/null; wait $L 2>/dev/null
  echo "exit $x seconds $(echo "$e - $s" | bc | cut -c1-7); / free $(df -m / | tail -1 | awk '{print $4}') MB; END $(TZ=America/Denver date '+%-I:%M:%S %p'); available $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) MB" >> $out
  echo "LOWS in $(wc -l < $lows) reads a second apart: memory available $(sort -n -k1,1 $lows | head -1 | awk '{print $1}') MB, / free $(sort -n -k2,2 $lows | head -1 | awk '{print $2}') MB" >> $out
}
one tsc timeout 120 npx tsc --noEmit
one vitest timeout 120 env NO_COLOR=1 npx vitest run --no-file-parallelism --maxWorkers=1 tests/table.lidcase1.test.ts tests/table.handsteps.test.ts
echo "status $(git status --short | wc -l) runs alive $(pgrep -f "[v]itest|[t]sc --noEmit" | wc -l)" > $D/lid.done
