# B15304 · Sal’s first shuffle after tonic

Base U `e6b26b725ec65f1f303e1af50750f91687817a7a`. Scope: the first head toss, not a new speech, a hand action, an asset change or an approval of appearance. Read kit/04-LOOK.md; verified 15 image digests (14 configured pictures plus contact sheet) on separate full copies under out/. 17 GiB available before each launch.

## Why the event

STATED: script/moments.json G5.m12, G5.15 says “he tosses his hair back first”; kit/addenda/001-shop-lines.md:110 replaces the shuffle remark. src/scenes/sal/built/PLAYED.md:174 assigns the head to the face. A body act requested on a line’s first step still needs a free actor (puppet/system.ts:1329–31,1359,1493); the deal cannot be delayed for it. The G5.15 face file has downward nods, not a preparatory lift.

At U, src/shop/items.ts:864–869 arms the first growth from bald; src/shop/engine.ts:1269–73 consumes that flag once. src/shop/system.ts stamps the actual tick only on true, clearing on initialization, new night and night over. The event is dispatched that tick, given next tick carrying the original cause (:810–826,854–860). The face reads that single stamp, not the queue or a line id. Only Sal with intact hair receives the bounded lift, without restarting at speech. Reduced face worlds need no shop. The shared pitch calculation precedes existing downward caps; the applied pitch wins, and the active face re-aims its eyes on the puppet grid.

## Measurements and attempt ledger

New scripted night.later, seed 1987, shipped voice list timings. Shop presses and an ante while G5.13 is speaking, not a replay of a gag or any historical physical purchase. The comparison is the same face and seated aim with and without the shop slice, not a second simulation. The scheduled G5.15 uses its shipped face data. No rendered body, audio playback, physical controls or headset measured.

MEASURED: `node_modules/.bin/vitest run tests/B15304/first-toss.test.ts`, three starts total, spent:

1. Harness error: compared stepped face eyes to a re-aim at the raw tick. Supplied the same stepped tick to both; retained exact equality.
2. U red: expected a distinct upward toss of at least 6°, measured 0°.
3. Product green: 1/1 passed, peak 10°. Identical test blob on 2 and 3: `822b96e6e0b3f574c37327916c1493c4d89b510f`.

| Observed | U | With cue |
| --- | ---: | ---: |
| Shuffle raised / given / Sal shuffle action since | 1126 / 1127 / 1128 | 1126 / 1127 / 1128 |
| Pot stacks / player stacks / available dollars | 4 / 16 / 160 | 4 / 16 / 160 |
| Scheduled G5.15 start / delay from event | 1525 / 399 | 1525 / 399 |
| Extra upward pitch, first / peak / last active tick | none | 1128 / 1140 / 1163 |

MEASURED: stepped lifts in degrees at ticks 1128 through 1160 every four ticks, rounded: 0.74, 5.00, 9.26, 10.00, 9.72, 7.84, 5.00, 2.16, 0.28. Back at baseline 1164. Peak head pitch 0.134739 rad down at maximum lift; 10° is relative to ordinary gaze, not above horizontal. Sampled first second and speech onset through +32 ticks, not the entire intervening wait. Checked turn and face head agreement, applied head/eyes, untouched other men, and physical money against game at the two endpoints.

Targeted typecheck: first CLI call rejected by TS5112; explicit file mode then exposed a FaceWorld/BodyWorld shop-type conflict. Kept the optional read local to the face instead. Third invocation exited 0:

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts src/{core/world,faces/face,faces/types,shop/system}.ts tests/B15304/first-toss.test.ts
```

## Limits

Historical only: B15081 `7d2e8ae6977a7c22cc3beea357963a5786ab435b`, deliver/looks/B15081/cells.json, seven Sal gaps +347, five +175, +63. No original head readings. All exceed this lift window, but they were not replayed. “Starts it” has no guaranteed lead: src/talk/engine.ts:971–977,1097–1105,1208–25 and triggers.ts:502–518 allow immediate eligibility upon delivery or a delay behind other speech. Level 1 can go first; level 2 does not stale like levels 3–4. Leaving can drop the waiting line (:1606–08). An early line may overlap the toss. No prediction or delay added. Other seeds, clipped or regrown hair, resets, long nights and real head meshes not experimentally checked. Not a full suite, quality or release gate.
