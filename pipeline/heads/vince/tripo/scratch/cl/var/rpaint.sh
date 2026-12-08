# scratch: rough's paint at the laugh's still with jawOpen 0.36 laid, for candidate pairs (reads to choose shares; no proof)
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; TIER=${TIER:-rough}
sed -i "671s/jawOpen: 0.50,/jawOpen: 0.36,/" /tmp/vh/join/src/faces/live.ts
n=0
for d in "$@"; do
  W=/dev/shm/vh/tr/pw_$(basename $d)_$TIER; rm -rf $W; mkdir -p $W/paint
  python3 -B $T/lip_crest_paint.py $d/vince-head.$TIER.glb $W/$TIER.paint.glb > $W/p.log 2>&1
  (cd /tmp/vh/join && node pipeline/mouth/proofb29.mjs --man Vince --tiers $TIER --views cam --faces laugh --line C6.21 --head $W/$TIER.paint.glb --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out $W/paint > $W/d.log 2>&1) &
  n=$((n+1)); if [ $((n % 2)) = 0 ]; then wait; fi
done; wait
git -C /tmp/vh/join checkout -- src/faces/live.ts; rm -rf $T/__pycache__; touch /tmp/vh/rr/rpaint_done
