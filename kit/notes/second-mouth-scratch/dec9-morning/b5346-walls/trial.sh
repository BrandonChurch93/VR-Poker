#!/bin/bash
# SCRATCH trial.sh (B5346 (4), named in report 179): ONE trial, ONE thing: the tool's new knob oneLight.<tier>.walls, set for Donnie's rough alone
# {"1": {"from": 0.6, "to": 0.9, "share": 0.75}}; oneLight.rough.parts."1" stays 0.25. Base: the scratch tree bcbbbe7ce.
# Steps: S0 (base + the tool's lines, knob absent) built: bytes must stay; S (S0 + the fit's block) built; T (S + made files) pushed to a scratch branch;
# the mouth rows on T (unit), the rough page rows on T under cap.sh (the base's were read at 1:58 PM by the same command), the columns' print on T. Nothing named, nothing laid.
B=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s99; P=$D/trial.prog; rm -f $D/trial.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ] || { echo "approved differs" > $D/trial.done; exit 1; }; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved $n" > $D/trial.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(T) memory $M disk $F base $B approved OK $n" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/trial.done; exit 1; }
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
export GIT_INDEX_FILE=$D/idx.s0; rm -f $GIT_INDEX_FILE; git read-tree $B; git update-index --cacheinfo 100644,$(git hash-object -w $D/fit_mouth.py),pipeline/mouth/fit_mouth.py; TR=$(git write-tree); unset GIT_INDEX_FILE
S0=$(printf 'SCRATCH trial, TOOL alone: the knob oneLight.<tier>.walls in pipeline/mouth/fit_mouth.py over bcbbbe7ce, set for no one\n\nA point of the named part whose own normal lies `from` or more across the head is turned further toward the one light,\nfrom the part own share at `from` to `share` at `to`. Absent, nothing changes. No fit names it here. No made file.\nNamed to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $TR -p $B); echo $S0 > $D/s0.commit; echo "S0 $S0 files $(git diff --no-renames --name-only $B $S0 | tr '\n' ' ')" >> $P
git push origin $S0:refs/heads/scratch/mouth_builder_second-trial-onelight-walls 2>&1 | tail -1 >> $P
bash $D/build.sh $S0 s0 > $D/build.s0.run.out 2>&1; sed 's/^/ s0: /' $D/build.s0.prog | cut -c1-240 >> $P; cat $D/build.s0.done >> $P
rg -q "after: film 1b847a62d9b9b9ce50b893218debac781aaa76a0521e8597c22513367f866e17 rough 695d329a66214251ee7bea1022577c12644bd7ce55bb0608359d02f200631653" $D/build.s0.prog && echo "BAR 2 first half: with the knob absent both files keep their bytes" >> $P || { echo "BAR 2 NOT MET: with the knob absent the bytes change; stopped $(T)" >> $P; echo "STOPPED at S0 $(T)" > $D/trial.done; exit 1; }
export GIT_INDEX_FILE=$D/idx.s; rm -f $GIT_INDEX_FILE; git read-tree $S0; git update-index --cacheinfo 100644,$(git hash-object -w $D/fit.after.json),pipeline/mouth/fit/donnie.json; TR=$(git write-tree); unset GIT_INDEX_FILE
S=$(printf 'SCRATCH trial, source alone: oneLight.rough.walls for Donnie over the tool commit, before the tool runs\n\nONE block of pipeline/mouth/fit/donnie.json: oneLight.rough.walls {"1": {"from": 0.6, "to": 0.9, "share": 0.75}}. No made file.\nNamed to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $TR -p $S0); echo $S > $D/s.commit; echo "S $S files $(git diff --no-renames --name-only $S0 $S | tr '\n' ' ')" >> $P
bash $D/build.sh $S s > $D/build.s.run.out 2>&1; sed 's/^/ s: /' $D/build.s.prog | cut -c1-240 >> $P; cat $D/build.s.done >> $P
[ -s $D/made.s/public/assets/men/donnie-head.rough.glb ] || { echo "NO MADE ROUGH $(T)" > $D/trial.done; git push origin $S:refs/heads/scratch/mouth_builder_second-trial-onelight-walls 2>&1 | tail -1 >> $P; exit 1; }
export GIT_INDEX_FILE=$D/idx.t; rm -f $GIT_INDEX_FILE; git read-tree $S
for f in $(cd $D/made.s && find . -type f | sed 's|^\./||'); do h=$(git hash-object -w $D/made.s/$f); git update-index --cacheinfo 100644,$h,$f; done; TR=$(git write-tree); unset GIT_INDEX_FILE
C=$(printf 'SCRATCH trial: oneLight.rough.walls for Donnie over bcbbbe7ce, with the files the tool makes\n\nONE thing changed: on rough, the points of his teeth (part 1) whose own normal lies 0.6 or more across the head are\nturned further toward the one light, from 0.25 at 0.6 to 0.75 at 0.9. oneLight.rough.parts.1 stays 0.25.\nMade by pipeline/mouth/build.sh and bytes_record.py over the pair of 708fd2123.\nrough %s\nfilm %s\nA trial for the rough row of the columns lit under 0.25 of the median. Named to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$(sha256sum $D/made.s/public/assets/men/donnie-head.rough.glb | cut -c1-64)" "$(git cat-file -p $TR:public/assets/men/donnie-head.film.glb | sha256sum | cut -c1-64)" | git commit-tree $TR -p $S)
echo $C > $D/t.commit; echo "T $C parent $(git rev-parse --short=9 $C^) files $(git diff --no-renames --name-only $B $C | tr '\n' ' ')" >> $P
git push origin $C:refs/heads/scratch/mouth_builder_second-trial-onelight-walls 2>&1 | tail -1 >> $P
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/trial.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "rows: tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $P
timeout 900 npx vitest run --project unit tests/scene.donnie.mouth-*.test.ts tests/pipeline.mouth.shapenormals.test.ts --reporter=default --reporter=json --outputFile.json=$D/t.rows.json 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/t.rows.out
echo "rows: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/t.rows.out) $(rg -m1 'Duration' $D/t.rows.out | cut -c1-30) $(T)" >> $P
back; echo ROWSDONE > $D/rows.done
ENVV="X=1" bash /tmp/don/cap.sh $C $D/page_t.rough.log tests/world.donnie.mouthpage -t "rough"
echo "page T $(sed 's/\x1b\[[0-9;]*m//g' $D/page_t.rough.log | rg -m1 ' Tests ') | $(cat $D/page_t.rough.log.capdone)" >> $P
[ -e $D/page_t.rough.log.stall ] && echo "STALL on the trial's page rows: ONE print in page_t.rough.log.stall" >> $P
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/trial.done
