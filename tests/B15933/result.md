# B15933 / B15939 — pat placement and H1.08

One new focused unit file, start 1 only, **8/8 passed**, exit 0 on 2026-12-21 at 01:12 MT. This checked the sound log and gaze target, not rendered eyes or audible playback.

- Base Y: f1e119bb229cabc877cbbcf7c7e5446492b1e2c6, tree e5edf8cf291fe2b3467de9aab895ede18091b9fe.
- Direct product child: 813b8957e21f6a2ac2ad5c3a14457c007df2544b, tree 59762da32e55d8010ac7a7530674258467af7041. Scope: src/shop/{hears,engine,system}.ts, src/core/{pat-contact,world}.ts, src/game/game.ts (private contact carry at emit), src/scenes/men/{physicals,lineacts}.ts.
- Tested observer: 0717629933d5cdf03e751403ffc86b957005db82, tree f17a0cbe7af51771630309689ae42054ad6a1e20. Only addition over product: tests/B15933/contact.test.ts, blob aeb4b018173c474e90e73e449a8a6749dd856b23. Clean after run.
- 6,019,411,968 bytes free before and 6,019,403,776 after. Existing dependencies, verified external reference copy selected, no install. Estimate 60 s, hard cap 120 s, elapsed 5.813 s. No build, render, typecheck, older gate or suite.

```sh
timeout -k 2 118 node node_modules/vitest/vitest.mjs run --project unit tests/B15933/contact.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

## Scope

Controlled tracked wrist, speed and shoulder block inputs feed the real touch reader and shop. The shop gives moves to Game.player; an onEvent callback passes the emitted event directly to notePhysical. JSON world round trips exercise the waiting and active gesture, not a full recorded night. The observer calls stepGesture and linePointOf directly; it does not run the full puppets, speech, hand solver or headset.

On each side the last contact at tick 2 remains the source when the hand exits at 3. The player receives one reaction at tick 4, delayed behind a busy pose until tick 16. H1.08 follows the moving patting wrist even when the other is nearer. Lost tracking during the glance falls back to the contact; an old pose without contact retains the previous nearest-wrist behavior.

The separate loss-before-exit and dodge cases leave no hit or queued look. Two simultaneous contacts retain their own positions in order, while debounce admits one reaction. A same-cue sibling does not duplicate the look and a later anonymous cue clears the old side. Donnie’s standalone third pat control checks return timing and the existing shoulder coordinate and head source.

## Captured output

Original combined Vitest stream SHA-256: ab2a367770b8e2d8a9a038bffee80a88bbd20b9742ea8ab5f505afb281979e55. ANSI formatting and local root removed below.

```text
RUN  v4.1.12 <observer>

stdout | tests/B15933/contact.test.ts > left: last contact survives exit, deferred queue, save and nearer opposite wrist
left contact and replay [ -0.67, 1.05, 0.2 ] 0 1 {
  id: 'H1.08',
  event: 'hands.pat.vince',
  cue: 3,
  until: 388,
  pat: { side: 'left', at: [ -0.67, 1.05, 0.2 ] },
  since: 16
}

stdout | tests/B15933/contact.test.ts > right: last contact survives exit, deferred queue, save and nearer opposite wrist
right contact and replay [ -0.53, 1.05, 0.2 ] 0 1 {
  id: 'H1.08',
  event: 'hands.pat.vince',
  cue: 3,
  until: 388,
  pat: { side: 'right', at: [ -0.53, 1.05, 0.2 ] },
  since: 16
}

 ✓  unit  tests/B15933/contact.test.ts > left: last contact survives exit, deferred queue, save and nearer opposite wrist 25ms
 ✓  unit  tests/B15933/contact.test.ts > left: lost leaves no pat or stale side 3ms
 ✓  unit  tests/B15933/contact.test.ts > left: dodge leaves no pat or stale side 3ms
 ✓  unit  tests/B15933/contact.test.ts > right: last contact survives exit, deferred queue, save and nearer opposite wrist 4ms
 ✓  unit  tests/B15933/contact.test.ts > right: lost leaves no pat or stale side 3ms
 ✓  unit  tests/B15933/contact.test.ts > right: dodge leaves no pat or stale side 1ms
 ✓  unit  tests/B15933/contact.test.ts > two same-tick landings: two distinct physical sounds, one accepted reaction 2ms
 ✓  unit  tests/B15933/contact.test.ts > Donnie third: only the impact tick adds the original player shoulder sound 9ms

 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  08:12:30
   Duration  3.40s (transform 2.42s, setup 0ms, import 3.10s, tests 52ms, environment 0ms)
```
