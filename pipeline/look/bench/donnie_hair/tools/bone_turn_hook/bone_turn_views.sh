#!/bin/sh
# bone_turn_views.sh (the hair's builder; B2091 (4)): the two views of Vince with the game's own bone turn of 30 degrees (26.3 and 70 degrees upright)
# that sheet x5's lower rows and rows GD and FS "with the bone turn" were drawn through. Until this commit the hook below was in git nowhere.
#
#   sh bone_turn_views.sh ROOT WORK HOLES OUT name=head.glb [name=head.glb ...] [his=RAW.glb]
#
# ROOT   a checkout of the game (the stills of x5: commit 4bd5686b). It is NOT written to: the tool works in WORK.
# WORK   a scratch copy of ROOT made here by hard links if it is not there yet (cp -al). Three things are laid in it:
#        (1) THE HOOK: api.ts.dbg.patch beside this script, two lines in src/capture/api.ts that hand the page's THREE, renderer, GLTFLoader and game scene
#            to window.__dbg. The file is first copied apart so that ROOT's own file is not the one written. No file of src in git is changed by this tool.
#        (2) HOLES, Vince's head's builder's own tool, unchanged: pipeline/heads/vince/tripo/holes.mjs, git blob 2195504c69c32fea302a206386e6c602a510a379
#            at 559f87b5 on agent/head-vince, copied to src/world/bench/holes.mjs. Another blob is refused.
#        (3) each head in turn as public/assets/men/vince-head.rough.glb (the file is removed first, then copied: never written through a link).
# OUT    OUT/<name>/rough.rest.at26p3.lit.png and rough.rest.at70.lit.png, 1920 by 1920 px, with holes.mjs's own rows json beside them.
# his=RAW.glb  Brandon's file in the head's frame (drawn by holes.mjs --raw .. --rawframe 1,0,0,0); the head in place for the frame is the LAST name=head.glb given.
#
# The face is vince.rest.turned30.faces.json beside this script (the rest face; gameTurn yawDeg -30, pitchDeg 0, neckShare 0.4).
# The camera: --place 0,1.2,0.9 --aim -0.83,1.285,0.0, fov 26.3 (name at26p3) and fov 70 (name at70); --tier rough --litonly 1 --px 1920 --ride file.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=$1; WORK=$2; HOLES=$3; OUT=$4; shift 4
WANT=2195504c69c32fea302a206386e6c602a510a379; GOT=$(git hash-object "$HOLES")
[ "$GOT" = "$WANT" ] || { echo "REFUSED: holes.mjs is blob $GOT, not $WANT"; exit 2; }
echo "ROOT commit $(git -C "$ROOT" rev-parse HEAD) tree $(git -C "$ROOT" rev-parse 'HEAD^{tree}')"
if [ ! -d "$WORK" ]; then cp -al "$ROOT" "$WORK"; fi
A=$WORK/src/capture/api.ts
if ! grep -q "__dbg" "$A"; then cp "$A" "$A.apart"; rm -f "$A"; mv "$A.apart" "$A"; (cd "$WORK" && patch -p1 --no-backup-if-mismatch < "$HERE/api.ts.dbg.patch"); fi
echo "api.ts in WORK: blob $(git hash-object "$A") (with the hook 134305a6...)"
mkdir -p "$WORK/src/world/bench"; rm -f "$WORK/src/world/bench/holes.mjs"; cp "$HOLES" "$WORK/src/world/bench/holes.mjs"
FACES=$(cat "$HERE/vince.rest.turned30.faces.json")
SHOT="--tier rough --litonly 1 --px 1920 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 26.3 --name at26p3 --place2 0,1.2,0.9 --aim2 -0.83,1.285,0.0 --fov2 70 --name2 at70 --ride file"
H=$WORK/public/assets/men/vince-head.rough.glb; mkdir -p "$OUT"
for k in "$@"; do n=${k%%=*}; f=${k#*=}
  if [ "$n" = his ]; then RAW="--raw $f --rawframe 1,0,0,0"; else RAW=""; rm -f "$H"; cp "$f" "$H"; fi
  echo "$n: head in place sha256 $(sha256sum "$H" | cut -c1-64) $RAW"
  (cd "$WORK" && timeout 600 node src/world/bench/holes.mjs $SHOT --out "$OUT/$n" --faces "$FACES" $RAW > "$OUT/$n.log" 2>&1); echo "RUN $n $?"
  sha256sum "$OUT/$n"/rough.rest.at26p3.lit.png "$OUT/$n"/rough.rest.at70.lit.png
done
echo "ROOT after: $(git -C "$ROOT" status --short --untracked-files=no | wc -l) tracked files differ"
