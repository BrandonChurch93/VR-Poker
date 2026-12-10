#!/bin/bash
# remake.sh (B5601 (2)): ONE remake of each of the two scratch trials from what the repository holds, into /dev/shm/mi/remake, one at a time, and the
# bytes compared: rough VT95r (27ea6640...) and film VT96f (fa3640d3...). Nothing is taken from /tmp/vtool, /dev/shm/vtool2 or /tmp/vinB:
#   the tool: carried/mouth1/vtool of agent/mouth-inside-carried (tree 930da37f here; the same tree id at 3f4e868c), laid out by git archive;
#             for film, fit_mouth.py with pipeline/mouth/trials/b5288/tongue/tongueTip.patch laid on (it must then read blob 0ed946db);
#   the head pair: public/assets/men/vince-head.{film,rough}.glb as commit 5c7a3ad2 holds them (blobs 72111dd2, b8de1b3f);
#   film's base: carried/mouth1/VT94f/vince-head.film.glb of agent/mouth-inside-carried at 3f4e868c (blob 9b8ada83, sha256 30fd4eeb), read from the
#             scratch clone /dev/shm/c79 (root's own store does not hold that blob and nothing is fetched into root);
#   the recipes and scripts: this branch (b5545/wall/vince.VT95r.json, b5547/vince.VT96f.json, b4213/fitvin5.sh, pipeline/mouth/carry_piece.py).
set -u; R=/home/user/workspace/VR-Poker; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/remake; rm -rf $O; mkdir -p $O/inn $O/toolA $O/toolB; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1"; echo stopped > $O/remake.done; exit 7; }; }
git -C $R archive 930da37f3ca63537a8afaae8f7ff134792986bfe:carried/mouth1/vtool | tar -x -C $O/toolA; cp -r $O/toolA/. $O/toolB/
( cd $O/toolB && patch -s -p1 < $T/b5288/tongue/tongueTip.patch ) || ( cd $O/toolB/pipeline/mouth && patch -s fit_mouth.py < $T/b5288/tongue/tongueTip.patch )
echo "tool A (rough): fit_mouth.py blob $(git -C $R hash-object $O/toolA/pipeline/mouth/fit_mouth.py) (VT95r's: a831966e); tool B (film): $(git -C $R hash-object $O/toolB/pipeline/mouth/fit_mouth.py) (VT96f's: 0ed946db); files $(find $O/toolA -type f | wc -l)"
for t in film rough; do git -C $R cat-file blob 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b:public/assets/men/vince-head.$t.glb > $O/inn/vince-head.$t.glb; echo "the pair, $t: sha256 $(sha256sum $O/inn/vince-head.$t.glb | cut -c1-64), $(stat -c %s $O/inn/vince-head.$t.glb) B"; done
git -C /dev/shm/c79 cat-file blob 9b8ada83ee791161f7186edc1256040ac5eb223d > $O/base.film.glb; echo "film's base: sha256 $(sha256sum $O/base.film.glb | cut -c1-64), $(stat -c %s $O/base.film.glb) B"
[ "$(git -C $R hash-object $O/toolB/pipeline/mouth/fit_mouth.py)" = 0ed946dbd1f8321f93657c066aa29e439105365f ] && [ "$(sha256sum $O/base.film.glb | cut -c1-8)" = 30fd4eeb ] || { echo "STOPPED: the film tool or the base is not what the trial used"; echo inputs > $O/remake.done; exit 8; }
chk "the rough remake (VT95r)"; t0=$(date +%s); VTOOL=$O/toolA bash $T/b4213/fitvin5.sh $O/VT95r $T/b5545/wall/vince.VT95r.json $O/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b rough; echo "the rough fit: $(( $(date +%s) - t0 )) s"
a=$(sha256sum $O/VT95r/vince-head.rough.glb | cut -c1-64); w=27ea664055b077dc6fd47f2cb89b43271f774f7a633f777f565ff87f50c67c29; echo "VT95r remade: $a; the trial in hand: $(sha256sum /dev/shm/mi/vt95/VT95r/vince-head.rough.glb | cut -c1-64): $([ "$a" = $w ] && echo 'THE SAME BYTES' || echo 'NOT THE SAME BYTES')"
chk "the film remake (VT96f)"; t0=$(date +%s); VTOOL=$O/toolB bash $T/b4213/fitvin5.sh $O/VT96f $T/b5547/vince.VT96f.json $O/inn 5c7a3ad2de018f5a61a430ba6a591a2c9ce3bf3b film; echo "the film fit: $(( $(date +%s) - t0 )) s"
python3 $R/pipeline/mouth/carry_piece.py $O/base.film.glb $O/VT96f/vince-head.film.glb $O/made.film.glb $O/made.carry.json | cut -c1-240
a=$(sha256sum $O/made.film.glb | cut -c1-64); w=fa3640d35ffad6bad69c1ea1cb46a6c132ae84a49a195e52fffa5bc3693fc727; echo "VT96f remade: $a; the trial in hand: $(sha256sum /dev/shm/mi/vt96/made/vince-head.film.glb | cut -c1-64): $([ "$a" = $w ] && echo 'THE SAME BYTES' || echo 'NOT THE SAME BYTES')"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo done > $O/remake.done
