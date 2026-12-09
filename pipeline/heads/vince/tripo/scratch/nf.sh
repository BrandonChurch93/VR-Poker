cd /tmp/vh/join
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.film.glb public/assets/men/vince-head.film.glb
node src/world/bench/holes.mjs --tier film --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out ${1:-/tmp/vh/n_film1} --faces "$(cat /tmp/vh/holes_rl.json)" > ${1:-/tmp/vh/n_film1}.log 2>&1
