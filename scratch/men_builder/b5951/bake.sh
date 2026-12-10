#!/bin/bash
# B5951 (3): ONE bake on the tree of (2), against the mouth that ships; the made files; the first prints.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; R=$B/read; D=$B/done.txt; L=$B/remake; mkdir -p $L $B/before $B/after
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
run() { n=$1; shift; echo "DISK before $n: $(free) MB $(t)" >> $D; "$@" > $L/$n.log 2>&1; echo "bake: $n EXIT $? $(t)" >> $D; }
[ -n "$(git status --short)" ] && { echo "bake NOT STARTED: the tree is not clean $(t)" >> $D; touch $B/bake.failed; exit 2; }
[ "$(free)" -lt 1800 ] && { echo "bake NOT STARTED: under the floor, $(free) MB $(t)" >> $D; touch $B/bake.failed; exit 3; }
HEAD8=$(git rev-parse --short=8 HEAD)
for f in src/scenes/men/holds.measured.json src/scenes/men/lips.measured.json src/scenes/vince/built/head.json src/scenes/vince/built/glass.json src/scenes/men/sipyaw.rows.json src/scenes/men/sipcuts.rows.json pipeline/blender/vince/sip_aim.record.json public/assets/men/vince-body.rough.glb public/assets/men/vince-body.film.glb; do cp $f $B/before/; done
cp src/scenes/men/lips.measured.json $B/lips.measured.$HEAD8.json
LS=$(sha256sum $B/lips.measured.$HEAD8.json | cut -d' ' -f1)
echo "BAKE START $(t) on $HEAD8, disk $(free) MB, the lips' file sha256 $LS" >> $D
(echo "BAKE START $(t)"; LIPS=$B/lips.measured.$HEAD8.json LIPS_FROM="made by \`npm run men:holds\` on my scratch merge $(git rev-parse HEAD) (77035a24 merged onto the joined tip 3d532969; the lead's B5951 (2), (3)), sha256 $LS; a copy outside the tree, the tree's own file is made again after the bake" bash pipeline/blender/vince/make_body.sh quick $B/build; echo "EXIT $? $(t)") > $B/bake.log 2>&1
tail -1 $B/bake.log >> $D
if ! tail -1 $B/bake.log | grep -q '^EXIT 0 '; then echo "bake FAILED; the tree is put back" >> $D; git checkout -q -- . ; touch $B/bake.failed; exit 1; fi
cp $B/build/vince-body.film.glb public/assets/men/vince-body.film.glb
cp $B/build/vince-body.rough.glb public/assets/men/vince-body.rough.glb
run clipsteps npx tsx src/scenes/men/clipsteps.tool.ts
run holds npm run men:holds
run headtable npx tsx src/scenes/men/headtable.tool.ts
run sipyaw npx tsx src/scenes/men/sipyaw.tool.ts --write
run holds.check npm run men:holds -- --check
run headtable.check npx tsx src/scenes/men/headtable.tool.ts --check
for f in src/scenes/men/holds.measured.json src/scenes/men/lips.measured.json src/scenes/vince/built/head.json src/scenes/vince/built/glass.json src/scenes/men/sipyaw.rows.json pipeline/blender/vince/sip_aim.record.json public/assets/men/vince-body.rough.glb public/assets/men/vince-body.film.glb; do cp $f $B/after/; done
(echo "git status after the bake and the made files, $(t):"; git status --short; echo; for n in holds.measured.json lips.measured.json; do python3 $B/leaves.py $n $B/before/$n $B/after/$n all; done; for n in head.json glass.json sipyaw.rows.json sip_aim.record.json; do python3 $B/leaves.py $n $B/before/$n $B/after/$n; done; echo; sha256sum $B/before/*.glb $B/after/*.glb) > $B/made.figures.txt 2>&1
touch $B/bake.done
