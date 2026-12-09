cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
git rev-parse HEAD > $D/gate4-whole.tip
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/gate4-whole.begin
df -m /home/user | tail -1 | awk '{print $4}' > $D/gate4-whole.free-begin
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node tools/gate.mjs > $D/gate4-whole.log 2>&1
echo $? > $D/gate4-whole.exit
df -m /home/user | tail -1 | awk '{print $4}' > $D/gate4-whole.free-end
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/gate4-whole.end
