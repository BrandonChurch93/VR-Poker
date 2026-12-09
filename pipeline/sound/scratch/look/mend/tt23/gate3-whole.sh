cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
git rev-parse HEAD > $D/gate3-whole.tip
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/gate3-whole.begin
df -m /home/user | tail -1 | awk '{print $4}' > $D/gate3-whole.free-begin
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node tools/gate.mjs > $D/gate3-whole.log 2>&1
echo $? > $D/gate3-whole.exit
df -m /home/user | tail -1 | awk '{print $4}' > $D/gate3-whole.free-end
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/gate3-whole.end
