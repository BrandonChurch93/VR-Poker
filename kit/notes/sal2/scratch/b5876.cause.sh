#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5876
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
git checkout -q --detach 8c675a5888c601e8617d6b9acb5fde34d10e7dfa
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) disk $(disk) $(now)" > $D/cause.state
for v in "$@"; do
  case $v in
    lay) ;;
    p1|p2|p3) python3 $D/var.py $v || { echo "VAR $v FAILED" >> $D/cause.state; continue; } ;;
    serve) git show bb5e3602:src/scenes/sal/built/serve.ts > src/scenes/sal/built/serve.ts ;;
    wrist) git show bb5e3602:src/scenes/sal/built/wrist.ts > src/scenes/sal/built/wrist.ts ;;
    *) bash $D/x.$v.sh ;;
  esac
  git diff --stat | cat > $D/cause.$v.diffstat; git diff > $D/cause.$v.diff
  npx vitest run tests/scene.sal.keys-part.test.ts --project unit -t "rough: night.first, seed \d+: no tick shows the keys moving" > $D/cause.$v.log 2>&1
  echo "$v exit $? disk $(disk) $(now)" >> $D/cause.state
  git checkout -q -- src tests
  echo "$v restored status $(git status --short | wc -l)" >> $D/cause.state
done
git checkout -q agent/sal2-wrist-trial
echo "DONE $(git rev-parse --short=8 HEAD) status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/cause.state
