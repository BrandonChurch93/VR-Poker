#!/bin/bash
# SCRATCH lay_fs1e2.sh (B5198 (3)): fs1e as a commit on the pair c72fe573a (4 files: the fit, the film file 1b847a62, its built record, the bytes line), by a scratch index
# (the clone's tree untouched), and a scratch merge of it with the owner's commit c0fc7cda0 and the line's tip <tip>: the tree of d417d26cd with the same 4 files
# (d417d26cd = c0fc7cda0 + 9752b6f9c; its copies of the fit, the film file and the built record are the pair's own blobs). The merge stays on this machine by B5198 (3).
set -e; cd /home/user/workspace/vr-poker
[ -z "$(git status --short references/approved)" ]; n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ]
export GIT_INDEX_FILE=/tmp/g1/idx_e2; rm -f $GIT_INDEX_FILE
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
P=c72fe573a525dcc419539e0a7041cc4f34f98bbe; O=c0fc7cda0b920b61cf6ee049f7c4fb93d207142f; M=d417d26cd32f1e5c6e56fb11e0e04d04e877abb8; TIP=$1
[ "$(git rev-parse $M^2)" = "$TIP" ]
OLD=c2ba657f49d23ba8bab35cf5374efac51be12cceac0d84590ec04ce7a81b9a7f; SH=$(sha256sum /tmp/pit/fs1e.film.glb | cut -c1-64)
B1=$(git hash-object -w /tmp/pit/fs1e.repo.fit.json); B2=$(git hash-object -w /tmp/pit/fs1e.film.glb); B3=$(git hash-object -w /tmp/pit/fs1e.film.json)
mk(){ # mk <tree-ish> -> tree with the 4 files
  git show $1:pipeline/mouth/built/bytes.json | sed "s/$OLD/$SH/" > /tmp/g1/bytes_e2.json
  [ "$(git show $1:pipeline/mouth/built/bytes.json | diff - /tmp/g1/bytes_e2.json | grep -c '^[<>]')" = 2 ]
  B4=$(git hash-object -w /tmp/g1/bytes_e2.json); git read-tree $1
  git update-index --cacheinfo 100644,$B1,pipeline/mouth/fit/donnie.json --cacheinfo 100644,$B2,public/assets/men/donnie-head.film.glb --cacheinfo 100644,$B3,pipeline/mouth/built/donnie.film.json --cacheinfo 100644,$B4,pipeline/mouth/built/bytes.json
  git write-tree; }
T1=$(mk $P)
C1=$(printf 'CAND fs1e: the pair fs1 + upperRow.edgeByTier.film, the candidate of B5198 (3); named to no one, not offered\n\nfs1 (c72fe573a) + upperRow.edgeByTier.film {underMm 1.6, teeth 6, notchMm 0.6, wideMm 0.8, stepMm 1.2, flatMm 0.0}: the fit, the film file %s,\nits built record and the bytes line. Rough stays 695d329a byte for byte. No gate, no far row and no reader yet on this commit.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "${SH:0:8}" | git commit-tree $T1 -p $P)
T2=$(mk $M)
C2=$(printf 'SCRATCH merge, kept on this machine (B5198 (3)): fs1e (%s) with the owner'"'"'s c0fc7cda0 and the line'"'"'s tip %s, for the gate\n\nThe tree of d417d26cd with fs1e'"'"'s 4 files.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "${C1:0:9}" "${TIP:0:9}" | git commit-tree $T2 -p $C1 -p $O -p $TIP)
unset GIT_INDEX_FILE
echo "$C1 $C2" > /tmp/g1/fs1e2.commits; echo "approved OK $n; fs1e commit $C1 merge $C2"
git diff --stat $P $C1 | tail -5; git diff --stat $M $C2 | tail -5
