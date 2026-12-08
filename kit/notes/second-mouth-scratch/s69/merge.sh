#!/bin/bash
# SCRATCH merge.sh <mine> <join>: the merge of the join's tip into mine, made in /tmp/wtJ (no push, no ref moved); the tree and the list of what was taken go to /tmp/s69/merge.*
set -u; M=$1; J=$2; cd /tmp/wtJ; rm -f /tmp/s69/merge.done /tmp/s69/merge.tree
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com" GIT_COMMITTER_NAME="Brandon Church" GIT_COMMITTER_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
git checkout -q --detach $M || { echo NOCHECKOUT; exit 1; }
git merge --no-commit --no-ff $J > /tmp/s69/merge.log 2>&1; echo "merge exit $?" >> /tmp/s69/merge.log
git diff --name-only --diff-filter=U | sort > /tmp/s69/merge.conflicts
OURS="pipeline/mouth/built/donnie.film.json pipeline/mouth/built/donnie.film.nodes.json pipeline/mouth/built/donnie.rough.json pipeline/mouth/fit/donnie.json pipeline/mouth/fit_mouth.py public/assets/men/donnie-head.film.glb public/assets/men/donnie-head.rough.glb tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts"
THEIRS="pipeline/mouth/build.sh tests/pipeline.mouth.bytes.test.ts"
echo "$OURS $THEIRS pipeline/mouth/built/bytes.json" | tr ' ' '\n' | sort > /tmp/s69/merge.expected
if ! diff -q /tmp/s69/merge.conflicts /tmp/s69/merge.expected >/dev/null; then echo "CONFLICTS NOT AS EXPECTED" > /tmp/s69/merge.done; diff /tmp/s69/merge.conflicts /tmp/s69/merge.expected >> /tmp/s69/merge.done; git merge --abort; git checkout -q --detach 4afd7ee6e; exit 1; fi
for f in $OURS; do git checkout --ours -- "$f" && git add "$f"; done
for f in $THEIRS; do git checkout --theirs -- "$f" && git add "$f"; done
python3 - "$M" "$J" <<'P'
import json, subprocess, sys
M, J = sys.argv[1:3]
mine = json.loads(subprocess.check_output(["git", "show", M + ":pipeline/mouth/built/bytes.json"]))
join = json.loads(subprocess.check_output(["git", "show", J + ":pipeline/mouth/built/bytes.json"]))
raw = subprocess.check_output(["git", "show", J + ":pipeline/mouth/built/bytes.json"]).decode()
out = dict(join); out["men"] = dict(join["men"]); out["men"]["donnie"] = mine["men"]["donnie"]
indent = len(raw.split("\n")[1]) - len(raw.split("\n")[1].lstrip())
open("pipeline/mouth/built/bytes.json", "w").write(json.dumps(out, indent=indent, ensure_ascii=False) + ("\n" if raw.endswith("\n") else ""))
P
git add pipeline/mouth/built/bytes.json
git diff --name-only --diff-filter=U | wc -l > /tmp/s69/merge.left
T=$(git write-tree) && echo $T > /tmp/s69/merge.tree
git status --short references/approved > /tmp/s69/merge.approved; (cd references/approved && sha256sum -c MANIFEST.sha256 | grep -c "OK$") >> /tmp/s69/merge.approved
git merge --abort 2>/dev/null || git reset -q --hard; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null
echo "MDONE tree $(cat /tmp/s69/merge.tree) left $(cat /tmp/s69/merge.left) wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/merge.done
