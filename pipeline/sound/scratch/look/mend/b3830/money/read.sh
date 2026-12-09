cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
T=/tmp/look/mend/b3783/money/takes
for f in "$T"/*.take.json; do
  n=$(basename "$f" .take.json)
  node tools/mix.mjs --take "$f" --shipped --out /dev/shm/held/m.wav > /tmp/look/mend/b3783/money/mix.$n.txt 2>&1; e=$?
  node -e '
const r=JSON.parse(require("fs").readFileSync("/dev/shm/held/m.wav.record.json","utf8"));
const s=r.stats; const d=r.played.find((p)=>p.id==="money.drop");
const vb=(require("fs").readFileSync(process.argv[2],"utf8").match(/over the plain sounds alone the voices stand ([-0-9.]+) dB/)||[])[1];
console.log([process.argv[1], "exit "+process.argv[3], s.seconds+" s", "LUFS before the one gain "+s.beforeProgram.lufs, "true peak before "+s.beforeProgram.truePeakDb, "program gain "+s.programGainDb, "held by peak "+s.heldByPeak, r.theLinesOverTheRest&&r.theLinesOverTheRest.lowest?("line over the rest "+r.theLinesOverTheRest.lowest.db+" dB"):"no line", vb?("voices over the plain sounds "+vb+" dB"):"", d?("drop: piece "+(d.take+1)+", gain "+d.gain+", "+d.distanceM+" m, under a voice "+d.turnedUnderAVoice):""].join(" | "));
' "$n" /tmp/look/mend/b3783/money/mix.$n.txt $e
done
