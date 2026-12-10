#!/bin/bash
# SCRATCH push_ps1.sh (B5768, B5156 (1)): ONE commit over bcbbbe7c on scratch/mouth_builder_second-trial-ps1: his film head as the trial ps1 wrote it. By a temp index; no force; approved checks first.
cd /home/user/workspace/vr-poker || exit 1
[ -z "$(git status --short references/approved)" ] || { echo "approved status not empty"; exit 1; }
n=$( (cd references/approved && sha256sum -c MANIFEST.sha256) | grep -c ': OK$'); [ "$n" = 15 ] || { echo "approved OK $n"; exit 1; }
B=scratch/mouth_builder_second-trial-ps1; P=bcbbbe7cec31e2bd19432646fd0917d77837c39b; G=/tmp/s113/ps1.film.glb
[ -z "$(timeout 60 git ls-remote origin refs/heads/$B)" ] || { echo "branch exists"; exit 1; }
[ "$(sha256sum $G | cut -c1-64)" = 73a473d82d53c5968d7c564fceee94846ce47649d922f3334c853863ff12a9bc ] || exit 1
export GIT_INDEX_FILE=/tmp/s113/ps1.index; rm -f $GIT_INDEX_FILE; timeout 120 git read-tree $P || exit 1
h=$(git hash-object -w $G) || exit 1; git update-index --add --cacheinfo 100644,$h,public/assets/men/donnie-head.film.glb || exit 1
T=$(git write-tree) || exit 1
C=$(cat /tmp/s113/ps1.msg | GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" git commit-tree $T -p $P) || exit 1
unset GIT_INDEX_FILE
echo "approved OK $n; parent $P; commit $C; changed: $(git diff-tree --no-commit-id --name-status -r $P $C | tr '\n' ' ')"
timeout 200 git push origin $C:refs/heads/$B 2>&1 | tail -2
echo "$C $(TZ=America/Boise date '+%-I:%M:%S %p')"
