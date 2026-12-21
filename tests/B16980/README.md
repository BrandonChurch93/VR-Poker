# B16980 — offline five-cue delta

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Sal F1.10, .11, .12 (breath only), .14 and Donnie F1.43. Human identity, perceptual quality and mix UNKNOWN; no approvals. No runtime, canonical alias, register or stock edits. Never ship this overlay or treat capsule proposals as authorizations. ElevenLabs 0/0 credits.

## Use in a fresh isolated checkout

Use an already verified reference copy in out/ via VRPOKER_REFERENCE_COPY. Keep at least 5 GiB free plus 256 MiB projection. No dependencies to install. The private archive must have SHA-256 181de66193bc3baf3e15b0f4fbe628bc35bb1f0d4bac2514b42eb0ac33ccc143. Verify it first, then extract only under a fresh, unlinked out/work directory.

~~~sh
mkdir -m 700 -p out/work
tar --no-same-owner --no-same-permissions -xzf "$ARCHIVE" -C out/work
node tests/B16980/delta.mjs stage
node tests/B16980/delta.mjs controls
~~~

Input out/work/B16980-pack contains 30 files plus delta.json. The helper reconstructs the two aggregate files from stock and ordered insertions, verifies both hashes and writes only to a new out/work/B16980-stage. Map its public subtree over an isolated stock copy for offline development only. The five canonical silent faces stay in stock. The review subtree is not public. No new trigger, player, schedule or authorization is provided.

## Evidence and limits

MEASURED: 15 reference checksums, 14 configured keys. B16965 closure 45aeafdd33112fb2f8f367eb368f12c2535537df and audio/records/B16967.csv identify each same-row private cut. The source hashes were compared between records; the actual cut bytes and cut metadata were compared to stock. B16918 receipt 8527da032ad912b87b9dccc2558c32fa98f994ec matched all 30 non-aggregate hashes; none of the five uses levelled PCM. B16977 provided the five-cue capsule. No encoding, regeneration or playback repeated here.

Reconstruction in memory matched the capsule hashes (635 to 640 voice records). Both codec files per cut decoded as 48 kHz mono. The sample peaks in measure.json are before mixer gain, not true peaks. The two timing sidecars for each cut agree, pulse data matches cut metadata, and each non-silent alias has active jaw frames, edge rest and marks. Pulse-driven mouth metadata is not a checked spoken-word alignment. No inference about event timing or listening.

Start 1 setup passed. Start 2 ran the pack command below with Node 20, ffprobe and ffmpeg, then wrote the private delta; its SHA-256 was subsequently pinned as an extra assertion. Start 3 produced the normalized archive but tar comparison stopped on normalized owner, group and time differences before the stage and controls commands. Neither command has been executed here. No further starts. Do not report disk reconstruction, archive round-trip or negative controls as passed.

## Producer recipe (not required to consume)

Only with the two pinned Git evidence blobs available offline and the original B16977 private transfer (SHA-256 ce7cf85b01161c13fc060eaf86c19cd3e7c692d8ea15af427781fee14bde3d89) under a fresh out/work/B16980-input. The capsule file, cut pairs, canonical faces, review records and staged public subtree are required. Keep all output private.

~~~sh
umask 077
node tests/B16980/delta.mjs pack
tar --sort=name --format=ustar --mtime=@0 --owner=0 --group=0 --numeric-owner -C out/work -cf - B16980-pack | gzip -n -9 > out/work/B16980-pack.tar.gz
~~~
