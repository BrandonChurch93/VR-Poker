#!/usr/bin/env bash
# One supervised invocation only. Run at repository root. No stock tool edits.
set -euo pipefail
floor() {
  local bytes
  bytes=$(df -B1 --output=avail . | tail -1)
  echo "free=$bytes"
  if (( bytes < 5368709120 )); then echo "BLOCKED: <5 GiB"; exit 20; fi
}
floor
export VRPOKER_REFERENCE_COPY="$PWD/out/detached"
export GIT_NO_LAZY_FETCH=1
export TMPDIR="$PWD/out/paired-temp"
mkdir -p "$TMPDIR" out/base
git log -1 --format='%H %T'
node -v
node --input-type=module -e '
import {execFileSync} from "node:child_process";
import {mkdirSync,linkSync,existsSync,readdirSync,statSync} from "node:fs";
import {dirname} from "node:path";
const rev="06cfc2956d481a5dd1168043a64a43fea886b69c";
const git=(...args)=>execFileSync("git",args,{maxBuffer:16000000});
const replaced=["src/core/systems.ts","src/sound/player.ts"];
execFileSync("tar",["-x","-C","out/base"],{input:git("archive",rev,...replaced)});
const entries=git("ls-tree","-rz",rev,"src","config","public/audio/manifest.json","public/assets/men",
  "audio/FORMAT.json","pipeline/blender","pipeline/heads/vince/presets.json","sound","script",
  "tools/mix.mjs","tools/lib","tools/sheet.mjs").toString().split("\0").filter(Boolean);
const paths=[],ids=[];
for(const row of entries) {
  const [meta,name]=row.split("\t");
  if(!name.startsWith("src/")&&!existsSync(name))continue;
  const target="out/base/"+name;
  mkdirSync(dirname(target),{recursive:true});
  if(!replaced.includes(name))linkSync(name,target);
  paths.push(target);ids.push(meta.split(" ")[2]);
}
const check=git("hash-object","--no-filters","--",...paths).toString().trim().split("\n");
if(check.length!==ids.length||ids.some((id,i)=>id!==check[i]))throw Error("base mismatch");
console.log("BASE",rev,"verified immutable paths",paths.length,"src",paths.filter(p=>p.startsWith("out/base/src/")).length);
console.log("CACHE",statSync("node_modules").isDirectory(),process.env.TMPDIR);
'
git diff --exit-code HEAD -- src tools tests/B16403
sha256sum src/{core/systems,scenes/table/rake-poses,sound/player,sound/rake-place,sound/rake-follow,capture/rake-track}.ts tests/B16403/{paired.test.ts,tsconfig.json,verify.sh} tools/mix.mjs tools/lib/mixer.mjs
floor
unit=0
time node_modules/.bin/vitest run tests/B16403/paired.test.ts --project unit --maxWorkers=1 --no-file-parallelism --reporter=verbose || unit=$?
echo "vitest=$unit"
floor
types=0
time node_modules/.bin/tsc --noEmit -p tests/B16403/tsconfig.json || types=$?
echo "tsc=$types"
git diff --exit-code HEAD -- src tools tests/B16403
df -B1 .
exit $(( unit || types ))
