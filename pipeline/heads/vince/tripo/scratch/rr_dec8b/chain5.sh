#!/usr/bin/env bash
# chain5.sh: five pairs drawn alone one after another on the draw tree, each with every row (rows.sh), no gate (lead's B4389 (1), B4411 A; the first mouth's ask of 7:16 PM MT):
#   cf    the chin's line trial on rough alone (scratch/chin_flat.py over pair x, columns 545 to 590)
#   vt66  the first mouth's trial pair as he attached it (copied to the machine, his bytes unchanged), for the lower teeth's row on my still
#   f60, f75, f90   the fold's mend at 0.60, 0.75 and 0.90 of the way (scratch/fold_pair.py side:<share> over pair x)
# A flag /tmp/vh/rr/<name>.drawn after each, /tmp/vh/rr/chain5.done at the end. Nothing may run beside it. Gates go one by one by gate4.sh after.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; R=/tmp/vh/rr; S=$T/scratch/dark_line.onf4a01da7.json
C8=$(git rev-parse HEAD | cut -c1-8); git status --porcelain > $R/chain5.status; rm -f $R/chain5.done
for N in cf vt66 f60 f75 f90; do
  rm -f $R/$N.drawn; rm -rf /dev/shm/vh/pairs/$N
  case $N in
    cf) python3 -B $T/scratch/chin_flat.py /dev/shm/vh/pairs/x /dev/shm/vh/work2/f6613f47/lit_x $S 545,590 /dev/shm/vh/pairs/$N $O/chin_flat.$C8.$N.record.json > $R/$N.tool.log 2>&1 || { echo "tool failed" > $R/$N.drawn; continue; } ;;
    vt66) mkdir -p /dev/shm/vh/pairs/$N; cp /home/user/.perplexity/attachments/386c802ce8524205a65fdfaf8ffb67a2/vince-head.film.glb /home/user/.perplexity/attachments/386c802ce8524205a65fdfaf8ffb67a2/vince-head.rough.glb /dev/shm/vh/pairs/$N/; sha256sum /dev/shm/vh/pairs/$N/*.glb > $R/$N.tool.log ;;
    f*) python3 -B $T/scratch/fold_pair.py /dev/shm/vh/pairs/x $S /dev/shm/vh/pairs/$N side:0.${N#f} $O/fold_pair.$C8.$N.record.json > $R/$N.tool.log 2>&1 || { echo "tool failed" > $R/$N.drawn; continue; } ;;
  esac
  [ $N = vt66 ] || cp /dev/shm/vh/pairs/x/fit_head.json /dev/shm/vh/pairs/$N/
  bash $R/rows.sh $N $C8; date -u +%H:%M:%S > $R/$N.drawn
done
git status --porcelain > $R/chain5.status.end; date -u +%H:%M:%S > $R/chain5.done
