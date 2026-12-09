#!/usr/bin/env bash
# stick_grid.sh <name> <file of poses, a line each: x,y,z in mm, turn about z in degrees, mm added to the stick's length at its outer end>
# A print for the faces' owner (lead's B4411 B): the toothpick's five rows of tests/faces.head.vince.test.ts on both tiers at each pose of the file. No gate, nothing committed in src/faces,
# no file of src/faces changed on any branch. In the scratch merge /tmp/vh/join alone, put back after: the faces' 70206af5d's change of src/faces is laid on (seatEyeInHead, without which three rows are
# not read); this tree's test file is laid over the merge's with two lines changed for the print: the pose comes from the environment in place of src/faces/names.ts OWN_POSE.Vince, and the stick's
# middle line is made longer or shorter at its outer end by the mm given (its inner end, radius and slope as the file gives them). The pair is the one that tree holds. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; L=/tmp/vh/rr/grid.$N; W=/home/user/workspace/VR-Poker; cd "$G"; rm -f $L.done $L.rows; mkdir -p $L.logs
git status --porcelain | grep -v node_modules > $L.before; git rev-parse HEAD > $L.tree; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb >> $L.tree
git -C $W show 70206af5d -- src/faces | git apply - 2> $L.apply; echo "apply $?" >> $L.apply
cp $W/tests/faces.head.vince.test.ts tests/
python3 -B - <<'PY' || { echo "the two lines were not found" > $L.done; git checkout -q -- src public tests pipeline; exit 1; }
p = "tests/faces.head.vince.test.ts"; s = open(p).read()
a = "const FACES_OWN_POSE: OwnPose | null = (facesNames as unknown as { OWN_POSE?: Record<string, OwnPose> }).OWN_POSE?.Vince ?? null;"
b = "const far = hi - lo;"
assert s.count(a) == 1 and s.count(b) == 1
s = s.replace(a, "const GP = (process.env.STICK_POSE ?? '').split(',').map(Number); const FACES_OWN_POSE: OwnPose | null = { offsetM: [GP[0]! / 1000, GP[1]! / 1000, GP[2]! / 1000], turnZRad: (GP[3]! * Math.PI) / 180 };")
s = s.replace(b, "const far = hi - lo + Number(process.env.STICK_MORE_MM ?? 0) / 1000; outer = [inner[0]! + far * dir[0]!, inner[1]! + far * dir[1]!, inner[2]! + far * dir[2]!];")
open(p, "w").write(s)
PY
k=0
while IFS=, read -r x y z t m; do [ -z "$x" ] && continue; k=$((k + 1))
  STICK_POSE="$x,$y,$z,$t" STICK_MORE_MM="$m" NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "toothpick" > $L.logs/$k.log 2>&1
  echo "$x,$y,$z,$t,$m $k $?" >> $L.rows
done < "$2"
git checkout -q -- src public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" > $L.done || echo "TREE NOT BACK" > $L.done; date -u +%H:%M:%S >> $L.done
