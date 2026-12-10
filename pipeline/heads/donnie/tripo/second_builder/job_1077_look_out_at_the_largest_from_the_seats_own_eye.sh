#!/bin/bash
# B5834 (3) One, the second half: at the largest look-out weight of play (the probe's two looks, 5 ticks old), the rough drawn from the
# seat's own eye at the game's size (config/showcase.json: formats.seatFovDegrees 70, formats.preview 1280 by 720; the eye aimed at his
# head), with the standing rough, with the scratch copy without the 45 named triangles, and with a scratch copy in which EVERY triangle
# of area 0 at rest draws nothing. Scratch stills, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b5; W=/dev/shm/rr3/lo; L=$G/lo.log; : > $L; mkdir -p $W
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
T=$S/ring_still_with_the_looks_from_point_and_age.mjs
one() { # name head drawer look from
  xvfb-run -a node $T --root /tmp/w/j2 --tier rough --head $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look $4 --from $5 --into 5 --px 1280,720 --fov 70 --drawer $3 --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null
  say "$1 exit $? $(python3 -c "import json;r=json.load(open('$W/$1.png.record.json'));print(json.dumps(r.get('eyeShapesThePageHadSetAtTheStill')))" 2>&1 | cut -c1-260)"
}
R="-0.0012,1.2689,-0.5884 0,1.2,0.9"; Lk="0,1.2,0.9 0,1.1362,0"
for d in gl ss; do
  one R.with.$d /dev/shm/t/w7.rough.glb $d $R; one R.less673.$d /dev/shm/sh/a0/rough.less673.glb $d $R
  one L.with.$d /dev/shm/t/w7.rough.glb $d $Lk; one L.less673.$d /dev/shm/sh/a0/rough.less673.glb $d $Lk
done
one R.again.gl /dev/shm/t/w7.rough.glb gl $R; one R.less45.gl /dev/shm/sh/a0/rough.less45.glb gl $R; one L.less45.gl /dev/shm/sh/a0/rough.less45.glb gl $Lk
cd $S && python3 -B stills_px_that_differ_with_their_places.py --pair R.gl.twice=$W/R.with.gl.png,$W/R.again.gl.png --pair R.gl.less45=$W/R.with.gl.png,$W/R.less45.gl.png --pair R.gl.less673=$W/R.with.gl.png,$W/R.less673.gl.png --pair R.ss.less673=$W/R.with.ss.png,$W/R.less673.ss.png --pair L.gl.less45=$W/L.with.gl.png,$W/L.less45.gl.png --pair L.gl.less673=$W/L.with.gl.png,$W/L.less673.gl.png --pair L.ss.less673=$W/L.with.ss.png,$W/L.less673.ss.png --split 640 --out $G/lo.px.json >> $L 2>&1
rm -rf __pycache__; say "px read exit $?; j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
