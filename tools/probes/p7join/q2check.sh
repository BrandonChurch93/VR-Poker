#!/bin/bash
# scratch (B8524): when Q2's clip has ended, read it. Reads only; starts nothing.
cd "$(git rev-parse --show-toplevel)" || exit 1
while kill -0 23000 2>/dev/null; do sleep 5; done
echo "$(date -u +%T) p7-q2 process ended"; sleep 3
Q=out/work/clips/p7-q2.mp4; R=$Q.record.json; WANT=7459c5894f0d603749491e00d85c181b963311a972acac0f1d21ce86a59d57fc
tail -4 /tmp/q2.txt | cut -c1-300
[ -s "$Q" ] && [ -s "$R" ] || { echo "FAIL: no p7-q2.mp4 or record"; exit 1; }
echo "frames $(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$Q")"
node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log(JSON.stringify({drawnAlone:r.drawnAlone,first:r.drawnAloneMeasured.firstSha256,take:r.take.sha256,out:r.output.sha256,bytes:r.output.bytes,from:r.from,frames:r.frames,tier:r.tier,samples:r.samples,view:r.view,captions:r.captions,plates:r.captionsRead&&r.captionsRead.plates&&r.captionsRead.plates.frames,standIns:r.standIns,seconds:r.secondsThisRun,frameSeconds:r.frameSeconds,commit:r.commit,usedAgain:r.chunksUsedAgain},null,0))' "$R"
echo "mp4 sha256 $(sha256sum "$Q" | cut -c1-64) bytes $(stat -c %s "$Q")"; echo "record sha256 $(sha256sum "$R" | cut -c1-64)"
echo "take file $(sha256sum out/work/p7c/a/phase7.take.json | cut -c1-64) want $WANT"
echo "proof PNGs:"; sha256sum out/work/p7c/proof/q2/end/*.png out/work/p7c/stills/cut2.f2100.png out/work/p7c/proof/x2100/t21.f2100.png 2>&1 | cut -c1-140
echo "tree $(git rev-parse --short=9 HEAD) $(git branch --show-current), $(git status --porcelain | wc -l) changed; free $(df -BM --output=avail . | tail -1 | tr -dc 0-9) MB"
