cd /tmp/vh/join
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb public/assets/men/vince-head.rough.glb
node src/world/bench/holes.mjs --tier rough --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out ${1:-/tmp/vh/n_rough1} --faces "$(cat /tmp/vh/holes_rl.json)" > ${1:-/tmp/vh/n_rough1}.log 2>&1
