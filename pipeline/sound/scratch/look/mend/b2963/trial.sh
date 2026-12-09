cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
node pipeline/sound/reports/levels/trial.mjs /tmp/look/mend/b2963/out > /tmp/look/mend/b2963/trial.log 2>&1
echo $? > /tmp/look/mend/b2963/trial.exit
