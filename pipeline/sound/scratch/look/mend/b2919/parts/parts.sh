cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
node pipeline/sound/reports/levels/parts.mjs /tmp/look/mend/b2919/parts/out > /tmp/look/mend/b2919/parts/parts.log 2>&1
echo $? > /tmp/look/mend/b2919/parts/parts.exit
