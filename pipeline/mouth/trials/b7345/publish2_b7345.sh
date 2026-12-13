#!/usr/bin/env bash
# publish2_b7345.sh (B7345 (5)). publish_b7345.sh STOPPED, exit 4: the scratch clone holds no tip of stills/mouth1. The same steps by the WORK repo's store, which holds it (hand read: cat-file -e); its own index file under /dev/shm, no work tree or branch of mine touched, no fetch:
# b7325's two film stills (the control and the painted) onto branch stills/mouth1, its tip as the parent. Run ONCE.
set -u; C=/home/user/workspace/VR-Poker; S=/dev/shm/mi/b7345; D=/dev/shm/mi/b7325/draw; export GIT_NO_LAZY_FETCH=1 TMPDIR=/dev/shm/mi/tmp; TR='Co-authored-by: Perplexity <noreply@perplexity.ai>'; mkdir -p $S
PARENT=$(git -C $C ls-remote origin refs/heads/stills/mouth1 | cut -f1); [ -n "$PARENT" ] || { echo "STOPPED: no branch stills/mouth1"; exit 4; }
git -C $C cat-file -e $PARENT^{commit} 2>/dev/null || { echo "STOPPED: the clone's store does not hold the branch's tip $PARENT; no fetch is made"; exit 4; }
F1=$D/film_f46_c1_seat.plain.png; F2=$D/film_f46_c1_seat.parts.png; P1=stills/mouth1/b7325/film_f46_c1_seat.control.png; P2=stills/mouth1/b7325/film_f46_c1_seat.parts_flat.png
[ "$(sha256sum $F1 | cut -c1-16)" = cf80c7d9a17622e5 ] && [ "$(sha256sum $F2 | cut -c1-16)" = e2b9494865c4ef39 ] || { echo "STOPPED: a still's bytes are not the paper's"; exit 3; }
export GIT_INDEX_FILE=$S/index_stills2; [ -e $GIT_INDEX_FILE ] && { echo "STOPPED: run already"; exit 6; }
git -C $C read-tree $PARENT && b1=$(git -C $C hash-object -w $F1) && b2=$(git -C $C hash-object -w $F2) && git -C $C update-index --add --cacheinfo 100644,$b1,$P1 && git -C $C update-index --add --cacheinfo 100644,$b2,$P2 \
  && t=$(git -C $C write-tree --missing-ok) && c=$(printf 'b7345: the two film stills of b7325 (the control; the eight parts in flat colours), for the lead to view; no reader\n\n%s\n' "$TR" | git -C $C commit-tree $t -p $PARENT) \
  && git -C $C -c gc.auto=0 push -q origin $c:refs/heads/stills/mouth1 || { echo "STOPPED: a step failed"; exit 5; }
echo "the commit $c on stills/mouth1 (parent $PARENT); $P1 blob $b1 sha256 $(sha256sum $F1 | cut -c1-64) $(stat -c %s $F1) B; $P2 blob $b2 sha256 $(sha256sum $F2 | cut -c1-64) $(stat -c %s $F2) B; the remote's tip now $(git -C $C ls-remote origin refs/heads/stills/mouth1 | cut -f1)"
