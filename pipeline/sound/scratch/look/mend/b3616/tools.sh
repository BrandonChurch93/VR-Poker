cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3616
rm -f $D/tools.exit
git rev-parse HEAD > $D/tools.tip
npx vitest run tests/tools. > $D/tools.log 2>&1
echo $? > $D/tools.exit
