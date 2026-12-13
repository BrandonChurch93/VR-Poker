#!/bin/bash
# c301_make.sh <print limit>: B7421 (2). By sed alone it makes
#   /tmp/l99/c301.gen.mjs from c229.gen.mjs (my page tool as pushed): /tmp/wtJ becomes /tmp/t073 in its two lines, nothing else;
#   /tmp/l99/c301.sh from c296.sh: the made tool's name and sha file, its own print's name, the watcher's wall 325 s (the lead's bound),
#   cd into /tmp/t073, NO checkout before and none after (the run tree /tmp/wtJ is not touched), one more check before the start
#   (the thin tree's film head is db9ba1f1825a), the first line's words.
# It starts nothing, deletes nothing, overwrites nothing.
L=${1:?print limit}; D=/tmp/l99
for f in c301.sh c301.gen.mjs c301.gen.sha; do [ -e $D/$f ] && { echo "c301_make.sh: $D/$f stands; nothing made."; exit 3; }; done
sed 's#/tmp/wtJ#/tmp/t073#g' $D/c229.gen.mjs > $D/c301.gen.mjs
sha256sum $D/c301.gen.mjs | cut -c1-12 > $D/c301.gen.sha
sed -e 's#G=\$D/c229\.gen\.mjs#G=$D/c301.gen.mjs#' \
    -e 's#\$D/c229\.gen\.sha#$D/c301.gen.sha#' \
    -e "s#c229\.gen\.mjs'#c229.gen.mjs|c301.gen.mjs'#" \
    -e 's#O=\$D/c296\.\$N\.full\.txt#O=$D/c301.$N.full.txt#' \
    -e 's#^ cd /tmp/wtJ$# cd /tmp/t073#' \
    -e 's#if timeout 120 git checkout -q --detach \$C; then#if [ -s /tmp/t073/vite.config.ts ]; then#' \
    -e 's#tree \$(git rev-parse HEAD) donnie#tree thin-07307998 donnie#' \
    -e 's#timeout 120 git checkout -q --detach 4afd7ee6e; echo "the run tree put back by checkout: rc \$?"#echo "the run tree was not touched: no checkout in this start"#' \
    -e 's#-gt 300 \]#-gt 325 ]#' -e 's#WALL BOUND of 300 s#WALL BOUND of 325 s#' \
    -e 's#^echo "c296, one process of the one start of B7368 (5)#echo "c301 (made from c296.sh by c301_make.sh), THE ONE START of B7421 (2) in the thin tree /tmp/t073 of 07307998 (copies; node_modules a link to /tmp/wt26/node_modules)#' \
    -e '/the head handed in is not \$SH"$/a [ "$(sha256sum /tmp/t073/public/assets/men/donnie-head.film.glb 2>/dev/null | cut -c1-12)" = db9ba1f1825a ] || F="$F; the thin tree film head is not db9ba1f1825a"' \
    $D/c296.sh > $D/c301.sh
{
echo "c301_make.sh: c301.gen.mjs $(sha256sum $D/c301.gen.mjs | cut -c1-12), $(wc -l < $D/c301.gen.mjs) lines; lines not as c229.gen.mjs: $(diff $D/c229.gen.mjs $D/c301.gen.mjs | grep -c '^>'); /tmp/wtJ left in it: $(grep -c '/tmp/wtJ' $D/c301.gen.mjs); node --check: $(node --check $D/c301.gen.mjs > /dev/null 2>&1; echo $?)"
echo "c301.sh $(sha256sum $D/c301.sh | cut -c1-12), $(wc -l < $D/c301.sh) lines (c296.sh $(wc -l < $D/c296.sh)); lines not as c296.sh: $(diff $D/c296.sh $D/c301.sh | grep -c '^>'); bash -n: $(bash -n $D/c301.sh; echo $?); git checkout left in it: $(grep -c 'git checkout' $D/c301.sh)"
diff $D/c296.sh $D/c301.sh | grep '^>' | cut -c1-230
} > $D/c301make.full.txt 2>&1
C=$(wc -l < $D/c301make.full.txt); head -n "$L" $D/c301make.full.txt; echo "($(( C > L ? C - L : 0 )) lines left out of $C; limit $L)"
