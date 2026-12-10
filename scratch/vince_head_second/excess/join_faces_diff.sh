#!/bin/bash
# join_faces_diff.sh  A READING, by file alone (GitHub's contents, one file at a time into /tmp; no tree fetched, nothing changed, no
# draw): the lines by which my game tree's head differs from the joined tip in the files Report 212 left unread. Per file: the count of
# lines that differ, and those of them that name the mouth (lip, mouth, jaw, teeth, tongue, rest, Vince), cut at 190 characters.
R=repos/BrandonChurch93/VR-Poker; TIP=$(gh api $R/commits/bfa3d3fa --jq .sha); D=/tmp/vh/lightread/tip; mkdir -p $D
echo "the joined tip: $TIP | my game tree's head: $(git -C /tmp/vh/game rev-parse HEAD)"
for f in src/faces/face.ts src/faces/head.ts src/faces/live.ts src/faces/names.ts src/faces/rest.ts src/faces/types.ts src/scenes/vince/built/man.ts src/scenes/men/headsum.ts src/scenes/men/lookhold.ts src/scenes/men/reach.ts src/scenes/men/lips.measured.json src/scenes/men/holds.measured.json; do
  o=$D/$(echo $f | tr / _); gh api "$R/contents/$f?ref=$TIP" -H "Accept: application/vnd.github.raw" > $o
  echo "== $f | the tip's $(wc -c < $o) B, blob $(git hash-object $o) | lines that differ: mine only $(diff /tmp/vh/game/$f $o | grep -c '^<'), the tip only $(diff /tmp/vh/game/$f $o | grep -c '^>')"
  diff /tmp/vh/game/$f $o | grep '^[<>]' | grep -i 'lip\|mouth\|jaw\|teeth\|tongue\|rest\|vince' | cut -c1-190 | head -40
done
