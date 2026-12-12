#!/bin/bash
# c238.sh <print limit>  -- B7117 (1): THE ONE READ BY FILE. No make, no start, no page, no checkout, no fetch.
#  It reads (a) my own page tool /tmp/l99/c229.gen.mjs: what it holds of the page (its hook), whether it names a
#  renderer or a shadow, and how the picture is taken; (b) the page's lines at the draw's tree bcbbbe7c, by git grep
#  on that commit in the run tree's store (the run tree's files are not touched): which files under src and config
#  name a shadow, and the lines that make one (castShadow, receiveShadow, shadowMap, .shadow., hfShadow), tests apart.
#  It answers one question: can my tool switch the page's shadows off for a read with no src line.
# It writes its print alone. It deletes nothing. It names no value and calls nothing MET.
L=${1:?print limit}; D=/tmp/l99; O=$D/c238.full.txt; G=$D/c229.gen.mjs; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b
GG(){ GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ "$@"; }
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
{
echo "c238, the one read by file of B7117 (1), at $(CK). Run tree before: HEAD $(GG rev-parse HEAD | cut -c1-8), status lines $(GG status --short | wc -l)."
echo "MY PAGE TOOL $G: sha $(sha256sum $G | cut -c1-12), $(grep -c '' $G) lines. Lines that name a renderer: $(grep -c -i 'renderer' $G). Lines that name a shadow: $(grep -c -i 'shadow' $G). Lines that name a light: $(grep -c -i 'isLight\|DirectionalLight\|SpotLight' $G)."
echo " ITS HOOK, what it holds of the page:"
grep -n '__WORLD_ROOT\|__THREE_REF' $G | cut -c1-215 | sed 's/^/   /'
echo " HOW THE PICTURE IS TAKEN:"
grep -n 'api\.still\|api\.setCamera' $G | cut -c1-150 | sed 's/^/   /'
echo "THE PAGE'S LINES at bcbbbe7c. Files under src and config that name a shadow (any case), tests apart, with their count of such lines:"
GG grep -i -c 'shadow' $C -- src config ':!*.test.ts' ':!*.test.mjs' | sed "s/^$C://" | tr '\n' ' ' | fold -w 190 | sed 's/^/   /'; echo
echo " test files that name one: $(GG grep -i -l 'shadow' $C -- 'src/*.test.ts' 'src/**/*.test.ts' | wc -l)"
echo " THE LINES THAT MAKE OR TAKE A SHADOW (castShadow, receiveShadow, shadowMap, .shadow., hfShadow), tests apart, each cut at 190 letters:"
GG grep -n -E 'castShadow|receiveShadow|shadowMap|\.shadow\.|hfShadow' $C -- src config ':!*.test.ts' ':!*.test.mjs' | sed "s/^$C://" | cut -c1-190 | sed 's/^/   /'
echo "Run tree after: HEAD $(GG rev-parse HEAD | cut -c1-8), status lines $(GG status --short | wc -l). My page tool after: sha $(sha256sum $G | cut -c1-12)."
echo "Read only. Nothing started. Nothing deleted. No test, no bar, no list changes. It names no value and calls nothing MET."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-230; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
