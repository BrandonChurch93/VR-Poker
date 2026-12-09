#!/bin/bash
# SCRATCH merge3.sh: a scratch merge, named to no one, of the men's builder's c0fc7cda0 (two commits over the pair c72fe573a: Donnie's rough 695d329a in the two measured files)
# with the line's tip 9752b6f9c (git ls-remote at 8:26:07 AM), made in a scratch index; the clone's tree untouched. The six files that meet:
# four as 0750577ce took them (blobs of 0750577ce: bytes.json with my Donnie and the line's Sal; Donnie's two built records and his rough file from my side);
# the two measured files as the tip has them with ONE line each changed, Donnie's rough head 6d6ee6fb -> 695d329a (Vince's lines the tip's). No command of the men's is run (B2446 (4)).
set -e; cd /home/user/workspace/vr-poker; export GIT_INDEX_FILE=/tmp/g1/idx_m3; rm -f $GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
H=c0fc7cda0b920b61cf6ee049f7c4fb93d207142f; L=9752b6f9c16fddd3660f38813a9534418361f074; M=0750577ce27c3b5d239d9c11b98662cb3d61f15e
T=$(git merge-tree --write-tree $H $L | head -1) || true; [ -n "$T" ]
git read-tree $T
for f in pipeline/mouth/built/bytes.json pipeline/mouth/built/donnie.film.json pipeline/mouth/built/donnie.rough.json public/assets/men/donnie-head.rough.glb; do git update-index --cacheinfo 100644,$(git rev-parse $M:$f),$f; done
for f in src/scenes/men/holds.measured.json src/scenes/men/lips.measured.json; do
  git show $L:$f | sed -e 's/6d6ee6fb1cdd56d6de90305269b436b399fecad50c2a57348468c5f88f35ea8a/695d329a66214251ee7bea1022577c12644bd7ce55bb0608359d02f200631653/' -e 's/db9ba1f1825a62233e2c8e0c11eb32d89365c7c15c6792a8d37e5f8784ba332c/c2ba657f49d23ba8bab35cf5374efac51be12cceac0d84590ec04ce7a81b9a7f/' > /tmp/g1/m2.$(basename $f)
  git show $L:$f > /tmp/g1/m2.tip.json; [ "$(diff /tmp/g1/m2.tip.json /tmp/g1/m2.$(basename $f) | grep -c '^[<>]')" = 4 ]
  git update-index --cacheinfo 100644,$(git hash-object -w /tmp/g1/m2.$(basename $f)),$f
done
T2=$(git write-tree)
C=$(printf 'SCRATCH merge, named to no one and never offered (B5156): c0fc7cda0 (the pair c72fe573a + the men'"'"'s four measured lines, rough and film) with the line'"'"'s tip 9752b6f9c\n\nFor row 8, tsc and the three alone (B4128, B5029 (4)). Six files meet: four taken as 0750577ce took them; the two measured files as the tip has them\nwith Donnie'"'"'s rough head 695d329a and film head c2ba657f in two lines each. No men'"'"'s command run.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $T2 -p $H -p $L)
echo $C > /tmp/g1/merge3.commit; echo "merge3 $C"
for f in pipeline/mouth/built/bytes.json pipeline/mouth/built/donnie.film.json pipeline/mouth/built/donnie.rough.json src/scenes/men/holds.measured.json src/scenes/men/lips.measured.json vite.config.ts; do echo "markers in $f: $(git show $C:$f | grep -c -E '^(<<<<<<<|=======|>>>>>>>)')"; done
for f in public/assets/men/donnie-head.film.glb public/assets/men/donnie-head.rough.glb public/assets/men/vince-head.rough.glb public/assets/men/vince-head.film.glb; do echo "$f $(git cat-file blob $C:$f | sha256sum | cut -c1-8)"; done
git diff --stat $H $C -- pipeline/mouth src/scenes/men public/assets/men | tail -12 | cut -c1-120
