#!/bin/bash
# A lane's working tree: a true checkout of ONE commit without the folders drawing does not read (B8679).
#   bash lane-setup.sh COMMIT DIR [PROBES_COMMIT]      run inside the repo's main tree; nothing in it is changed
# PROBES_COMMIT: the commit that holds tools/probes/p7lane/, written to DIR.tools/ (beside the lane tree, not in it).
# A whole checkout of this repo is 5,905 MB (pipeline 4,246, audio 631, references 308, out 360, kit 48); this one
# leaves those five folders out but for three small files the game reads, and is about 330 MB. public/ (the shipped sounds and the site's files) is checked out for real. node_modules is the main tree's, by a link, and is allowed only if this tree's package-lock.json is the commit's.
set -euo pipefail
commit=$(git rev-parse --verify "$1^{commit}"); dir=$2; tools=${3:-}; main=$(git rev-parse --show-toplevel)
git diff --quiet "$commit" -- package-lock.json || { echo "FAIL: this tree's package-lock.json is not the commit's; its node_modules cannot stand in"; exit 1; }
git worktree add --no-checkout --detach "$dir" "$commit" > /dev/null
git -C "$dir" sparse-checkout set --no-cone '/*' '!/pipeline/' '!/audio/' '!/references/' '!/kit/' '!/out/' \
  '/audio/FORMAT.json' '/pipeline/blender/sal/sal.json' '/pipeline/heads/vince/presets.json'
git -C "$dir" read-tree -mu HEAD
ln -s "$main/node_modules" "$dir/node_modules"
# references/approved/ is NOT checked out (B8710). The approved pictures the startup check reads are extracted from
# the commit itself (git archive COMMIT:references/approved) into a separate directory under the lane tree's ignored
# out/work/, and lane.sh names it in VRPOKER_REFERENCE_COPY; tools/lib/facts.mjs checks its manifest and 15 hashes.
mkdir -p "$dir/out/work/refs"; git archive "$commit:references/approved" | tar -x -C "$dir/out/work/refs"
ex="$(git rev-parse --git-common-dir)/info/exclude"; mkdir -p "$(dirname "$ex")"; grep -qx '/node_modules' "$ex" 2>/dev/null || echo '/node_modules' >> "$ex"
# the probes, beside the tree and not in it: the commit drawn from need not hold them (B8697)
if [ -n "$tools" ]; then
  out="$dir.tools"
  mkdir -p "$out"; for f in $(git ls-tree --name-only "$tools" tools/probes/p7lane/); do git show "$tools:$f" > "$out/$(basename "$f")"; done
  echo "probes of $tools in $out"
fi
[ "$(git -C "$dir" rev-parse HEAD)" = "$commit" ] || { echo "FAIL: HEAD"; exit 1; }
[ -z "$(git -C "$dir" status --porcelain)" ] || { echo "FAIL: the lane's tree is not clean:"; git -C "$dir" status --porcelain | head -5; exit 1; }
echo "lane tree $dir at $commit: clean; $(du -sm "$dir" | cut -f1) MB; free $(df -m "$dir" | tail -1 | awk '{print $4}') MB"
