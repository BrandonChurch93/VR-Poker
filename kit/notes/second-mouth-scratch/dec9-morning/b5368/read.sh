#!/bin/bash
# SCRATCH read.sh (B5368 (4)(a), the light's ask of 2:24 PM): a READ, no build. R = the scratch read tree bcbbbe7ce with the light's two files of b0600f328
# (src/world/lights.ts, pipeline/look/film-lab-record.json; each one line off bcbbbe7ce's own), pushed to a scratch branch, named to no one.
# Then, each under cap.sh (wall cap 1,200 s, ONE print on a stall): the film page rows of tests/world.donnie.mouthpage, and the light's own r255 file (run by its owner's ask and B5368 (4)(a)).
B=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=b0600f32814766e73b1cd8e4582cfff0dafb86ae; D=/tmp/s100; P=$D/read.prog; rm -f $D/read.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ] || { echo "approved differs" > $D/read.done; exit 1; }; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved $n" > $D/read.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(T) memory $M disk $F approved OK $n" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/read.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/read.done; exit 1; }
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
export GIT_INDEX_FILE=$D/idx.r; rm -f $GIT_INDEX_FILE; git read-tree $B
for f in src/world/lights.ts pipeline/look/film-lab-record.json; do git update-index --cacheinfo 100644,$(git rev-parse $L:$f),$f; done; TR=$(git write-tree); unset GIT_INDEX_FILE
R=$(printf 'SCRATCH read: the scratch read tree bcbbbe7ce with the two files of the light trial b0600f328 (lip knee p 2.200 to 2.000)\n\nsrc/world/lights.ts and pipeline/look/film-lab-record.json are byte for byte those of b0600f32814766e73b1cd8e4582cfff0dafb86ae\n(the world light builder trial, not mine); each differs from bcbbbe7ce by one line. Nothing else changes.\nA read of the film page rows and of the r255 rows, by B5368 (4)(a). Named to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $TR -p $B); echo $R > $D/r.commit
echo "R $R parent $(git rev-parse --short=9 $R^) files $(git diff --no-renames --name-only $B $R | tr '\n' ' ')" >> $P
git push origin $R:refs/heads/scratch/mouth_builder_second-b5368-read-lipknee 2>&1 | tail -1 >> $P
ENVV="X=1" bash /tmp/don/cap.sh $R $D/page_film.log tests/world.donnie.mouthpage -t "film"
echo "page film: $(rg -m1 ' Tests ' $D/page_film.log) | $(cat $D/page_film.log.capdone) $(T)" >> $P
[ -e $D/page_film.log.stall ] && { echo "STALL on the film page rows: ONE print in page_film.log.stall; stopped $(T)" > $D/read.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "before r255: memory $M disk $F" >> $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo "STOPPED before r255" > $D/read.done; exit 1; }
ENVV="X=1" bash /tmp/don/cap.sh $R $D/r255.log tests/world.donnie.laugh-lip-r255.browser.test.ts
echo "r255: $(rg -m1 ' Tests ' $D/r255.log) | $(cat $D/r255.log.capdone) $(T)" >> $P
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/read.done
