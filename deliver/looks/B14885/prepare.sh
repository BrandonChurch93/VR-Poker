#!/usr/bin/env bash
# Run from workspace root with the exact join SHA and a clean b14879 worktree.
set -euo pipefail
dest=$(dirname "$(realpath "$0")")
parent=478354a5b860175f1e2cdcd91d4d7bb4d22059d6
upstream=02c4f13a514960058089a25beaec80b9059605d0
join=$1
test ! -e b14884
test ! -e "$dest/candidate.txt"
cd b14879
df -k .
test "$(df -k . | tail -1 | awk '{print $4}')" -gt 5242880
git fetch --depth=2 --no-tags --filter=blob:none origin lead/join-b14884
test "$(git rev-parse FETCH_HEAD)" = "$join"
git worktree add --no-checkout --detach ../b14884 "$join"
cd ../b14884
{
  git rev-parse HEAD HEAD^{tree}
  date -u
  mkdir -p out/work/refs
  git archive HEAD:references/approved | tar -x -C out/work/refs
  (cd out/work/refs; test "$(wc -l < MANIFEST.sha256)" = 15; sha256sum -c MANIFEST.sha256)
  git show HEAD:config/showcase.json | node -e '
    const fs=require("fs"),keys=Object.values(JSON.parse(fs.readFileSync(0,"utf8")).keys);
    const dir="out/work/refs/",manifest=fs.readFileSync(dir+"MANIFEST.sha256","utf8");
    if(keys.length!==14 || !keys.every(k=>{const n=k.file.split("/").pop();return fs.existsSync(dir+n)&&manifest.includes(n)}))process.exit(1);
    console.log("14 keys verified");
  '
  test "$(git show -s --format=%P HEAD)" = "$parent"
  test "$(git rev-parse HEAD^{tree})" = be1eb8c547f088e14ba5b55b80b507572fba4526
  git show -s --format='%H %P %s' HEAD
  git diff --raw --no-abbrev "$parent" HEAD
  git diff --exit-code "$upstream" HEAD -- src/shop tests/paid-glass-b14881
  test "$(git rev-parse HEAD:tests/paid-glass-b14881/pour.test.ts)" = "$(git rev-parse 95d73960:tests/vessel-answer/pour.test.ts)"
  echo 'Unchanged B14844 pour blob:'
  git rev-parse HEAD:tests/paid-glass-b14881/pour.test.ts
  git diff --exit-code "$parent" HEAD -- audio public package.json package-lock.json
  test "$(git -C ../b14879 rev-parse HEAD)" = "$parent"
  test -z "$(git -C ../b14879 status --porcelain --ignored -- audio public)"
  git sparse-checkout set --cone kit config tests script scripts sound src parts out/night tools pipeline/{blender,faces,heads,mouth,sound,table}
  git checkout --detach "$join"
  cp -al ../b14879/{audio,public} .
  git sparse-checkout add audio public
  ln -s ../b14873/node_modules node_modules
  git sparse-checkout list
  git ls-files -z audio public kit config out/night tests src script sound parts tools | node -e '
    const fs=require("fs"),names=fs.readFileSync(0,"utf8").split("\0").filter(Boolean);
    const missing=names.filter(n=>!fs.existsSync(n));
    console.log("tracked inputs",names.length,"missing",missing.length); if(missing.length)process.exit(1);
  '
  git rev-parse HEAD:audio HEAD:public HEAD:out/night HEAD:kit
  git status --porcelain
  test -z "$(git status --porcelain)"
  df -k .
  date -u
  echo 'clean and ready'
} | tee "$dest/candidate.txt"
