cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
t=tests/page.opaquesort
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone5b.begin
df -m /home/user | tail -1 | awk '{print $4}' > $D/alone5b.free-begin
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run $t --reporter=verbose > $D/alone5b.log 2>&1
echo $? > $D/alone5b.exit.tmp
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone5b.end
df -m /home/user | tail -1 | awk '{print $4}' > $D/alone5b.free-end
mv $D/alone5b.exit.tmp $D/alone5b.exit
