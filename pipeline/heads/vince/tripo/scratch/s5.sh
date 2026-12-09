# s5.sh <out>: rough from the seat at 3x in the game's scene (rest) and the film eyes at 4x from the front, side by side in time
cd /tmp/vh/join; O=$1; mkdir -p $O
cp /home/user/workspace/VR-Poker/public/assets/men/vince-head.rough.glb public/assets/men/vince-head.rough.glb
sha256sum public/assets/men/vince-head.rough.glb > $O/rough.sha
(node src/world/bench/holes.mjs --tier rough --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out $O --faces "$(cat /tmp/vh/holes_rest.json)" > $O/seat.log 2>&1 &
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render $O out/work/vince/vince-body.film.glb ${2:-16} "frame:Z:front:1200x896:0.000200,-0.045000,0.012000:0.137096:eyeLookDownLeft=0.12,eyeLookDownRight=0.12,mouthPressLeft=0.3,mouthPressRight=0.3,mouthFrownLeft=0.25,mouthFrownRight=0.3,browOuterUpLeft=0.25,vince_toothpickBite=0.5" > $O/z.log 2>&1 &
wait)
