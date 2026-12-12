#!/bin/bash
# /dev/shm/b7207/d.sh <commit> <bound> <take>: B7069 (3), one film draw at 1,280 x 720 of one take, in one page, on the commit checked out, the tree clean.
# The tool is outside the tree. While it runs, / free and the size of out/work/site are read each second; the least and the most are printed.
cd /home/user/wt || exit 9
R=$1; H=${R:0:8}; out=/dev/shm/b7207/d.$H.out.txt; rm -f /dev/shm/b7207/d.$H.done
free=$(df -m / | tail -1 | awk '{print $4}')
mem=$(free -m | awk '/Mem/{print $7}')
echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l); / free $free MB; memory available $mem MB; START $(TZ=America/Denver date '+%-I:%M:%S %p'); tool sha256 $(sha256sum /dev/shm/b7207/still-file.deal.mjs | cut -c1-64); take sha256 $(sha256sum $3 | cut -c1-64)" > $out
echo "COMMAND VRPOKER_AGENT=table_builder_twenty timeout $2 node /dev/shm/b7207/still-file.deal.mjs --takes $3 --tier film --format 1280x720 --outdir /dev/shm/b7207 --tag $H --again 0 --id card.6" >> $out
if [ "$(git rev-parse HEAD)" != $R ] || [ "$(git status --short | wc -l)" != 0 ]; then echo "NOT STARTED not the named commit, clean" >> $out
elif [ "$(pgrep -f "[v]itest|[s]till-file|[c]hrome|[t]sc --noEmit" | wc -l)" != 0 ]; then echo "NOT STARTED a run is alive" >> $out
elif [ "$free" -lt 1640 ] || [ "$mem" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out
else
  s=$(date +%s.%N)
  VRPOKER_AGENT=table_builder_twenty timeout $2 node /dev/shm/b7207/still-file.deal.mjs --takes $3 --tier film --format 1280x720 --outdir /dev/shm/b7207 --tag $H --again 0 --id card.6 >> $out 2>&1 &
  p=$!; least=$free; most=0
  while kill -0 $p 2>/dev/null; do f=$(df -m / | tail -1 | awk '{print $4}'); [ "$f" -lt "$least" ] && least=$f; k=$(du -sk out/work/site 2>/dev/null | awk '{print $1}'); [ "${k:-0}" -gt "$most" ] && most=$k; if [ "$f" -lt 1600 ]; then kill $p; echo "STOPPED under 1600" >> $out; fi; sleep 1; done
  wait $p; x=$?
  echo "exit $x seconds $(echo "$(date +%s.%N) - $s" | bc | cut -c1-6); / free least $least MB, after $(df -m / | tail -1 | awk '{print $4}') MB; out/work/site the most $most kB, after $(du -sk out/work/site 2>/dev/null | awk '{print $1}') kB; END $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $out
fi
echo "status $(git status --short | wc -l)" > /dev/shm/b7207/d.$H.done
