cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
t=tests/scene.sal.serve
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone5a.begin
df -m /home/user | tail -1 | awk '{print $4}' > $D/alone5a.free-begin
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run $t --reporter=verbose > $D/alone5a.log 2>&1
echo $? > $D/alone5a.exit.tmp
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone5a.end
df -m /home/user | tail -1 | awk '{print $4}' > $D/alone5a.free-end
mv $D/alone5a.exit.tmp $D/alone5a.exit
