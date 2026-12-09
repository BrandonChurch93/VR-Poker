#!/bin/bash
# SCRATCH read3.sh <the light's commit> <tag> (B5458 (3): the ONE read of his last value, as read3.sh read 1.750, with the rough page rows after): a READ, no build. R = the scratch read tree bcbbbe7ce with the light's two files of 5fe32f364 (film lip knee p 1.750, rough stays 2.200)
# (src/world/lights.ts 3 lines in and 2 out, pipeline/look/film-lab-record.json one line, against bcbbbe7ce's own), pushed to a scratch branch, named to no one.
# Then, each under cap.sh (wall cap 1,200 s, ONE print on a stall): the film page rows of tests/world.donnie.mouthpage, and the light's own r255 file (run by its owner's ask and B5368 (4)(a)).
B=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=$1; TAG=$2; D=/tmp/s103; [ -n "$L" ] && [ -n "$TAG" ] || exit 1; git -C /home/user/workspace/vr-poker cat-file -e $L^{commit} || { echo NOCOMMIT > $D/read3.done; exit 1; }; P=$D/read3.prog; rm -f $D/read3.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ] || { echo "approved differs" > $D/read3.done; exit 1; }; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved $n" > $D/read3.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(T) memory $M disk $F approved OK $n" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/read3.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/read3.done; exit 1; }
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
export GIT_INDEX_FILE=$D/idx.r3; rm -f $GIT_INDEX_FILE; git read-tree $B
for f in src/world/lights.ts pipeline/look/film-lab-record.json; do git update-index --cacheinfo 100644,$(git rev-parse $L:$f),$f; done; TR=$(git write-tree); unset GIT_INDEX_FILE
R=$(printf 'SCRATCH read: the scratch read tree bcbbbe7ce with the two files of the light trial %s (%s)\n\nsrc/world/lights.ts and pipeline/look/film-lab-record.json are byte for byte those of %s\n(the world light builder trial, not mine). Nothing else changes.\nA read of the page rows and of the r255 rows, by B5458 (3). Named to no one, not offered, NOT TO LAY.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$(echo $L | cut -c1-9)" "$TAG" "$L" | git commit-tree $TR -p $B); echo $R > $D/r3.commit
echo "R $R parent $(git rev-parse --short=9 $R^) files $(git diff --no-renames --name-only $B $R | tr '\n' ' ')" >> $P
git push origin $R:refs/heads/scratch/mouth_builder_second-b5458-read-lipknee-$TAG 2>&1 | tail -1 >> $P
ENVV="X=1" bash /tmp/don/cap.sh $R $D/page_film3.log tests/world.donnie.mouthpage -t "film"
echo "page film: $(rg -m1 ' Tests ' $D/page_film3.log) | $(cat $D/page_film3.log.capdone) $(T)" >> $P
[ -e $D/page_film3.log.stall ] && { echo "STALL on the film page rows: ONE print in page_film.log.stall; stopped $(T)" > $D/read3.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "before r255: memory $M disk $F" >> $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo "STOPPED before r255" > $D/read3.done; exit 1; }
ENVV="X=1" bash /tmp/don/cap.sh $R $D/r255_3.log tests/world.donnie.laugh-lip-r255.browser.test.ts
echo "r255: $(rg -m1 ' Tests ' $D/r255_3.log) | $(cat $D/r255_3.log.capdone) $(T)" >> $P
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "before rough page: memory $M disk $F" >> $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo "STOPPED before rough" > $D/read3.done; exit 1; }
ENVV="X=1" bash /tmp/don/cap.sh $R $D/page_rough3.log tests/world.donnie.mouthpage -t "rough"
echo "page rough: $(rg -m1 ' Tests ' $D/page_rough3.log) | $(cat $D/page_rough3.log.capdone) $(T)" >> $P
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/read3.done
