#!/bin/bash
until grep -q "B6568-d DONE" /tmp/k/b6013/state; do sleep 2; done
bash /dev/shm/b6262/b6568.t.sh
echo "B6568-q ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state
