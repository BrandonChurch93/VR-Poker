cd /tmp/vh/join
F="$(cat /tmp/vh/holes_faces.json)"
node src/world/bench/holes.mjs --tier rough --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/s3a --faces "$F" > /tmp/vh/s3a.log 2>&1
cp /tmp/vh/files/brow/vince-head.rough.glb public/assets/men/vince-head.rough.glb
node src/world/bench/holes.mjs --tier rough --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/s3b --faces "$F" > /tmp/vh/s3b.log 2>&1
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb public/assets/men/vince-head.rough.glb
