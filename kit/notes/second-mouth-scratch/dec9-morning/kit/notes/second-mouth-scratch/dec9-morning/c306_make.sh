#!/bin/bash
# c306_make.sh <print limit>: B7491 (4). By sed alone it makes
#   /tmp/l99/c306.gen.mjs from c218.gen.mjs (my page tool as it stands, itself not touched): in lines 6 and 7 alone /tmp/wtJ becomes
#     /tmp/t073; no other line. It says how many lines differ and shows them.
#   /tmp/l99/c306.sh from c301.sh: the made tool's name and sha file, its own print's name, NO head handed in (the fourth and fifth
#     words go; in their place the thin tree's own rough head and its sha256 6d6ee6fb1cdd, checked before the start), C218_OUT in
#     place of C229_OUT and C229_FILE, the watcher's wall 338 s (the lead's bound), the kept files rough and film, the log's
#     lines that begin [c218], the first line's words.
#   Then a syntax check of each: bash -n c306.sh; timeout 5 node --check c306.gen.mjs (no vite, no browser, no page; B7491 (4)).
# It starts nothing, deletes nothing, overwrites nothing.
L=${1:?print limit}; D=/tmp/l99
for f in c306.sh c306.gen.mjs c306.gen.sha c306make.full.txt; do [ -e $D/$f ] && { echo "c306_make.sh: $D/$f stands; nothing made."; exit 3; }; done
sed '6,7s#/tmp/wtJ#/tmp/t073#g' $D/c218.gen.mjs > $D/c306.gen.mjs
sha256sum $D/c306.gen.mjs | cut -c1-12 > $D/c306.gen.sha
sed -e 's#G=\$D/c301\.gen\.mjs#G=$D/c306.gen.mjs#' \
    -e 's#\$D/c301\.gen\.sha#$D/c306.gen.sha#g' \
    -e "s#c229\.gen\.mjs|c301\.gen\.mjs'#c229.gen.mjs|c301.gen.mjs|c218.gen.mjs|c306.gen.mjs'#" \
    -e 's#O=\$D/c301\.\$N\.full\.txt#O=$D/c306.$N.full.txt#' \
    -e 's#SC=\${4:?head handed in}; SH=\${5:?its sha256, 12 letters}#SC=/tmp/t073/public/assets/men/donnie-head.rough.glb; SH=6d6ee6fb1cdd#' \
    -e 's#C229_OUT=\$D/\$N C229_FILE=\$SC node \$G#C218_OUT=$D/$N node $G#' \
    -e 's#-gt 325 \]#-gt 338 ]#' -e 's#WALL BOUND of 325 s#WALL BOUND of 338 s#' \
    -e 's#for t in second; do#for t in rough film; do#' \
    -e 's#\[c229\]#[c218]#g' \
    -e 's#^echo "c301 (made from c296\.sh by c301_make\.sh), THE ONE START of B7421 (2) in the thin tree#echo "c306 (made from c301.sh by c306_make.sh), THE ONE START of B7491 (4) in the thin tree#' \
    -e 's#the head handed in (\$SH), the page as it stands, my tool that reads the page at the hold on the film tier, the head handed in alone, no light switched, handed to the page, label#the own heads of the thin tree and no head handed in (rough $SH), the page as it stands, my tool that reads the page at the hold on the rough tier and then the film tier, no light switched, label#' \
    -e 's#the head handed in is not \$SH"#the thin tree rough head is not $SH"#' \
    -e 's#the file handed in \$(sha256sum \$SC#the thin tree rough head $(sha256sum $SC#' \
    -e '1a # c306.sh: made from c301.sh by c306_make.sh (B7491 (4)). c306.sh <print limit> <label> <file of npm log names>. The rough tier, then the film tier, on the own heads of the thin tree /tmp/t073, none handed in; wall 338 s. The comment lines below are those of c301.sh.' \
    $D/c301.sh > $D/c306.sh
{
echo "c306_make.sh: c306.gen.mjs $(sha256sum $D/c306.gen.mjs | cut -c1-12), $(wc -l < $D/c306.gen.mjs) lines (c218.gen.mjs $(sha256sum $D/c218.gen.mjs | cut -c1-12), $(wc -l < $D/c218.gen.mjs) lines); lines not as c218.gen.mjs: $(diff $D/c218.gen.mjs $D/c306.gen.mjs | grep -c '^>'); /tmp/wtJ left in it: $(grep -c '/tmp/wtJ' $D/c306.gen.mjs)"
echo "   the diff's own line numbers: $(diff $D/c218.gen.mjs $D/c306.gen.mjs | grep -E '^[0-9]' | tr '\n' ' ')"
diff $D/c218.gen.mjs $D/c306.gen.mjs | grep '^[<>]' | cut -c1-160 | sed 's/^/   /'
echo "   syntax check, timeout 5 node --check c306.gen.mjs: rc $(timeout 5 node --check $D/c306.gen.mjs > /dev/null 2>&1; echo $?)"
echo "c306.sh $(sha256sum $D/c306.sh | cut -c1-12), $(wc -l < $D/c306.sh) lines (c301.sh $(sha256sum $D/c301.sh | cut -c1-12), $(wc -l < $D/c301.sh)); lines not as c301.sh: $(diff $D/c301.sh $D/c306.sh | grep -c '^>'); bash -n: $(bash -n $D/c306.sh; echo $?); lines that still say C229 or handed in, comments apart: $(grep -v '^#' $D/c306.sh | grep -c -E 'C229|handed in\b')"
diff $D/c301.sh $D/c306.sh | grep '^>' | cut -c1-230 | sed 's/^/   /'
} > $D/c306make.full.txt 2>&1
C=$(wc -l < $D/c306make.full.txt); head -n "$L" $D/c306make.full.txt; echo "($(( C > L ? C - L : 0 )) lines left out of $C; limit $L)"
