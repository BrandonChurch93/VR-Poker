cd /home/user/workspace/vr
git rev-parse HEAD
node /tmp/k/thirteen/form/draw10.mjs /tmp/k/thirteen/form/a rough 2>&1 | tail -4; sleep 10
node /tmp/k/thirteen/form/draw10.mjs /tmp/k/thirteen/form/a film 2>&1 | tail -4
echo DONE $(TZ=America/Boise date '+%-I:%M:%S %p')
