# B14962 · Right-hand spray, left-hand lighter, both arms measured

The one authorized simulation passed on its first and only start. All 3,539 ticks from the opening through the next betting turn have both requested and in-game wrists within 560 mm of their leaned shoulders. Unlike B14957, the right hand picks up the can. The left reaches across for the ordinary table lighter, carries it back, flicks it, and holds it in front of the nozzle. No manual reassignment of a held object.

## Scope

Base c7b76b5f02d38d0390f1b47365a909325e90fa76, tree 6ab437634d7f057d3e702de812cf3728d9702368. Clean test 8671496b1f155dd36e1ef95d3bc787ea2967a896 changes only tests/flame-reach-b14962/reach.test.ts. 15 hashes and 14 keys verified on the external copy. 11 GiB free at launch. Strict targeted TypeScript check exit 0. Single invocation of node_modules/.bin/vitest run tests/flame-reach-b14962 with REACH_OUT set to a fresh external file stem: 1/1 passed (8.60 seconds test time), no retries.

Simulated finger poses, not actual hardware, a WebGL picture, a recorded audio performance or a scored shop.clip. The local sound manifest supplies timing. The area in front of the nozzle is empty; no targeted head response expected. The stock shop tests for center proximity, not ray intersection; this test measures the actual ray relative to inner flame data as an additional observation. Neither desktop accessibility nor arbitrary-angle collision behavior follows.

## Reach

Game reach option REACH.on enabled for this test and restored on exit. No change to the arm lengths, lean limits, grip or game rules. The input source computes head lean from the final requested wrists with leanFor and shoulderPull, including the previous physical wrists while the arms follow. It moves the input head and hands, never clips a measured distance or writes a world pose. Peak lean requested 265.233 mm, in game 265.233 mm rounded up, versus 350 mm allowed.

| Shoulder → wrist | Maximum, mm | Input tick | Over 560 mm |
|---|---:|---:|---:|
| Left requested | 540.0000 | 1175 | 0 |
| Left in game | 540.0001 | 1182 | 0 |
| Right requested | 540.0000 | 275 | 0 |
| Right in game | 540.0001 | 1857 | 0 |

Each row covers 3,539 samples. B14962.reach.json.gz contains one array per input tick: tick, requested head displacement, in-game head displacement, left requested distance, left in-game distance, right requested distance, right in-game distance. Distances in metres; each shoulder is shoulderOf(side) plus the matching head displacement vector from home, without any extra allowance. On the firing tick the in-game wrists were 429.94 mm left and 289.57 mm right.

## Input landmarks

Input tick T publishes world tick T+1. B14962.json preserves touches, slide endpoints, receipt, nozzle, flame, hand changes, speaking intervals, work and poker events. B14962.log is raw Vitest output.

- Right index: open 297, Bad ideas 399, hairspray 504, Buy 605, Back 707. Debit $20 at 606, Sal takes stack.You.14 and stack.You.12 at 728 with zero remaining. Slide of bought.1 at world 1058–1135, delivered 1136. Cash $200 → $180.
- Left lighter held 1192, right bought.1 held 1335, flick 1447. Purchase replies G4.01 Donnie 1287–1437 and G4.02 Sal 1428–1495.
- One use.hairspray.fire at 1531. First positive usePieces sample, world 1532: inner flame 70.20 mm forward, 2.22 mm off axis, centers 138.19 mm apart, wrists 237.67 mm apart, full grips, all three heads outside the stream. 41 positive fire samples through 1572, then zero. No ordinary wet spray event.
- Left release and lighter shut 1748; right release 1893; both at rest 1936. All G4.m04 lines set off by 1531. G4.05 Donnie 1744–1991, G4.06 Sal 2036–2371, G4.07 Vince 2416–2484. Each was observed speaking through end minus one, absent at end, no cut. Ante still pending, no temper change.
- Physical ante motion starts 2485. Left takes stack.You.13 at 2517 and releases 2587; player ante accepted 2664. Deal events 2964 and 2965. Final world tick 3539: pending You turn, both hands empty, $170, pot and seat money agree.

## Capture handoff

B14962.inputs.json.gz is gzip of the exact JSON ScriptRow array. Verified consecutive ticks 0–3538 with both hands tracked and 175 joint numbers per hand; no presses, moves, holds or sentTo. SHA-256 uncompressed 5d0c5c363f8f5ff3c840afc866aa20a8ec38498cc5617f4108a81af786f54f5e; compressed 0183669c9f045657d12f76d09c866d5533fa08349cc88451ce239b01035ff2e1. Reach file SHA-256 810d59f101cda0f24001cbc2578199373fa1bd517c92a0d323aa44643966cdab.

For a separately authorized playback, use fresh night.later seed 1987, byHands true, autoplay false, handsReach=1, 60 Hz, unchanged rows and the same product. The acquisition mode was live. The rows are not a world take. Replay parity, visibility and framing remain unverified; compare the landmarks before relying on a later capture. From tile to first G4.m04 line is 1,240 ticks, over 20 seconds, not one continuous eight-second clip.
