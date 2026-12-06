set -e
cd /home/user/workspace/VR-Poker; W=/tmp/earp/donnie; T=pipeline/look/bench/donnie_hair/ears_tripo
for s in "hisLeft 1" "hisRight -1"; do set -- $s
  .tools/blender/blender -b --python $T/ear_reduce.py -- --cut $W/ear_cut.film.$1.npz --side $2 --triangles ${FILM:-1400} --leastEdge 1.5 --splitY half --weldPast ${PAST:-1} --head /tmp/ears/n/donnie-head.film.glb --out $W/ear_low.film.$1.npz 2>&1 | grep SAID
  .tools/blender/blender -b --python $T/ear_reduce.py -- --cut $W/ear_cut.rough.$1.npz --side $2 --triangles ${ROUGH:-600} --leastEdge 2.5 --head /tmp/ears/n/donnie-head.rough.glb --weldIn 1.5 --weldLeast 1.0 --weldNear 5 --weldPast ${PAST:-1} --out $W/ear_low.rough.$1.npz 2>&1 | grep SAID
done
