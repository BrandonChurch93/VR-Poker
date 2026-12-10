# lib103.sh (b5758/BARS_r6.md): what base103.sh and run103.sh share; b5718/run102.sh's own lines with the names changed. Everything into /dev/shm.
set -u; R=/home/user/workspace/VR-Poker; D=$R/pipeline/mouth/trials/b5758; T=$R/pipeline/mouth/trials; O=/dev/shm/mi/vt103; C=/dev/shm/c79; export PYTHONDONTWRITEBYTECODE=1 TMPDIR=/dev/shm/mi/tmp; mkdir -p $O
FILM=/dev/shm/mi/vt102/VT102f/vince-head.film.glb; V95=/dev/shm/mi/vt95/VT95r/vince-head.rough.glb; CR=/dev/shm/mi/vt95/ctl/vince-head.rough.glb; NEW=$O/VT103r/vince-head.rough.glb; BACK=d3a519d4ece0ea66d0c7b7016f72f82fbd3cad6b
OWN="tests/faces.b3670-vince-opening.test.ts tests/world.vince.mouth-switch.test.ts tests/mouth.bake.test.ts tests/pipeline.mouth.bytes.test.ts"
shas() { echo "(U8) $1: the carried film VT102f $(sha256sum $FILM | cut -c1-8); the rough VT95r $(sha256sum $V95 | cut -c1-8); the carried rough $(sha256sum $CR | cut -c1-8); agent/mouth-inside-carried on origin now: $(cd $R && git ls-remote origin refs/heads/agent/mouth-inside-carried | cut -c1-8)"; }
fin() { cd $C && [ "$(git rev-parse HEAD)" != "$BACK" ] && { git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb 2>/dev/null; git checkout -q --detach $BACK; }; echo "the scratch clone is at $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; shas after; echo "$1" > $O/$ME.done; echo "$(TZ=America/Boise date '+%-I:%M:%S %p') the end ($1): root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; exit $2; }
chk() { fr=$(df -m / | awk 'NR==2{print $4}'); fs=$(df -m /dev/shm | awk 'NR==2{print $4}'); fl=$(cut -d' ' -f1 /proc/loadavg); fm=$(free -m | awk 'NR==2{print $7}')
  echo "$(TZ=America/Boise date '+%-I:%M:%S %p') before $1: root $fr MB, /dev/shm $fs MB, load $fl, memory $fm MB"
  [ "$fr" -ge 350 ] && [ "$fs" -ge 900 ] && [ "$fm" -ge 1500 ] && awk "BEGIN{exit !($fl <= 4)}" || { echo "STOPPED before $1 (U9)"; fin stopped 7; }; }
vt() { node node_modules/vitest/vitest.mjs run --project unit $2 --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1: exit $?, $(( $(date +%s) - t0 )) s"; [ -s $O/$1.json ] || { echo "STOPPED: no file $1.json; $(tail -2 $O/$1.log | cut -c1-200)"; fin norows 4; }; }
rd() { python3 $D/read103.py "$@" || { echo "STOPPED: read103.py $* : a bar NOT MET (or the tool stopped); the chain ends here"; fin "notmet-$1" 8; }; }
tree() { cd $C && git checkout -q --detach b581e6db7d37679ff6d6a1959c96f95dabb93501 || { echo "STOPPED: checkout failed"; fin checkout 3; }; echo "the base tree: HEAD $(git rev-parse HEAD); status: $(git status --short | tr '\n' ' ')"; }
rows() { # rows <tag> <rough file>: the four files, then the 47 rows, with the carried film VT102f and that rough in the heads' places; heads put back
  cd $C; chk "(U7) the four files, $1"; cp $FILM public/assets/men/vince-head.film.glb; cp $2 public/assets/men/vince-head.rough.glb; echo "heads in place: film $(sha256sum public/assets/men/vince-head.film.glb | cut -c1-8), rough $(sha256sum public/assets/men/vince-head.rough.glb | cut -c1-8)"; t0=$(date +%s); vt own.$1 "$OWN"
  chk "(U7) the 47 rows, $1"; t0=$(date +%s); vt rows.$1 tests/faces.head.vince.test.ts
  git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; echo "heads put back; status: $(git status --short | tr '\n' ' ')"; }
draw() { # draw <label> <glb> <wide|laugh> <fov>
  fn=$([ $3 = laugh ] && echo laugh || echo aaWidest); P=/dev/shm/mi/lit/$1/vince_rough_cam_$fn.png; [ -e $P ] && { echo "the still $1 $fn is there already"; fin there 6; }
  cd $C; chk "the draw $1 $3 $4"; bash $T/b5288/tongue/drawlit94c.sh $1 rough $2 $3 $4 > $O/draw.$1.$3.out 2>&1; grep " s; " $O/draw.$1.$3.out | cut -c1-200
  if grep -q FAILED $O/draw.$1.$3.out || [ ! -f $P ]; then echo "STOPPED: the draw $1 $3 failed; no second try"; tail -3 $O/draw.$1.$3.out | cut -c1-300; fin drawfailed 5; fi
  echo "$1 $fn: $(stat -c %s $P) B, sha256 $(sha256sum $P | cut -c1-16)"; cd /dev/shm/mi; }
