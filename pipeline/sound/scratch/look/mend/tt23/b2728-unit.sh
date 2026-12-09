# one unit of B2728: plan, buy (the only command inside the wrapper), measure outside it. $1 unit, $2 optional reason for a take again
cd /home/user/workspace/VR-Poker
U="$1"; W="$2"; L=/tmp/look/mend/tt23/b2728.$U.$(date +%s)
if [ -n "$W" ]; then
  node pipeline/sound/sound.mjs scene --rest "$U" --plan --b2728 --more "$W" > $L.plan.log 2>&1 || { echo "$U PLAN CLOSED"; tail -4 $L.plan.log | cut -c1-400; exit 9; }
  pplx credentials run 'custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io' -- node pipeline/sound/sound.mjs scene --rest "$U" --b2728 --more "$W" > $L.buy.log 2>&1
else
  node pipeline/sound/sound.mjs scene --rest "$U" --plan --b2728 > $L.plan.log 2>&1 || { echo "$U PLAN CLOSED"; tail -4 $L.plan.log | cut -c1-400; exit 9; }
  pplx credentials run 'custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io' -- node pipeline/sound/sound.mjs scene --rest "$U" --b2728 > $L.buy.log 2>&1
fi
B=$?
echo "$U buy exit $B"; grep -E "model: sent|^Bought|40[13]|refus|STOP" $L.buy.log | cut -c1-60; grep -o "model: sent as .model_id. .eleven_v4.; named .eleven_v4." $L.buy.log
tail -1 audio/LEDGER.csv | cut -d, -f1-10 | cut -c1-90
[ $B -ne 0 ] && { tail -5 $L.buy.log | cut -c1-500; exit 8; }
node pipeline/sound/sound.mjs scene --rest "$U" --measure > $L.measure.log 2>&1
M=$?
echo "$U measure exit $M; PASS $(grep -cE '^\s+PASS' $L.measure.log) FAIL $(grep -cE '^\s+FAIL' $L.measure.log)"
grep -E "kept audio/voice/source" $L.measure.log | cut -c1-200
grep -E "^\s+FAIL" $L.measure.log | cut -c1-1200
grep -o "which heard [0-9]* of the rows' [0-9]* words in order" $L.measure.log
grep -E "^\s+heard by speech" $L.measure.log | cut -c1-300
echo "log $L"
exit $M
