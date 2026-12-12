#!/bin/bash
# /dev/shm/b7107/b7115_push.sh: the whole still and its cut of B7115 (1) and the facts beside them, to stills/table_builder_twenty in one commit.
cd /home/user/wt || exit 9
D=/dev/shm/b7107
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
tip=$(git ls-remote origin refs/heads/stills/table_builder_twenty </dev/null | cut -f1)
[ -n "$tip" ] || exit 8
git cat-file -e $tip^{commit} 2>/dev/null || git -c gc.auto=0 fetch -q --filter=blob:none origin $tip </dev/null
export GIT_INDEX_FILE=/tmp/idx.stills; rm -f /tmp/idx.stills; git read-tree $tip || exit 7
add() { b=$(git hash-object -w "$1"); git update-index --add --cacheinfo 100644,$b,stills/table_builder_twenty/$2; echo "$2 $(stat -c %s "$1") bytes sha256 $(sha256sum "$1" | cut -c1-64)"; }
for n in film.jpg film.x800y250.3x.jpg; do
  add $D/pay.tick38876.0743e0b4.$n b7115.seat/pay.tick38876.0743e0b4.$n
  add $D/pay.tick38876.0743e0b4.$n.record.json b7115.seat/pay.tick38876.0743e0b4.$n.record.json
done
add $D/pay.tick38876.0743e0b4.film.png.record.json b7115.seat.facts/pay.tick38876.0743e0b4.film.png.record.json
add $D/pay.tick38876.0743e0b4.film.png.camera.json b7115.seat.facts/pay.tick38876.0743e0b4.film.png.camera.json
add $D/pay.tick38876.0743e0b4.take.json b7115.seat.facts/pay.tick38876.0743e0b4.take.json
add $D/d.0743e0b4.out.txt b7115.seat.facts/d.0743e0b4.out.txt
add $D/d.0743e0b4.first.out.txt b7115.seat.facts/d.0743e0b4.first.out.txt
add $D/t.0743e0b4.out.txt b7115.seat.facts/t.0743e0b4.out.txt
for f in t2.sh d2.sh still-file.hand.mjs zz_paytake.test.ts b7115_push.sh; do add $D/$f b7115.seat.tools/$f.txt; done
tr=$(git write-tree); unset GIT_INDEX_FILE
c=$(git commit-tree $tr -p $tip -m "B7115 (1): Donnie's top up before his call of seed 1987 at tick 38876 on film at 1280 x 720 from the seat's eye, one take drawn on 0743e0b4; the whole still, the box x 800 to 1040, y 250 to 410 at three times the size, and the records, take, prints and tools beside them" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")
git push -q origin $c:refs/heads/stills/table_builder_twenty </dev/null && echo "PUSHED $c over $tip"
