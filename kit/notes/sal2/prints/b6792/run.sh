#!/bin/bash
# B6792 (1): A, then C, one process; C does not start if A ended on a stop.
BUILD=55460d3f70028e48b43822c4565420f9e06a2f6e TAG=A bash /dev/shm/b6262/b6792.t.sh
if grep -q "B6792-t A DONE: 105 files read" /tmp/k/b6013/state && ! grep -q "B6792-t A STOP" /tmp/k/b6013/state; then
  BUILD=33cc73f1a9c0d7918f735df1f2befe63fb8d3c5b TAG=C bash /dev/shm/b6262/b6792.t.sh
else echo "B6792 C NOT STARTED: A did not read 105 files $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state; fi
echo "B6792 checks DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state
