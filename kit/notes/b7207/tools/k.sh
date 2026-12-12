#!/bin/bash
# /dev/shm/b7207/k.sh <list file>: B7207 (3), the checks of record on fe5aba7b, from the clean commit, each its own start, one process
# at a time, in the list's order. Before each: / free and memory available each at or over 1,640 MB, no run alive. The list stops at the
# first exit that is not 0 (a red, or 124 = ended by its bound). List rows: tag bound command...
cd /home/user/wt || exit 9
R=fe5aba7bfb35c168a4a0bf6d336a1036f55a5bb9
L=$1; rm -f $L.done; stop=0
while read -r tag bound cmd; do
  out=/dev/shm/b7207/k.$tag.out.txt
  free=$(df -m / | tail -1 | awk '{print $4}'); mem=$(free -m | awk '/Mem/{print $7}')
  echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l); / free $free MB; memory available $mem MB; START $(TZ=America/Denver date '+%-I:%M:%S %p')" > $out
  if [ "$(git rev-parse HEAD)" != $R ] || [ "$(git status --short | wc -l)" != 0 ]; then echo "NOT STARTED not fe5aba7b clean" >> $out; stop=1; break; fi
  if [ "$(pgrep -f "[v]itest|[t]sc --noEmit|[c]hrome|[s]till-file" | wc -l)" != 0 ]; then echo "NOT STARTED a run is alive" >> $out; stop=1; break; fi
  if [ "$free" -lt 1640 ] || [ "$mem" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out; stop=1; break; fi
  echo "COMMAND NO_COLOR=1 timeout $bound $cmd" >> $out
  s=$(date +%s.%N)
  NO_COLOR=1 timeout $bound $cmd >> $out 2>&1 </dev/null; x=$?
  echo "exit $x seconds $(echo "$(date +%s.%N) - $s" | bc | cut -c1-6); / free $(df -m / | tail -1 | awk '{print $4}') MB; memory available $(free -m | awk '/Mem/{print $7}') MB; END $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $out
  if [ "$x" != 0 ]; then stop=1; break; fi
done < $L
echo "stop $stop; status $(git status --short | wc -l)" > $L.done
