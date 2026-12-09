# $1 = label (mxbefore on the row's commit, mxafter on the mend's): stills of seed 2 at tick 16,102 (ante cut in, the
# largest drop of whole-man builds in a draw, 60 to 44) and tick 40,062 (shuffle cut in), 1280x720, rough and film.
cd /home/user/workspace/VR-Poker
for T in 16102 40062; do node /tmp/zz/px_still.mjs $1 $T 2 1280x720 rough,film > /tmp/m385.$1.$T.log 2>&1; echo "EXIT=$?" >> /tmp/m385.$1.$T.log; done
touch /tmp/m385.$1.done
