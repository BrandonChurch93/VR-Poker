#!/bin/bash
# one heavy job at a time: runs the jobs of /dev/shm/q/todo in the order of their names, one after another; a job file is never edited once laid
Q=/dev/shm/q
while [ ! -f $Q/stop ]; do
  j=$(ls $Q/todo 2>/dev/null | sort | head -1)
  if [ -z "$j" ]; then sleep 3; continue; fi
  mv $Q/todo/$j $Q/doing.$j; s=$(date +%s)
  echo "$j start $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | tail -1 | awk '{print $4}') MB" >> $Q/log.txt
  bash $Q/doing.$j > $Q/log/$j.out 2>&1; e=$?
  mv $Q/doing.$j $Q/done/$j
  echo "$j exit $e $(( $(date +%s)-s )) s end $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $Q/log.txt
done
