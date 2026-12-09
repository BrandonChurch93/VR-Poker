#!/bin/bash
# SCRATCH trial.sh (B5287 (3), the 16 columns): ONE trial, ONE thing changed: pipeline/mouth/fit/donnie.json oneLight.rough.parts."1" 0.25 -> 0.5
# (the share by which the normals of the teeth's points, part 1, are turned toward the one light on ROUGH; film's block is not touched).
# Base: the scratch tree bcbbbe7ce. Steps: S (base + the one line), the tool over the pair of 708fd2123, T (S + made files) pushed to a scratch branch,
# the mouth rows on T in the unit project, then the rough page rows on the base and on T, each under cap.sh. Nothing named, nothing laid.
B=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s97; P=$D/trial.prog; rm -f $D/trial.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ] || { echo "approved differs" > $D/trial.done; exit 1; }; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved $n" > $D/trial.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(T) memory $M disk $F base $B approved OK $n" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/trial.done; exit 1; }
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
git show $B:pipeline/mouth/fit/donnie.json > $D/fit.before.json
/usr/local/bin/python3 - <<'PY' || { echo "the one line was not found once" > /tmp/s97/trial.done; exit 1; }
import json,re,sys
s=open('/tmp/s97/fit.before.json').read(); d=json.loads(s)
assert d['oneLight']['rough']['parts']=={"5": 1.0, "4": 0.5, "1": 0.25}
i=s.index('"oneLight"'); j=s.index('"rough"', i); m=re.compile(r'"1":\s*0\.25').search(s, j); assert m and m.start()-j < 400
t=s[:m.start()]+m.group(0).replace('0.25','0.5')+s[m.end():]; e=json.loads(t)
assert e['oneLight']['rough']['parts']=={"5": 1.0, "4": 0.5, "1": 0.5}; e['oneLight']['rough']['parts']['1']=0.25; assert e==d
open('/tmp/s97/fit.after.json','w').write(t)
PY
echo "fit: $(diff $D/fit.before.json $D/fit.after.json | rg -c '^[<>]') lines differ" >> $P
export GIT_INDEX_FILE=$D/idx.s; rm -f $GIT_INDEX_FILE; git read-tree $B; git update-index --cacheinfo 100644,$(git hash-object -w $D/fit.after.json),pipeline/mouth/fit/donnie.json; TR=$(git write-tree); unset GIT_INDEX_FILE
S=$(printf 'SCRATCH trial, source alone: oneLight.rough.parts.1 0.25 to 0.5 over bcbbbe7ce, before the tool runs\n\nONE line of pipeline/mouth/fit/donnie.json. No made file. Named to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $TR -p $B); echo $S > $D/s.commit; echo "S $S files $(git diff --no-renames --name-only $B $S | wc -l)" >> $P
bash $D/build.sh $S > $D/build.run.out 2>&1; tail -n +3 $D/build.prog >> $P; cat $D/build.done >> $P
[ -s $D/made/public/assets/men/donnie-head.rough.glb ] || { echo "NO MADE FILE $(T)" > $D/trial.done; exit 1; }
export GIT_INDEX_FILE=$D/idx.t; rm -f $GIT_INDEX_FILE; git read-tree $S
for f in $(cd $D/made && find . -type f | sed 's|^\./||'); do h=$(git hash-object -w $D/made/$f); git update-index --cacheinfo 100644,$h,$f; done; TR=$(git write-tree); unset GIT_INDEX_FILE
C=$(printf 'SCRATCH trial: oneLight.rough.parts.1 0.25 to 0.5 over bcbbbe7ce, with the files the tool makes\n\nONE thing changed: the share by which the normals of the teeth points (part 1) are turned toward the one light, on rough alone.\nMade by pipeline/mouth/build.sh and bytes_record.py over the pair of 708fd2123.\nrough %s\nfilm %s\nA trial for the rough row of the columns lit under 0.25 of the median. Named to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$(sha256sum $D/made/public/assets/men/donnie-head.rough.glb | cut -c1-64)" "$(git cat-file -p $TR:public/assets/men/donnie-head.film.glb | sha256sum | cut -c1-64)" | git commit-tree $TR -p $S)
echo $C > $D/t.commit; echo "T $C parent $(git rev-parse --short=9 $C^) files $(git diff --no-renames --name-only $B $C | tr '\n' ' ')" >> $P
git push origin $C:refs/heads/scratch/mouth_builder_second-trial-onelight-rough-half 2>&1 | tail -1 >> $P
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/trial.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "rows: tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $P
timeout 900 npx vitest run --project unit tests/scene.donnie.mouth-*.test.ts tests/pipeline.mouth.shapenormals.test.ts --reporter=default --reporter=json --outputFile.json=$D/t.rows.json 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/t.rows.out
echo "rows: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/t.rows.out) $(rg -m1 'Duration' $D/t.rows.out | cut -c1-30) $(T)" >> $P
back; echo ROWSDONE > $D/rows.done
ENVV="X=1" bash /tmp/don/cap.sh $B $D/page_base.rough.log tests/world.donnie.mouthpage -t "rough"
echo "page base $(sed 's/\x1b\[[0-9;]*m//g' $D/page_base.rough.log | rg -m1 ' Tests ') | $(cat $D/page_base.rough.log.capdone)" >> $P
[ -e $D/page_base.rough.log.stall ] && { echo "STALL on the base's page rows: ONE print in page_base.rough.log.stall; stopped $(T)" > $D/trial.done; exit 1; }
ENVV="X=1" bash /tmp/don/cap.sh $C $D/page_t.rough.log tests/world.donnie.mouthpage -t "rough"
echo "page T $(sed 's/\x1b\[[0-9;]*m//g' $D/page_t.rough.log | rg -m1 ' Tests ') | $(cat $D/page_t.rough.log.capdone)" >> $P
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/trial.done
