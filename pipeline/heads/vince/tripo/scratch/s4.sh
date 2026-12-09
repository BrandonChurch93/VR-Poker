cd /tmp/vh/join
F="$(cat /tmp/vh/holes_rest.json)"
cp /tmp/vh/files/rough_before_carry.glb public/assets/men/vince-head.rough.glb
node src/world/bench/holes.mjs --tier rough --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/s4a --faces "$F" > /tmp/vh/s4a.log 2>&1
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb public/assets/men/vince-head.rough.glb
sha256sum public/assets/men/vince-head.rough.glb > /tmp/vh/s4b.sha
node src/world/bench/holes.mjs --tier rough --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/s4b --faces "$F" > /tmp/vh/s4b.log 2>&1
