#!/bin/sh
# Sal's film clip of D2.10 on the heads' merge 21 (eb3f11d8948fa78fff912b23fde46160ad6f6c26), the lead's B1476 (1):
# 105 frames, film tier, chunks of 15, the take by line at tick 0 of night.later seed 1987, the camera of Test Talk 20.
cd /tmp/look/heads
C=/tmp/look/mouth/c21
export VRPOKER_AGENT=sound_owner_ninth
TZ=America/Boise date '+%-I:%M:%S %p MT' > $C/sal.start
CLIP19_CAM='{"place":[0,1.25,0.898],"aim":[0.039,1.192,-0.859],"fov":26.3}' node tools/_scratch_clip19.mjs --take out/work/takes/line.D2.10.night.later.s1987.take.json --from 0 --seconds 3.5 --view eyes --tier film --format 1280x720 --chunk 15 --name tt21-sal-film --attached > $C/sal.log 2>&1
echo $? > $C/sal.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $C/sal.end
