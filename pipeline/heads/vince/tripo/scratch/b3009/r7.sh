cd /home/user/workspace/VR-Poker
until [ -f /tmp/vh/b3009/done_r6 ]; do sleep 3; done
T=pipeline/heads/vince/tripo; M=/tmp/vh/mail157
C8=$(git rev-parse HEAD | cut -c1-8)
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/aa/r1 $M/behind_px.$C8.r.record.json > /tmp/vh/b3009/r7.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__; echo done > /tmp/vh/b3009/done_r7
