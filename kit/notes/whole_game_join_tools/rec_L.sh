#!/bin/sh
cd /tmp/wt/bis || exit 9
[ -z "$(git status --short)" ] || { echo "bis dirty: $(git status --short | head -3)" > /tmp/t_recordL.done; exit 7; }
git checkout -q --detach $(cat /tmp/TL.sha) || exit 8
git show HEAD:pipeline/look/film-lab-record.json > /tmp/rec_old30.json
S=$(TZ=America/Boise date +%H:%M:%S)
node tools/record-film-lab.mjs > /tmp/t_recordL.log 2>&1; RRC=$?
cp pipeline/look/film-lab-record.json /tmp/rec_new30.json
echo "record rc $RRC began $S ended $(TZ=America/Boise date +%H:%M:%S) on $(git rev-parse HEAD) differs from the committed record: $(cmp -s /tmp/rec_old30.json /tmp/rec_new30.json && echo no || echo YES)" > /tmp/t_recordL.done
git checkout -q -- pipeline/look/film-lab-record.json
