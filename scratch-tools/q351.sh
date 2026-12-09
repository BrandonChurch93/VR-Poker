#!/bin/bash
# the runner: one job at a time from /tmp/scratch/queue, in name order; ends when the queue is empty and `stop` lies there
rm -f /tmp/scratch/queue/runner.done
until [ -e /tmp/scratch/q342.done ]; do sleep 4; done
while :; do
  j=$(ls /tmp/scratch/queue/*.job 2>/dev/null | head -1)
  if [ -z "$j" ]; then [ -e /tmp/scratch/queue/stop ] && break; sleep 4; continue; fi
  mv "$j" "$j.run"; echo "$(TZ=America/Boise date +%H:%M:%S) start $(basename $j)" >> /tmp/scratch/queue/runner.log
  bash "$j.run"
  mv "$j.run" /tmp/scratch/queue/done/; echo "$(TZ=America/Boise date +%H:%M:%S) end $(basename $j)" >> /tmp/scratch/queue/runner.log
done
touch /tmp/scratch/queue/runner.done
