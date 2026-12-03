#!/bin/bash
# Builds the letters of sheet Q again, each in its own scratch tree (head_builder_twelve).
#   bash pipeline/blender/look/trials/letters/build.sh [OLDLIP=1] <tag> ...      tags: N3 b1 c2 d3 e1 all2 F ea N9 (N9 = A of sheet V; ea = A of sheet T: the pouch of N3 with the crease and hood of c2)
# Sheet Q's letters: E = N3, H = b1, A = c2, G = d3, D = e1, C = all2, F = F (the key: trials/sheets/rest_eye_sheet_Q.key.txt).
# Each <tag>.sal.patch is that letter's whole change to pipeline/blender/sal/sal.json. The repo's sal.json is NOT touched:
# the patch is laid on a copy of HEAD's file. The trial code trials/rides.patch is applied to the working tree for the
# length of the build and taken off again at the end (also when a build fails). Run from the repo's top, with a clean
# pipeline/blender/look/*.py. With OLDLIP=1 the lip's mend (sculpt.carryFloor) is switched off, which gives the bytes
# the sheet was made from (the key's sha256); without it the letter has the lip's mend in it and other bytes.
set -e
OLD=""; case "${1:-}" in OLDLIP=1) OLD="sculpt/carryFloor/shapes=[]"; shift;; esac
D=pipeline/blender/look/trials
git diff --quiet -- pipeline/blender/look/build_head.py pipeline/blender/look/sculpt.py || { echo "build_head.py or sculpt.py has changes: commit or stash them first"; exit 1; }
git apply $D/rides.patch
trap 'git apply -R '$D'/rides.patch' EXIT
for T in "$@"; do
  W=$(mktemp -d); mkdir -p $W/pipeline/blender/sal
  git show HEAD:pipeline/blender/sal/sal.json > $W/pipeline/blender/sal/sal.json
  (cd $W && patch -s -p1 < "$OLDPWD/$D/letters/$T.sal.patch")
  STILLS=none bash $D/tb.sh $T BASE=$W/pipeline/blender/sal/sal.json $OLD
  rm -rf $W
done
