#!/bin/bash
# trial_pair_in_a_private_copy_of_the_folder_2.sh (second builder; B4920 (4), B5032 (2)): the first one, with one more
# folder of the view (see RR3 below; a new file, since the first one is read by running jobs). It runs a chain of this folder's own
# readers on a TRIAL pair without changing one file of the repo. Nothing is landed by it and it judges nothing.
#
#     bash trial_pair_in_a_private_copy_of_the_folder.sh K RAW_ROUGH.glb RAW_FILM.glb CHAIN.sh [the chain's words ..]
#
# HOW: the folder pipeline/heads/donnie/tripo as it stands in my clone is copied once to /dev/shm/x/fold.K (the copy is kept
# and used again by the next chain of the same K), and the trial's two raw head files are laid in the COPY as
# donnie-head.rough.glb and donnie-head.film.glb. The chain then runs in a mount view of its own (unshare -rm, then back to my
# own user), in which the copy stands at the folder's path and an empty scratch folder /dev/shm/x/rr.K stands at /tmp/rr. So
# the folder's readers and scripts run as they are written, by their own paths, and write their readings into the COPY; outside
# that view the clone's folder and /tmp/rr are as they were. Inside the view git says the folder's files differ from the
# commit (the pair and every reading read again): the readers' records say so, as they should for a trial.
# GIT_OPTIONAL_LOCKS=0: git inside the view writes nothing to the clone's index. GIT_DISCOVERY_ACROSS_FILESYSTEM=1: the copy lies
# on another disk than the clone, and git inside the view must still find the clone above the folder.
# Before each chain the .sh and .py of the clone's second_builder that the copy does not hold as they stand are copied into
# it (tools written after the copy was made); no json and no head file is copied then.
# RR3: an empty scratch folder /dev/shm/x/rr3.K stands at /dev/shm/rr3 inside the view too (the folder's draw scripts of the
# chin, the lids, the held look, the cards look and the far eye write there by name), so the standing pair's scratch stills
# and dumps in /dev/shm/rr3 are not written over.
# After a chain: python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.K --out ROWS.json (outside).
K=$1; ROUGH=$2; FILM=$3; CHAIN=$4; shift 4
R=/home/user/workspace/VR-Poker; T=$R/pipeline/heads/donnie/tripo; F=/dev/shm/x/fold.$K; RR=/dev/shm/x/rr.$K; RR3=/dev/shm/x/rr3.$K
[ -f "$CHAIN" ] || { echo "no chain $CHAIN"; exit 2; }
if [ ! -d $F ]; then
  [ "$(cd $R && git status --short | wc -l)" = 0 ] || { echo "the clone's tree is not clean: no copy made"; exit 3; }
  mkdir -p $F && cp -a $T/. $F/ && cp "$ROUGH" $F/donnie-head.rough.glb && cp "$FILM" $F/donnie-head.film.glb || exit 4
  { echo "copy of $(cd $R && git rev-parse HEAD) made $(TZ=America/Boise date '+%-I:%M:%S %p') MT"; sha256sum "$ROUGH" "$FILM"; } > $F.made.txt
fi
[ "$(sha256sum < $F/donnie-head.rough.glb)" = "$(sha256sum < "$ROUGH")" ] && [ "$(sha256sum < $F/donnie-head.film.glb)" = "$(sha256sum < "$FILM")" ] || { echo "the copy holds another pair"; exit 5; }
for x in $T/second_builder/*.sh $T/second_builder/*.py; do cmp -s $x $F/second_builder/$(basename $x) || cp $x $F/second_builder/; done   # tools written after the copy was made
mkdir -p $RR $RR3 /dev/shm/rr3; cp "$CHAIN" $RR/_chain.sh
echo "chain $(basename $CHAIN) sha256 $(sha256sum < $CHAIN | cut -c1-16) on $K start $(TZ=America/Boise date '+%-I:%M:%S %p') MT" >> $F.chains.txt
export GIT_OPTIONAL_LOCKS=0 GIT_DISCOVERY_ACROSS_FILESYSTEM=1
unshare -rm bash -c "mount --bind $F $T && mount --bind $RR /tmp/rr && mount --bind $RR3 /dev/shm/rr3 && exec unshare -U --map-user=$(id -u) --map-group=$(id -g) bash /tmp/rr/_chain.sh \"\$@\"" _ "$@"; x=$?
echo "chain $(basename $CHAIN) exit $x end $(TZ=America/Boise date '+%-I:%M:%S %p') MT; clone differs $(cd $R && git status --short | wc -l)" >> $F.chains.txt
exit $x
