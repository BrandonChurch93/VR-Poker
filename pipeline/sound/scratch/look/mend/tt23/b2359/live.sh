cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23/b2359
rm -f $D/live.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/live.begin
VRPOKER_AGENT=sound_owner_ninth npx vitest run tests/livesound. > $D/live.log 2>&1
echo $? > $D/live.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/live.end
