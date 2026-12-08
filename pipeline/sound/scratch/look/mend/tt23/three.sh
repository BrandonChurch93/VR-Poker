cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/three.begin
df -m /home/user | tail -1 | awk '{print $4}' > /tmp/look/mend/tt23/three.free-begin
for t in pipeline-faces talk.mouthtimes tools.media; do
  npx vitest run tests/$t.test.ts > /tmp/look/mend/tt23/three.$t.log 2>&1; echo $? > /tmp/look/mend/tt23/three.$t.exit
done
df -m /home/user | tail -1 | awk '{print $4}' > /tmp/look/mend/tt23/three.free-end
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/three.end
