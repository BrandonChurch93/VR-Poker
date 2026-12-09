#!/bin/bash
# drawRp.sh: B5244 (4), trial VT90Rp: the ONE draw, film alone, the laugh's peak at 13.3 and 26.3 degrees from the seat, of the made film file, by
# vparts.sh's own command (proofP.mjs on the scratch tree /tmp/wt231, the tree VT90L's and VT90R's stills were drawn on) with the stills written to
# /dev/shm (B5222: "write draws to /dev/shm"). The tree's frozen copy of the site, which tools/lib/frozen.mjs makes under <tree>/out/work/site and takes
# away at its end, is sent to /dev/shm too: the empty folder /tmp/wt231/out/work/site is a link to /dev/shm/mi/site231 for the run and a folder again
# after it. 900 MB or more free in /dev/shm and 250 MB or more on root before it, or it stops.
V=/dev/shm/mi/v79; O=$V/stills/vt90Rp; G=$V/VT90Rp/vince-head.film.glb; rm -f $V/drawRp.done; export TMPDIR=/dev/shm/mi/tmp; mkdir -p $O /dev/shm/mi/site231 $TMPDIR
R=$(df -m / | awk 'NR==2{print $4}'); S=$(df -m /dev/shm | awk 'NR==2{print $4}'); echo "before draw: root $R MB, /dev/shm $S MB, load $(cut -d' ' -f1 /proc/loadavg), mem $(free -m | awk 'NR==2{print $7}') MB, $(date +%T); film $(sha256sum $G | cut -c1-16)"
if [ "$S" -lt 900 ] || [ "$R" -lt 250 ]; then echo "under 900 MB in /dev/shm or under 250 MB on root: no draw"; echo stopped > $V/drawRp.done; exit 1; fi
W=/tmp/wt231/out/work/site
if [ -d $W ] && [ ! -L $W ] && [ -z "$(ls -A $W)" ]; then rmdir $W && ln -s /dev/shm/mi/site231 $W && echo "site copy: $W -> $(readlink $W)"; else echo "site copy: $W is not an empty folder; left as it is: $(ls -ld $W)"; fi
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt231 && node pipeline/mouth/proofP.mjs --man Vince --tiers film --views seat6,seat --faces laugh --line C6.21 --preset hand.before-draw --head $G --nocaptions --parts --out $O > $O/log.film.txt 2>&1 || echo FAILED draw vt90Rp film"
if [ -L $W ]; then rm $W && mkdir $W && echo "site copy: $W a folder again: $(ls -ld $W | cut -c1-10), left in /dev/shm/mi/site231: $(ls -A /dev/shm/mi/site231 | wc -l) entries"; fi
ls -la $O | tail -n +2 | awk '{print $5, $9}' | tr '\n' ';'; echo
echo "after: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, $(date +%T)"; echo done > $V/drawRp.done
