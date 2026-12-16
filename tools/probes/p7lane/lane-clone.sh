#!/bin/bash
# A lane's working tree on a machine that has no copy of the repo (B8689): ONE commit, no history, and only the
# files drawing reads. The repo's history is 5.3 GiB packed and a whole checkout 5,905 MB; this is about 310 MB of
# git and 400 MB of files, and node_modules (about 365 MB) is installed from the commit's own package-lock.json.
#   bash lane-clone.sh URL COMMIT DIR [PROBES_COMMIT]
# PROBES_COMMIT: the commit that holds tools/probes/p7lane/, written to DIR.tools/ (beside the tree: the tree stays
# the exact COMMIT and clean). Then, in DIR:  bash ../DIR.tools/lane.sh ... (FRAMES 0 = only qualify)
# The machine brings: git, node 20, npm, ffmpeg and ffprobe, and the browser tools/lib/paths.mjs finds.
set -euo pipefail
url=$1; commit=$2; dir=$3; tools=${4:-}
[ ${#commit} = 40 ] || { echo "FAIL: COMMIT is the whole 40-character id"; exit 2; }
git init -q "$dir"; cd "$dir"
git remote add origin "$url"; git config remote.origin.promisor true; git config remote.origin.partialclonefilter blob:none
# the built site holds the commit's short id (tools/lib/paths.mjs: git rev-parse --short HEAD), and a repo of few
# objects shortens it to 7 characters where the whole repo gives 9: MEASURED, the same commit built as another site
# hash by those 2 bytes alone (the control chunk was the same). So the length is fixed here.
git config core.abbrev 9
git fetch -q --depth 1 --filter=blob:none origin "$commit"
git sparse-checkout set --no-cone '/*' '!/pipeline/' '!/audio/' '!/references/' '!/kit/' '!/out/' \
  '/audio/FORMAT.json' '/pipeline/blender/sal/sal.json' '/pipeline/heads/vince/presets.json'
git checkout -q --detach FETCH_HEAD
[ "$(git rev-parse HEAD)" = "$commit" ] || { echo "FAIL: HEAD is $(git rev-parse HEAD)"; exit 1; }
# references/approved/ is NOT checked out (B8710). The approved pictures the startup check reads are extracted from
# the commit itself (git archive COMMIT:references/approved) into a separate directory under the lane tree's ignored
# out/work/, and lane.sh names it in VRPOKER_REFERENCE_COPY; tools/lib/facts.mjs checks its manifest and 15 hashes.
# a clone without blobs: the files wanted are fetched in ONE request first, and git archive is given the folder's own
# tree. MEASURED on a fresh machine (lane 3, Dec 16, 2026): git archive COMMIT with a path began fetching blobs of the
# whole commit (audio/LEDGER.csv among them); the folder's tree, after the one fetch, took 3 s.
blobs() { git fetch -q --no-write-fetch-head --filter=blob:none origin $(git ls-tree -r "$1" | awk '{print $3}'); }
blobs "$commit:references/approved"
mkdir -p out/work/refs; git archive "$commit:references/approved" | tar -x -C out/work/refs
# the probes, beside the tree and not in it: the commit drawn from need not hold them (B8697)
if [ -n "$tools" ]; then
  git fetch -q --depth 1 --filter=blob:none origin "$tools"; out="../$(basename "$dir").tools"
  blobs "$tools:tools/probes/p7lane"
  mkdir -p "$out"; git archive "$tools:tools/probes/p7lane" | tar -x -C "$out"
  echo "probes of $tools in $out"
fi
npm ci --no-audit --no-fund > /tmp/p7lane-npm.txt 2>&1 || { tail -5 /tmp/p7lane-npm.txt; echo "FAIL: npm ci"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "FAIL: the lane's tree is not clean:"; git status --porcelain | head -5; exit 1; }
node --input-type=module -e 'import { findBrowser } from "./tools/lib/paths.mjs"; console.log("browser " + findBrowser());'
echo "$(ffmpeg -version | head -1 | cut -d' ' -f1-3); node $(node -v); $(nproc) processors"
echo "lane tree $dir at $commit: clean, $(git rev-list --count HEAD) commit of history; git $(du -sm .git | cut -f1) MB, files $(du -sm --exclude=.git --exclude=node_modules . | cut -f1) MB, node_modules $(du -sm node_modules | cut -f1) MB; free $(df -m . | tail -1 | awk '{print $4}') MB"
