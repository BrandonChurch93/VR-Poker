#!/bin/bash
# scratch (B8524): when Q1's clip has ended, check it and the take, and only then begin Q2 with its proof watchers.
# Starts nothing if any check fails. Log: out/work/p7c/next.log
cd "$(git rev-parse --show-toplevel)" || exit 1
export VRPOKER_REFERENCE_COPY=$PWD/out/work/refcopy
L=out/work/p7c/next.log; say() { echo "$(date -u +%T) $*" >> $L; }
TAKE=out/work/p7c/a/phase7.take.json; WANT=7459c5894f0d603749491e00d85c181b963311a972acac0f1d21ce86a59d57fc
say "waiting for process 28992 (p7-q1)"
while kill -0 28992 2>/dev/null; do sleep 5; done
say "p7-q1 process ended"
Q=out/work/clips/p7-q1.mp4; R=$Q.record.json; bad=0
[ -s "$Q" ] && [ -s "$R" ] || { say "FAIL: no p7-q1.mp4 or record"; exit 1; }
frames=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$Q")
[ "$frames" = 1053 ] || { say "FAIL: $frames frames, not 1053"; bad=1; }
rec=$(node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));console.log([r.drawnAlone,r.take.sha256,r.output.sha256,r.drawnAloneMeasured.firstSha256].join(" "))' "$R")
set -- $rec
[ "$1" = true ] || { say "FAIL: drawnAlone $1"; bad=1; }
[ "$2" = $WANT ] || { say "FAIL: record take $2"; bad=1; }
[ "$3" = "$(sha256sum "$Q" | cut -c1-64)" ] || { say "FAIL: mp4 sha is not the record's"; bad=1; }
[ "$(sha256sum $TAKE | cut -c1-64)" = $WANT ] || { say "FAIL: take file changed"; bad=1; }
[ "$(git rev-parse --short=9 HEAD)" = 60f96dcea ] && [ -z "$(git status --porcelain)" ] || { say "FAIL: tree is not clean at 60f96dcea"; bad=1; }
free=$(df -BM --output=avail . | tail -1 | tr -dc 0-9); [ "$free" -ge 5600 ] || { say "FAIL: free disk $free MB"; bad=1; }
others=$(pgrep -fc "tools/clip.mjs --take|tools/clip.mjs --preset" || true); [ "${others:-0}" -le 1 ] || { say "FAIL: $others clips already drawing here"; bad=1; }
say "Q1: frames $frames, drawnAlone $1, take ${2:0:12}, mp4 ${3:0:12}, first frame ${4:0:12}, free $free MB, other clips ${others:-0}"
[ $bad = 0 ] || { say "Q2 NOT begun"; exit 1; }
[ -e out/work/clips/p7-q2 ] || [ -e out/work/clips/p7-q2.mp4 ] && { say "Q2 NOT begun: p7-q2 already exists"; exit 1; }
mkdir -p out/work/p7c/proof/q2
(bash out/work/p7c/proof/grab.sh out/work/clips/p7-q2 chunk-0000 out/work/p7c/proof/q2 1050 3 &)
(bash out/work/p7c/proof/grab.sh out/work/clips/p7-q2 chunk-0070 out/work/p7c/proof/q2/end 2100 3 &)
say "Q2 begun"
exec node tools/clip.mjs --take $TAKE --from 1050 --seconds 35.1 --view eyes --tier rough --format preview --captions --shipped --name p7-q2 --attached > /tmp/q2.txt 2>&1
