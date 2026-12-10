#!/bin/bash
# join_line_read.sh  A READING after B5935 (3), names and blob ids only, by GitHub's API (compare, contents); NO tree fetched, no draw,
# nothing changed. Which files the page reads when it draws Vince's head is MY choice of names below, not read from the page.
# Run from anywhere; prints to stdout. It decides nothing.
R=repos/BrandonChurch93/VR-Poker; MINE=$(git -C /tmp/vh/game rev-parse HEAD); TIP=$(gh api $R/commits/bfa3d3fa --jq .sha)
echo "my game tree's head: $MINE | the joined tip: $TIP"
gh api "$R/compare/$MINE...$TIP?per_page=1" --jq '"compare mine...tip: " + .status + ", the tip ahead " + (.ahead_by|tostring) + ", behind " + (.behind_by|tostring) + "; merge base " + .merge_base_commit.sha + "; files the tip changed since the base: " + (.files|length|tostring)'
echo "== those files by place (count, place):"
gh api "$R/compare/$MINE...$TIP?per_page=1" --jq '.files[].filename' | awk -F/ '{print $1"/"$2}' | sort | uniq -c | sort -rn
echo "== blob by blob, files I take the page to read for Vince's head (mine = my game tree's head, tip = the joined tip):"
for f in src/world/lights.ts src/world/materials.ts src/faces/face.ts src/faces/head.ts src/faces/live.ts src/faces/names.ts src/faces/rest.ts src/faces/types.ts src/scenes/vince/built/head.json src/scenes/vince/built/man.ts src/scenes/men/headsum.ts src/scenes/men/lips.measured.json src/scenes/men/holds.measured.json src/scenes/men/lookhold.ts src/scenes/men/reach.ts config/look.json; do
  m=$(git -C /tmp/vh/game rev-parse HEAD:$f 2>/dev/null); t=$(gh api "$R/contents/$f?ref=$TIP" --jq .sha 2>/dev/null); [ "$m" = "$t" ] && w=SAME || w=DIFFER; echo "  $w  $f  mine $m  tip $t"; done
echo "== the head's two files:"
echo "  the joined tip:"; gh api "$R/contents/public/assets/men?ref=$TIP" --jq '.[]|select(.name|test("vince-head"))|"    " + .name + " " + .sha + " " + (.size|tostring) + " B"'
echo "  my game tree's head:"; git -C /tmp/vh/game ls-tree -l HEAD public/assets/men/ | grep vince-head | sed 's/^/    /'
echo "  my game tree's working files (git hash-object):"; for f in film rough; do echo "    vince-head.$f.glb $(git -C /tmp/vh/game hash-object public/assets/men/vince-head.$f.glb)"; done
echo "  the placed pair, agent/head-vince $(git -C /home/user/workspace/VR-Poker rev-parse HEAD):"; git -C /home/user/workspace/VR-Poker ls-tree -l HEAD public/assets/men/ | grep vince-head | sed 's/^/    /'
echo "  the film stills I hold were drawn of (drawB.out, its line 3):"; sed -n 3p /tmp/vh/lower4/drawB.out | sed 's/^/    /'
echo "== src/world/materials.ts, mine against the tip, the lines that differ:"
gh api "$R/contents/src/world/materials.ts?ref=$TIP" -H "Accept: application/vnd.github.raw" > /tmp/vh/lightread/materials.tip.ts; diff /tmp/vh/game/src/world/materials.ts /tmp/vh/lightread/materials.tip.ts | grep '^[<>]' | cut -c1-200
echo "== src/world/lights.ts, mine against the tip: lines that differ: $(gh api "$R/contents/src/world/lights.ts?ref=$TIP" -H "Accept: application/vnd.github.raw" | diff /tmp/vh/game/src/world/lights.ts - | grep -c '^[<>]')"
echo "== src/scenes/vince/built/head.json, mine against the tip:"
gh api "$R/contents/src/scenes/vince/built/head.json?ref=$TIP" -H "Accept: application/vnd.github.raw" | diff /tmp/vh/game/src/scenes/vince/built/head.json - | cut -c1-200
