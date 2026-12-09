#!/bin/bash
# SCRATCH lay_fs1e.sh: a scratch commit of fs1e on c72fe573a (4 files: the fit, the film file 1b847a62, its built record, the bytes line), by a scratch index (the clone's tree untouched),
# and a scratch merge of it with the line's 0c9c5c51d: the tree of 0750577ce with the same 4 files. Never pushed, not named.
set -e; cd /home/user/workspace/vr-poker; export GIT_INDEX_FILE=/tmp/g1/idx_e
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
P=c72fe573a525dcc419539e0a7041cc4f34f98bbe; L=0c9c5c51d63e94a34da1945375a10a47f8f682c5; M=0750577ce27c3b5d239d9c11b98662cb3d61f15e
SH=$(sha256sum /tmp/pit/fs1e.film.glb | cut -c1-64)
git show $P:pipeline/mouth/built/bytes.json | sed "s/c2ba657f49d23ba8bab35cf5374efac51be12cceac0d84590ec04ce7a81b9a7f/$SH/" > /tmp/g1/bytes_e.json
[ "$(git show $P:pipeline/mouth/built/bytes.json | diff - /tmp/g1/bytes_e.json | grep -c '^[<>]')" = 2 ]
B1=$(git hash-object -w /tmp/pit/fs1e.repo.fit.json); B2=$(git hash-object -w /tmp/pit/fs1e.film.glb); B3=$(git hash-object -w /tmp/pit/fs1e.film.json); B4=$(git hash-object -w /tmp/g1/bytes_e.json)
mk(){ # mk <tree-ish> -> tree with the 4 files
  git read-tree $1
  git update-index --cacheinfo 100644,$B1,pipeline/mouth/fit/donnie.json --cacheinfo 100644,$B2,public/assets/men/donnie-head.film.glb --cacheinfo 100644,$B3,pipeline/mouth/built/donnie.film.json --cacheinfo 100644,$B4,pipeline/mouth/built/bytes.json
  git write-tree; }
T1=$(mk $P)
C1=$(printf 'SCRATCH, never pushed: the ONE mend trial fs1e laid for the whole gate (B5077 (3))\n\nfs1 + upperRow.edgeByTier.film {underMm 1.6, teeth 6, notchMm 0.6, wideMm 0.8, stepMm 1.2, flatMm 0.0}: the fit, the film file 1b847a62, its built record and the bytes line. Rough stays 695d329a.\nNot placed on any branch, not named.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' | git commit-tree $T1 -p $P)
T2=$(mk $M)
C2=$(printf 'SCRATCH merge, never pushed: fs1e (%s) with the line 0c9c5c51d, as 0750577ce was made, for the gate\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "${C1:0:9}" | git commit-tree $T2 -p $C1 -p $L)
echo "$C1 $C2" > /tmp/g1/fs1e.commits; echo "fs1e commit $C1 merge $C2"
git diff --stat $P $C1 | tail -6; git diff --stat $M $C2 | tail -6
