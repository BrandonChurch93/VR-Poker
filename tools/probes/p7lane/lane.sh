#!/bin/bash
# One lane of the 1280x720 rough working test of the Phase 7 take (B8679). Not a gate, not the preview tier.
#   bash PATH/lane.sh TAKE_SHA256 SITE_SHA256 CONTROL_SHA256 LANE FROM_FRAME FRAMES
# Run inside the lane tree that lane-setup.sh (a machine with the repo) or lane-clone.sh (a machine without) made:
# a clean checkout of the one commit every lane draws from.
#   TAKE_SHA256     the take this machine must make for itself (189 MB: made here, never sent)
#   SITE_SHA256     the built site every lane must draw from (the clip builds its own copy and hashes it)
#   CONTROL_SHA256  the encoded chunk of frames 3960 to 3974, the same 15 frames on every machine, drawn first
#   FROM_FRAME, FRAMES  multiples of 15 (take tick = 2 x frame): the lane is frames FROM_FRAME to FROM_FRAME+FRAMES-1
#                       FRAMES 0: only qualify the machine (take, site, control chunk), draw no lane
# It stops with FAIL before any lane frame if the tree is not clean, the room is short, or the take, the site or the
# control chunk is another. The lane itself is sent off detached; a chunk is 15 frames, and a finished chunk is
# never drawn twice: stopped, the same line run again carries on. The lane's own sound is not used: ONE mix of the
# whole take is laid at the join.
set -euo pipefail
want=$1; site=$2; control=$3; lane=$4; from=$5; frames=$6
flags="--view eyes --tier rough --format preview --captions --shipped"
take=out/work/p7/phase7.take.json
state() { node -e 'const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(eval(process.argv[2]))' "out/work/clips/$1/clip.state.json" "$2"; }
# the approved pictures: a verified copy outside references/ (B8710); a machine that has its own names it itself
export VRPOKER_REFERENCE_COPY="${VRPOKER_REFERENCE_COPY:-$PWD/out/work/refs}"
[ -s "$VRPOKER_REFERENCE_COPY/MANIFEST.sha256" ] || { echo "FAIL: no copy of the approved pictures at $VRPOKER_REFERENCE_COPY"; exit 1; }
[ ! -e references/approved ] || { echo "FAIL: references/approved is checked out in this lane tree (B8710: it is not to be)"; exit 1; }
free() { df -m . | tail -1 | awk '{print $4}'; }
[ $((from % 15)) = 0 ] && [ $((frames % 15)) = 0 ] || { echo "FAIL: FROM_FRAME and FRAMES must be multiples of 15"; exit 2; }
[ -z "$(git status --porcelain)" ] || { echo "FAIL: the lane's tree has changes"; exit 1; }
full=$(git rev-parse HEAD)
[ "$(git rev-parse --short HEAD)" = "${full:0:9}" ] || { echo "FAIL: this repo writes the commit as $(git rev-parse --short HEAD), not ${full:0:9}; the built site holds that short id, so its hash would be another. In this tree: git config core.abbrev 9"; exit 1; }
echo "lane $lane: commit $(git rev-parse HEAD), $(nproc) processors, $(free) MB free"
# the room: work.freeDiskGb (5 GiB = 5,120 MB) is asked before every chunk and stops the clip under it
need=$((5120 + 600)); [ -s $take ] || need=$((need + 190))
[ "$(free)" -ge "$need" ] || { echo "FAIL: $(free) MB free; this lane wants $need"; exit 1; }
mkdir -p out/work/p7
[ -s $take ] || node tools/phase7take.mjs --seed 1987 --out $take | tail -1
got=$(sha256sum $take | cut -c1-64); [ "$got" = "$want" ] || { echo "FAIL: this machine's take is $got, not $want"; exit 1; }
echo "take $got: the one"
if [ "$(state p7h1-control 's.finished?"done":"no"' 2>/dev/null || echo no)" != done ]; then
  node tools/clip.mjs --take $take --from 3960 --seconds 0.5 $flags --name p7h1-control --attached > out/work/p7/control.txt 2>&1 || { tail -3 out/work/p7/control.txt; echo "FAIL: the control piece did not finish"; exit 1; }
fi
c=$(state p7h1-control 's.done[0].sha256'); s=$(state p7h1-control 's.site.sha256'); k=$(state p7h1-control 's.site.commit')
rm -f out/work/clips/p7h1-control/take.json   # the finished control's own copy of the take: 189 MB not needed again
[ "$s" = "$site" ] || { echo "FAIL: this machine builds the site as $s, not $site: draw no lane here"; exit 1; }
[ "$c" = "$control" ] || { echo "FAIL: this machine draws the control chunk as $c, not $control: draw no lane here"; exit 1; }
echo "control chunk $c and site $s (commit $k): the ones; $(state p7h1-control 's.drawSeconds') s for 15 frames; $(free) MB free"
[ "$frames" != 0 ] || { echo "QUALIFIES: this machine may draw a lane (FRAMES 0: none drawn)"; exit 0; }
secs=$(node -e "console.log($frames/30)")
node tools/clip.mjs --take $take --from $from --seconds $secs $flags --name p7h1-lane$lane --detached
echo "in this shell first: export VRPOKER_REFERENCE_COPY=$VRPOKER_REFERENCE_COPY"
echo "then: node tools/clip.mjs --status p7h1-lane$lane      and, finished: bash $(dirname "$0")/lane-report.sh $lane"
