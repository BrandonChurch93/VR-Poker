# B15822 · review.hand seed 27 · offline levels

Both measured limits held for this take only. This is not a listening verdict, complete-playback claim, live test, seed suite or finished-film measurement.

## Input and controls

Clean detached agent/b15811-played commit 7efaebf1373340255014d140fe6ee6024e8f548a, root bd0e3047e1373d19a6a1603e89b6f0ca9b558141, src 5fde63c5d88b305b0090bfab155226d400aed28f, src/sound add19964c73913a46ddf5016648b5342acaf0cfa, public 9b3d275849ff1fefce3391349e7805eee86095b0. Node 20.20.2, existing dependencies. VRPOKER_REFERENCE_COPY pointed only to an external verified out/ copy: tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 16/16 blobs, 15/15 manifest hashes, 14/14 configured names, manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83.

Serial starts on Dec 21 2026 UTC. Before each: clean status, disk available > 5368709120 bytes and MemAvailable > 5242880 KiB. Target/hard seconds: take 120/240, nightguard 150/300, takepeak 90/180. Retry and checks used timeout with 3 s termination grace inside the cap.

1. `npm run -s take -- --preset review.hand --seed 27`: #1 exit 1 in 2.005 s (see first.md). Six missing tracked JSON inputs, 105038 bytes. preflight.log lists all restored paths, verified blob IDs and eight static imports. No code change. Same command #2 exit 0 in 59.515 s, 9600 ticks, startTick 7761. Printed and independently read SHA-256 agree.
2. `npm run -s sound:nightguard -- --take out/work/takes/review.hand.s27.take.json --page`: exit 0 in 34.341 s.
3. `npm run -s sound:takepeak -- --take out/work/takes/review.hand.s27.take.json`: exit 0 in 25.169 s. Clean status afterward.

## What the records say

Raw L/R +1.389171/+1.180710 dBFS; raw peak tick 8721 in A7.09 stretch. Limiter on, 934 → 0 samples above −1.35 dBFS, 14 stretches (none without voice), deepest −2.739171 dB, no deviation from limiter function. Repeated unguarded render differs by up to 1.192e−7; not bit exact. Separate pre-limiter M37 count: 16 holds, 0.574146 s, deepest −2.189171 dB. Nightguard page held true, top −1.34999847 dBFS, zero over.

Takepeak guarded L/R −1.34999787/−1.34999908 dBFS, tick 3728 (Vince, beds, radio). −1.125 dBTP versus −1, −21.0092 LUFS integrated; zero samples over −1 dBFS (hair 0.00001 dB), verdict exit 0, no faults. No guard time unseen. 161 s including tail; no standUp. Timing from list inferred by the tools, not recorded as such in the take.

84 files, 628 rows, 317 started, 230 too late. First eight retained examples: fan.tick 79/159/239/319, money.push 150/180/210, cloth.satin 252. One voice gain held by peak (ID not reported); held unheard, unknown, not fetched, not loaded, no level and skipped all zero. No attribution of lateness beyond recorded examples. Full per-stretch IDs in the nightguard JSON.

## SHA-256

- review.hand.s27.take.json (excluded): 7872e4dbadd66617d791a5d1bf3b55f1fcb4fdb0bab11bcca157071dd53403be
- nightguard.take.review.hand.s27.json: 2a68604fddf38878271b8969fd0063749e8e9e87a0af2f2a9d8ca092ff91f1a5
- takepeak.review.hand.s27.json: 359a7842e7c693ab39c5539ba888f8cfb7f1363de1df40928a18216381e3618c
