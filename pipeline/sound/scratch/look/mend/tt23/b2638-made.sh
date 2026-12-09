# the made files after a group. $1 = rows for the mouth files (comma list), $2 = cause
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
node pipeline/sound/listenfirst.mjs --write 2>&1 | tail -1 | cut -c1-250
node pipeline/sound/sound.mjs gate > /tmp/look/mend/tt23/b2638.made.gate.log 2>&1; echo "gate exit $?"
node pipeline/sound/marknumbers.mjs --before HEAD --write --cause "$2" 2>&1 | grep -o 'Pinned numbers.*' | cut -c1-1500; echo "mark exit ${PIPESTATUS[0]}"
node pipeline/sound/joinrule.mjs --write 2>&1 | tail -1 | cut -c1-120
node pipeline/sound/restplan.mjs --write > /dev/null 2>&1; echo "restplan $?"
node pipeline/sound/partslist.mjs --write > /dev/null 2>&1; echo "partslist $?"
npm run -s faces -- --row "$1" 2>&1 | tail -1 | cut -c1-250
npm run -s faces -- check 2>&1 | tail -3 | cut -c1-200
npm run -s sound:played 2>&1 | tail -1 | cut -c1-160
node src/sound/testing/played.mjs --check > /dev/null 2>&1; echo "played check $?"
