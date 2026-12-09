#!/bin/sh
# The lead's B1976 (3), B1999: the stretch (the page's own keys.offer of seed 3, nobody plays on) drawn again on the talk builder's tree, after the rows of B2015 (4).
cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth; D=/tmp/look/mend/tt23; S=/tmp/look/send/tt23
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
until [ -f $D/chain5.exit ]; do sleep 5; done
until [ -z "$(pgrep -x git)" ]; do sleep 2; done
{ git -c gc.auto=0 checkout --detach 26f44378d3d2526eff58444a126bf180b58803d3 &&
  git -c gc.auto=0 merge --no-ff e28cb2754b3f8a498796a5831259277569f64c5e -m "SCRATCH, never pushed: the page's e28cb275 laid on the talk's 26f44378d" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" &&
  git -c gc.auto=0 merge --no-ff 04ba7e966ea370db4f2627bd9a7f8458d1e25b2c -m "SCRATCH, never pushed: the sound's 04ba7e96 laid on the talk's 26f44378d with the page's e28cb275" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" &&
  git -c gc.auto=0 cherry-pick 4af42447208b9f294eb67f206cca08064be7a4ff; } > $D/merge6.log 2>&1; x=$?
echo "merge6 exit $x $(now) $(git rev-parse HEAD)" >> $D/chain.times; git status --short | head -5 >> $D/merge6.log
[ $x -eq 0 ] || { echo failed > $D/chain6.exit; exit 1; }
npx tsc --noEmit -p . > $D/tsc6.log 2>&1; x=$?; echo "tsc6 exit $x $(now)" >> $D/chain.times
[ $x -eq 0 ] || { echo failed > $D/chain6.exit; exit 1; }
mv out/work/takes/keys.offer.s3.take.json out/work/takes/keys.offer.s3.tt23.take.json
node tools/_scratch_take_preset.mjs keys.offer 3 1500 > $D/take6.log 2>&1; x=$?; echo "take6 exit $x $(now) $(sha256sum out/work/takes/keys.offer.s3.take.json | cut -c1-64)" >> $D/chain.times
[ $x -eq 0 ] || { echo failed > $D/chain6.exit; exit 1; }
R=$(node -e '
const t=require("/tmp/look/tt23/out/work/takes/keys.offer.s3.take.json"); const at=(id)=>t.sound.find((e)=>e.id===id&&e.action==="play")?.tick-t.startTick;
const a=at("B12.05"), b=at("B12.08"); const from=Math.floor((a-19)/2); let frames=Math.floor((b-2)/2)-from; frames-=frames%3;
console.log(from, (frames/30).toFixed(1), ["B12.04","B12.05","B12.06","B12.07","B12.08"].map((id)=>id+" "+(at(id)+t.startTick)).join(", "), "start", t.startTick);')
echo "take6 range: $R" >> $D/chain.times
set -- $R; N=tt23t-B12.05-B12.06-B12.07; T=out/work/takes/keys.offer.s3.take.json
echo "$N begins $(now); free $(df -m /tmp | tail -1 | awk '{print $4}') MiB" >> $D/chain.times
node tools/clip.mjs --take $T --from $1 --seconds $2 --view eyes --tier rough --format 1280x720 --captions --name $N --attached --fresh > $D/$N.c.log 2>&1
x=$?; echo "$N ends $(now) exit $x" >> $D/chain.times
if [ $x -eq 0 ]; then
  B="$S/TT23 row 1c - seed 3 nobody plays on, on the talk 26f44378d"
  cp out/work/clips/$N.mp4 "$B.mp4"; cp out/work/clips/$N.mp4.record.json "$B.record.json"
  sh $D/every.sh out/work/clips/$N.mp4 $1 $D/every-1c
  rm -rf out/work/clips/$N
  node /home/user/workspace/VR-Poker/pipeline/sound/gapread.mjs --clip out/work/clips/$N.mp4 --take $T --after B12.05 --before B12.06 --out $D/gap-1c-a.json > $D/gap-1c-a.log 2>&1; echo "gap 1c a exit $? $(now)" >> $D/chain.times
  node /home/user/workspace/VR-Poker/pipeline/sound/gapread.mjs --clip out/work/clips/$N.mp4 --take $T --after B12.06 --before B12.07 --out $D/gap-1c-b.json > $D/gap-1c-b.log 2>&1; echo "gap 1c b exit $? $(now)" >> $D/chain.times
fi
echo done > $D/chain6.exit
