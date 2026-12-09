MARK=$1; cd /home/user/workspace/VR-Poker
while true; do
  grep -q LOOPEXIT /tmp/look/loop3.log && break
  JOB=$(grep -E '\| job [0-9]+ \|' /tmp/look/loop3.log | tail -1 | sed -E 's/.*\| job ([0-9]+) \|.*/\1/')
  if [ -n "$JOB" ] && [ "$JOB" -ge "$MARK" ]; then touch STOP-THE-LOOP.tmp; fi
  sleep 3
done
rm -f STOP-THE-LOOP.tmp
TZ=America/Boise date +%T; tail -3 /tmp/look/loop3.log | cut -c1-330; git status --short | head -3; git rev-parse HEAD origin/agent/pipeline-sound
