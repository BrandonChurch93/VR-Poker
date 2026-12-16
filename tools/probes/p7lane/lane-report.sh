#!/bin/bash
# What a finished lane sends back with its file (B8679): counts and hashes only.
#   bash PATH/lane-report.sh LANE        run from the top of the lane tree
set -euo pipefail
n=p7h1-lane$1; f=out/work/clips/$n.mp4
node -e '
const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));
const p=s.plan, d=s.done||[];
console.log(`${s.name}: frames ${p.from} to ${p.from+p.frames-1} (${p.frames}), chunks ${d.length} of ${p.chunks.length}, finished ${s.finishedAt||"NO"}, failed ${s.failed||"no"}, draw ${s.drawSeconds} s`);
console.log(`commit ${s.site.commit}; site ${s.site.sha256}; take ${s.take&&s.take.sha256}`);
console.log(`first chunk ${d[0]&&d[0].sha256}; last chunk ${d.length&&d[d.length-1].sha256}; file ${s.outputSha256}`);
' out/work/clips/$n/clip.state.json
echo "file $f: $(stat -c %s $f) bytes, sha256 $(sha256sum $f | cut -c1-64), frames $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $f)"
echo "tree changes: $(git status --porcelain | wc -l); free $(df -m . | tail -1 | awk '{print $4}') MB"
