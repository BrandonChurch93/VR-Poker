# usage: watch.sh <job credits mark> <max seconds>
MARK=$1; MAX=${2:-900}; T0=$(date +%s)
while true; do
  if grep -q LOOPEXIT /tmp/look/loop3.log; then echo "EXITED"; break; fi
  JOB=$(tail -1 /tmp/look/loop3.log | sed -E 's/.*\| job ([0-9]+) \|.*/\1/')
  if [ -n "$JOB" ] && [ "$JOB" -ge "$MARK" ] 2>/dev/null; then echo "MARK $JOB"; break; fi
  if [ $(( $(date +%s) - T0 )) -ge $MAX ]; then echo "TIME"; break; fi
  sleep 10
done
TZ=America/Boise date +%T
wc -l < /tmp/look/loop3.log
tail -5 /tmp/look/loop3.log | cut -c1-360
grep LOOPEXIT /tmp/look/loop3.log
df -h /home/user | tail -1 | awk '{print "disk "$4}'
