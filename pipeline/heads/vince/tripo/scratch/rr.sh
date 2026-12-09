# draw rough and film of the working tree's head files from the seat at 3x: rr.sh <stem>
cd /tmp/vh/join
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb public/assets/men/vince-head.rough.glb
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.film.glb public/assets/men/vince-head.film.glb
sha256sum public/assets/men/vince-head.rough.glb public/assets/men/vince-head.film.glb > $1.sha
mkdir -p $1_rough $1_film
node src/world/bench/holes.mjs --tier rough --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out $1_rough --faces "$(cat /tmp/vh/holes_rl.json)" > $1_rough.log 2>&1
node src/world/bench/holes.mjs --tier film --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out $1_film --faces "$(cat /tmp/vh/holes_rl.json)" > $1_film.log 2>&1
