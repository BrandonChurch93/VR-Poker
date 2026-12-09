# seam trial d: chain6 A, then B, then behind_px on base c at the same commit (lead's B3272 (3): like for like)
J='{"jawsMoveNotUnderM": 0.0079, "lowestEdgeOfTheLipsSkinAlone": true}'
bash /tmp/vh/rr/chain6.sh d A "$J"
bash /tmp/vh/rr/chain6.sh d B "$J"
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; C8=$(git rev-parse HEAD | cut -c1-8); T=pipeline/heads/vince/tripo
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/m3 /tmp/vh/rr/out/behind_px.$C8.c.record.json > /tmp/vh/rr/c.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ out/work/vince_tripo/$C8/behind_px; touch /tmp/vh/rr/d_7
