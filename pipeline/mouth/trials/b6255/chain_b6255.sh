#!/bin/bash
# chain_b6255.sh <make|read> (B6255 (3) as B6258 (4) leaves it; WORDS_b6255.md and WORDS_b6255_3.md pushed first). One stage a call, one process at a
# time, every write in shared memory. make: today's pair read out of the scratch clone's object store (by blob, nothing fetched), then the ONE make by
# lift_row.py. read: the record's tool, roughrows.py and glbsame.py on today's pair (the control of the readers) and on the make; the film file's bytes.
# No draw, no page, no test run. A failed stage stops; no second make. Guard: root 500 MB, /dev/shm 900 MB, memory 1,500 MB, load 4.
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials/b6255; O=/dev/shm/mi/b6255; C=/dev/shm/c79; export TMPDIR=/dev/shm/mi/tmp GIT_NO_LAZY_FETCH=1 PYTHONDONTWRITEBYTECODE=1; mkdir -p $O $TMPDIR
TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; RB=f7e0655d1d6983b9ea745dc621edba57651bef6f; FB=b069756197ec8d64b9c097c6580904c717657c3b; 
RS=b59581fc; FS=a461f884fc73ff3e; RF=public/assets/men/sal-head.rough.glb; FF=public/assets/men/sal-head.film.glb
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 500 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (the guard)"; exit 7; }; }
sha() { sha256sum "$1" | cut -c1-64; }
case "$1" in
make) [ -e $O/made/sal-head.rough.glb ] && { echo "STOPPED: a make is there already; ONE make"; exit 6; }; chk "the ONE make"; mkdir -p $O/today $O/made
  git -C $C cat-file blob $RB > $O/today/sal-head.rough.glb || { echo "STOPPED: the clone's store does not hold $RB"; exit 3; }; git -C $C cat-file blob $FB > $O/today/sal-head.film.glb || { echo "STOPPED: the clone's store does not hold $FB"; exit 3; }
  echo "today's rough: $(stat -c %s $O/today/sal-head.rough.glb) B, sha256 $(sha $O/today/sal-head.rough.glb) (asked $RS...); today's film: $(stat -c %s $O/today/sal-head.film.glb) B, sha256 $(sha $O/today/sal-head.film.glb) (asked $FS...)"
  case "$(sha $O/today/sal-head.rough.glb)" in $RS*) ;; *) echo "STOPPED: not today's rough"; exit 4;; esac; case "$(sha $O/today/sal-head.film.glb)" in $FS*) ;; *) echo "STOPPED: not today's film"; exit 4;; esac
  cp $O/today/sal-head.film.glb $O/made/sal-head.film.glb
  python3 -B $T/lift_row.py $O/today/sal-head.rough.glb $O/made/sal-head.rough.glb --shape sal_laughLowerRow --pitchDeg 9.0 --from 35.0 --to 39.0 || { echo "STOPPED: the make failed; no second make"; rm -f $O/made/sal-head.rough.glb; exit 5; }
  echo "the make: $(stat -c %s $O/made/sal-head.rough.glb) B, sha256 $(sha $O/made/sal-head.rough.glb), git blob $(git hash-object $O/made/sal-head.rough.glb | cut -c1-8); in shared memory alone";;
read) [ -e $O/made/sal-head.rough.glb ] || { echo "STOPPED: no make"; exit 2; }
  for k in today made; do chk "the record's tool on the $k pair (no draw)"; python3 -B $C/pipeline/mouth/laugh_strip.py $O/$k $O/laughstrip.$k.json > $O/laughstrip.$k.txt 2>&1 || { echo "STOPPED: laugh_strip.py failed on $k"; tail -3 $O/laughstrip.$k.txt | cut -c1-300; exit 5; }
    echo "laugh_strip.py, the $k pair:"; sed 's/^/   /' $O/laughstrip.$k.txt | cut -c1-260
    python3 -B -c "
import json; r = json.load(open('$O/laughstrip.$k.json'))
for t in ('rough', 'film'):
    for v in ('level', 'seat'):
        x = r['tiers'][t]['views'][v]; print(f\"   $k {t} {v}: sha256 {r['tiers'][t]['sha256'][:8]}; width {x['widthShare']:.3f} ({x['stripColumns']} of {x['upperColumns']}); greatest {x['greatestMm']:.2f} of {x['upperGreatestMm']:.2f} mm = {x['greatestShare']:.3f}; median share {x['medianShare']:.3f}\")
"; done
  for k in today made; do chk "roughrows.py on the $k rough (the least room; no draw)"; python3 -B $R/pipeline/mouth/trials/b4038/roughrows.py $O/$k/sal-head.rough.glb $C/pipeline/mouth --raise 0 > $O/roughrows.$k.txt 2>&1 || { echo "STOPPED: roughrows.py failed on $k"; tail -3 $O/roughrows.$k.txt | cut -c1-300; exit 5; }
    echo "roughrows.py, the $k rough:"; grep -E "^== |^the lower strip seen|stopped at their top|^  d 0.00" $O/roughrows.$k.txt | sed 's/^/   /' | cut -c1-330; done
  chk "glbsame.py, today's rough against the make"; python3 -B $R/pipeline/mouth/trials/b4038/glbsame.py $O/today/sal-head.rough.glb $O/made/sal-head.rough.glb --stiff sal_laughLowerRow > $O/glbsame.txt 2>&1 || { echo "STOPPED: glbsame.py failed"; tail -3 $O/glbsame.txt | cut -c1-300; exit 5; }
  echo "glbsame.py:"; sed 's/^/   /' $O/glbsame.txt | cut -c1-330 | head -40
  echo "(M6) the film file: today's $(stat -c %s $O/today/sal-head.film.glb) B, sha256 $(sha $O/today/sal-head.film.glb); beside the make $(stat -c %s $O/made/sal-head.film.glb) B, sha256 $(sha $O/made/sal-head.film.glb); the same bytes: $(cmp -s $O/today/sal-head.film.glb $O/made/sal-head.film.glb && echo yes || echo NO)";;
*) echo "no such stage"; exit 1;;
esac
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end of stage $1: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
