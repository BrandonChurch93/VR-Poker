#!/bin/bash
# B6765 step 4: the second strip's two rows, night 14, rough, +40 to +72, one page at a time: the third trial, then C.
export LAST=72 KEEP=40,44,48,52,56,60,64,68,72
HASHFILE=/dev/shm/b6765/T3.hash OUT=/dev/shm/b6765/s3b RUNS="rough.14.29472" bash /dev/shm/b6262/b6765.d.sh > /dev/shm/b6765/s3b/runner.log 2>&1
HASHFILE=/dev/shm/b6765/C.hash OUT=/dev/shm/b6765/s5 RUNS="rough.14.29472" bash /dev/shm/b6262/b6765.d.sh > /dev/shm/b6765/s5/runner.log 2>&1
echo "B6765 strip2 rows DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state
