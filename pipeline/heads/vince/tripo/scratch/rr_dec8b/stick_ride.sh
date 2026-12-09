#!/usr/bin/env bash
# stick_ride.sh <name> <file, a line each: x,y,z in mm,turn about z in degrees,mm added to the stick's length at its outer end[,mm cut off its inner end];{"shape": [mm x, mm y, mm z] added to the file's move of the stick at that shape, ...}>
# A print for the stick's solve (lead's B4411 B, B4505): the toothpick's five rows of tests/faces.head.vince.test.ts on both tiers at one pose with the stick's moves a shape (the node's extras.rideM)
# changed in the reading alone. No gate, nothing committed in src/faces, no head file changed. In the scratch merge /tmp/vh/join alone, put back after: the faces' 70206af5d's change of src/faces is
# laid on; this tree's test file is laid over the merge's with three lines changed for the print: the pose comes from the environment in place of src/faces/names.ts OWN_POSE.Vince; the stick's middle
# line is made longer or shorter at its outer end by the mm given; and the moves given are added to the file's. It also prints the faces' own laugh and his closed faces once, with the file's moves.
# And at each tenth of the faces' own laugh's rise it prints (STICK_RISE): the tenth, mm the stick at its thickest stands clear of the lower jaw's skin and where along it, mm from its middle line to the
# nearest of the upper teeth and where along it. Read with stick_grid_read.py <name> and stick_ride_read.py <name>. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; L=/tmp/vh/rr/grid.$N; W=/home/user/workspace/VR-Poker; cd "$G"; rm -f $L.done $L.rows; rm -rf $L.logs; mkdir -p $L.logs
git status --porcelain | grep -v node_modules > $L.before; git rev-parse HEAD > $L.tree; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb >> $L.tree
git -C $W show 70206af5d -- src/faces | git apply - 2> $L.apply; echo "apply $?" >> $L.apply
cp $W/tests/faces.head.vince.test.ts tests/
python3 -B - <<'PY' || { echo "the three lines were not found" > $L.done; git checkout -q -- src public tests pipeline; exit 1; }
p = "tests/faces.head.vince.test.ts"; s = open(p).read()
a = "const FACES_OWN_POSE: OwnPose | null = (facesNames as unknown as { OWN_POSE?: Record<string, OwnPose> }).OWN_POSE?.Vince ?? null;"
b = "const far = hi - lo;"
c = "const at = rideOf(part.translation, rideMOf(part.extras) ?? {}, face);"
assert s.count(a) == 1 and s.count(b) == 1 and s.count(c) == 1
s = s.replace(a, "const GP = (process.env.STICK_POSE ?? '').split(',').map(Number); const FACES_OWN_POSE: OwnPose | null = { offsetM: [GP[0]! / 1000, GP[1]! / 1000, GP[2]! / 1000], turnZRad: (GP[3]! * Math.PI) / 180 };"
    " if (tier === 'film') console.log('STICK_FACES ' + JSON.stringify({ laugh: FACES_OWN_LAUGH, laugh050: LAUGH_AT_JAW_050, rest: FACES.rest, scowl: FACES.scowl, sideEye: FACES.sideEye, smile: FACES.smile }));")
s = s.replace(b, "const CUT = Number(process.env.STICK_INNER_CUT_MM ?? 0) / 1000; inner = [inner[0]! + CUT * dir[0]!, inner[1]! + CUT * dir[1]!, inner[2]! + CUT * dir[2]!]; const far = hi - lo - CUT + Number(process.env.STICK_MORE_MM ?? 0) / 1000; outer = [inner[0]! + far * dir[0]!, inner[1]! + far * dir[1]!, inner[2]! + far * dir[2]!];")
s = s.replace(c, "const RM: Record<string, number[]> = { ...((rideMOf(part.extras) ?? {}) as Record<string, number[]>) }; for (const [name, d] of Object.entries(JSON.parse(process.env.STICK_RIDE ?? '{}') as Record<string, number[]>)) { const m = RM[name] ?? [0, 0, 0]; RM[name] = [m[0]! + d[0]! / 1000, m[1]! + d[1]! / 1000, m[2]! + d[2]! / 1000]; } const at = rideOf(part.translation, RM, face);")
d = "        through[(k / 10).toFixed(1)] = { upperTeeth: upShown.length, lowerTeeth: lowShown.length };"
assert s.count(d) == 1
s = s.replace(d, d + " { const G = globalThis as unknown as { stickRise?: string[] }; if (k === 0) G.stickRise = []; const nj = nearestTo(stick.along, P, seat.kinds.lowerJaw!); const nu = nearestTo(stick.along, P, seat.kinds.upperTeeth!); G.stickRise!.push(`${(k / 10).toFixed(1)} ${mm(nj.m - stick.radius)} ${(nj.at * 0.5).toFixed(1)} ${mm(nu.m)} ${(nu.at * 0.5).toFixed(1)}`); if (k === 10) console.log(`STICK_RISE ${tier} ` + G.stickRise!.join('; ')); }")
open(p, "w").write(s)
PY
k=0
while IFS=';' read -r pose ride; do [ -z "$pose" ] && continue; k=$((k + 1)); IFS=, read -r x y z t m c <<< "$pose"
  STICK_POSE="$x,$y,$z,$t" STICK_MORE_MM="$m" STICK_INNER_CUT_MM="${c:-0}" STICK_RIDE="${ride:-{\}}" NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "toothpick" > $L.logs/$k.log 2>&1
  echo "$pose;$(echo "$ride" | tr -d ' ') $k $?" >> $L.rows
done < "$2"
git checkout -q -- src public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" > $L.done || echo "TREE NOT BACK" > $L.done; date -u +%H:%M:%S >> $L.done
