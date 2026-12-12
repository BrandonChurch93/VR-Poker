#!/bin/bash
# SCRATCH c165_chain.sh <label> <film glb> lay  -- B6814 (c): ONE film page draw on bcbbbe7c of the film file named, with the
# scratch copy of my test laid from /tmp/lay (it must stand: the third word must be "lay"). No make. One process at a time.
# It is t17_chain.sh with three things added, none taken off: the wall bound of B6814 (c) (800 s: the watcher ends the draw
# from outside and writes <label>.wall), a memory stop (under 1,600 MB free: <label>.memfloor), and the memory start gate
# at 1,640 MB (t17 had 1,500). The disk numbers stand as in t17: it starts only at 3,250 MB free or over; under 3,050 MB
# the watcher writes <label>.floor and ends the draw at once. The watcher reads each second and keeps the lowest free disk
# and the lowest free memory with their clocks. The draw itself is /tmp/don/cap.sh as it stands (onec.sh in /tmp/wtJ:
# checkout of the commit, the lay, the run, the tree put back at 4afd7ee6).
N=$1; GF=$2; D=/tmp/l99; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/$N.done $D/$N.wstop $D/$N.floor $D/$N.wall $D/$N.memfloor $D/$N.lowest $D/$N.lowmem $D/$N.shmhigh; : > $D/$N.prog
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }; SH(){ df -m /dev/shm | awk 'NR==2{print $3}'; }
P(){ echo "$1 $(CK) memory $(MF) disk $(DF)" >> $D/$N.prog; }
[ "$3" = "lay" ] && [ -s /tmp/lay/tests/world.donnie.mouthpage.test.ts ] || { P "STOPPED: no lay"; echo stop > $D/$N.done; exit 1; }
[ -s $GF ] || { P "STOPPED: no film file"; echo stop > $D/$N.done; exit 1; }
[ $(MF) -ge 1640 ] && [ $(DF) -ge 3250 ] || { P "STOPPED under a start gate"; echo stop > $D/$N.done; exit 1; }
T0=$(date +%s)
KILL(){ pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; }
( m=999999; mm=999999; n=0; hs=-1; while [ ! -e $D/$N.wstop ]; do d=$(DF); f=$(MF); n=$((n+1)); [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/$N.lowest; }; [ "$f" -lt "$mm" ] && { mm=$f; echo "$mm MB at $(CK)" > $D/$N.lowmem; }; s=$(SH); [ -n "$s" ] && [ "$s" -gt "$hs" ] && { hs=$s; echo "$hs MB used at $(CK)" > $D/$N.shmhigh; }; echo $n > $D/$N.reads
    if [ "$d" -lt 3050 ]; then echo "UNDER THE DISK FLOOR: $d MB at $(CK)" > $D/$N.floor; KILL; break; fi
    if [ "$f" -lt 1600 ]; then echo "UNDER THE MEMORY STOP: $f MB at $(CK)" > $D/$N.memfloor; KILL; break; fi
    if [ $(( $(date +%s) - T0 )) -gt 800 ]; then echo "PAST THE WALL BOUND of 800 s at $(CK)" > $D/$N.wall; KILL; break; fi
    sleep 1; done ) &
P "before the film page draw, film $(sha256sum $GF | cut -c1-8), lay $(sha256sum /tmp/lay/tests/world.donnie.mouthpage.test.ts | cut -c1-12)"
ENVV="npm_config_logs_max=1000 DONNIE_MOUTHPAGE_FILM=$GF" bash /tmp/don/cap.sh $C $D/page_$N.film.log tests/world.donnie.mouthpage -t "rough, the hold"
P "page film: $(cat $D/page_$N.film.log.capdone 2>/dev/null) $(ls $D/page_$N.film.log.stall 2>/dev/null) $(cat $D/$N.floor $D/$N.wall $D/$N.memfloor 2>/dev/null)"
touch $D/$N.wstop; wait
P "the watcher: lowest free disk $(cat $D/$N.lowest), lowest free memory $(cat $D/$N.lowmem), highest use of /dev/shm $(cat $D/$N.shmhigh 2>/dev/null), $(cat $D/$N.reads) reads, wall $(( $(date +%s) - T0 )) s"
echo "ALL $(CK)" > $D/$N.done
