#!/usr/bin/env bash
# THE STAND-IN'S PROOF (rulings B1012, 6 and B1033, 3a): the built film hand written out as one unrigged mesh in
# another scale, with other axes, in another place, goes through the tool and is posed beside the built one by the
# page's own poser. Four stand-ins: as the bones lie; the four fingers spread as the spread stills; the right hand
# spread, given as the right; and another hand
# (spread, 0.5 mm fatter, 60,000 triangles), which tells what the tool does with points that are not the built hand's.
#   bash pipeline/hands_intake/prove_stand_in.sh <folder for the numbers>
# From a clean commit only: each numbers file gets a record beside it that names the commit. The GLBs stay in /tmp.
set -euo pipefail
out="${1:?a folder}"; work="${WORK:-/tmp/hands_intake_proof}"
[ -z "$(git status --porcelain)" ] || { echo "the tree has changes: commit first"; exit 1; }
commit="$(git rev-parse HEAD)"; mkdir -p "$out" "$work"
record() { printf '{\n "made": "%s",\n "agent": "%s",\n "commit": "%s",\n "what": "%s",\n "command": "%s"\n}\n' "$(TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT')" "${VRPOKER_AGENT:-unknown}" "$commit" "$2" "$3" > "$1.record.json"; }
for case in bind spread rightin other; do
  flags="--pose bind"; [ "$case" = spread ] && flags="--pose spread"; [ "$case" = rightin ] && flags="--pose spread --side right"; [ "$case" = other ] && flags="--pose spread --fat-mm 0.5 --tris 60000"
  given=left; [ "$case" = rightin ] && given=right
  python3 pipeline/hands_intake/stand_in.py $flags --out "$work/stand_$case.glb" | tail -1
  set +e; python3 pipeline/hands_intake/intake.py --in "$work/stand_$case.glb" --side $given --out-dir "$work/out_$case" --report "$out/${case}_intake.json" > "$out/${case}_intake.txt" 2>&1; code=$?; set -e
  echo "[proof] $case: the tool's exit $code (2: a bar missed)"; grep -E "PASS|MISS|fit:|turn, round 3|MB," "$out/${case}_intake.txt" || true
  sed -i "s#$work/##g" "$out/${case}_intake.json" "$out/${case}_intake.txt"
  record "$out/${case}_intake.json" "the intake's own numbers for the stand-in '$case' ($flags)" "intake.py --in stand_$case.glb"
  for side in left right; do for tier in film rough; do
    npx tsx pipeline/hands_intake/prove.mts --side $side --was public/models/hands/$side-hand.film.glb --now "$work/out_$case/$side-hand.$tier.glb" --json "$out/${case}_${side}_${tier}_prove.json" | tail -1
    # ruling B1052, 2: a hand that is not the built surface, no point over 2 mm off at any of the four poses.
    # Ruling B1065, 1: the right is read twice, against today's right and against the left's mirror (Brandon's right
    # will be his left's mirror: the tool's right of the stand-in 'bind', which is today's left mirrored and bound by
    # the tool); the bar is held on the second reading, the first is printed.
    said() { python3 -c "import json,sys; d=json.load(open(sys.argv[1])); n=d['pointsOver2MmOverThePoses']; print((('PASS' if n==0 else 'MISS') if sys.argv[3]=='bar' else 'READ')+' [proof] other, $side $tier, '+sys.argv[2]+': points over 2 mm off at the four poses: '+str(n)+'; over 1.5 mm: '+' / '.join(str(p['over1p5Mm']['points']) for p in d['poses'])+'; farthest '+str(d['mostPointByPointMm'] if isinstance(d['mostPointByPointMm'],(int,float)) else max(p['newToNearestOld']['mostMm'] for p in d['poses']))+' mm')" "$1" "$2" "$3"; }
    if [ "$case" = other ] && [ "$side" = left ]; then said "$out/${case}_${side}_${tier}_prove.json" "against today's left" bar; fi
    if [ "$case" = other ] && [ "$side" = right ]; then
      said "$out/${case}_${side}_${tier}_prove.json" "against today's right" read
      npx tsx pipeline/hands_intake/prove.mts --side right --was "$work/out_bind/right-hand.film.glb" --now "$work/out_$case/right-hand.$tier.glb" --json "$out/${case}_right_${tier}_prove_mirror.json" | tail -1
      said "$out/${case}_right_${tier}_prove_mirror.json" "against the left's mirror" bar
      sed -i "s#$work/##g" "$out/${case}_right_${tier}_prove_mirror.json"
      record "$out/${case}_right_${tier}_prove_mirror.json" "the stand-in 'other' through the tool, its right $tier file posed beside the left's mirror (the tool's right film file of the stand-in 'bind'): bind pose and three grips" "prove.mts --side right --was out_bind/right-hand.film.glb --now out_other/right-hand.$tier.glb"
    fi
    sed -i "s#$work/##g" "$out/${case}_${side}_${tier}_prove.json"
    record "$out/${case}_${side}_${tier}_prove.json" "the stand-in '$case' through the tool, its $side $tier file posed beside the built $side film hand by the page's poser: bind pose and three grips" "prove.mts --side $side --was public/models/hands/$side-hand.film.glb --now out_$case/$side-hand.$tier.glb"
  done; done
done
for side in left right; do
  npx tsx pipeline/hands_intake/prove.mts --side $side --was public/models/hands/$side-hand.film.glb --now public/models/hands/$side-hand.rough.glb --json "$out/built_${side}_rough_prove.json" | tail -1
  record "$out/built_${side}_rough_prove.json" "today's built $side rough hand beside the built $side film hand, the same measure: what the tool's rough file is read against" "prove.mts --side $side --now public/models/hands/$side-hand.rough.glb"
done
