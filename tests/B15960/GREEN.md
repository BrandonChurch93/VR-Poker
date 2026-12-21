# Standalone reaction readiness: the same test now passes

At [74d3448](https://github.com/BrandonChurch93/VR-Poker/commit/74d34482210856925aa1c2b765052797d6907bbd), tree `c0b06ed35d099ecf08a4900667892e7d1416d657`, the [unchanged regression](https://github.com/BrandonChurch93/VR-Poker/blob/3ed779feb4cf4f7cffe4e60106dff272416af655/tests/B15960/wordless-ready.test.ts#L108-L136) passes. The [first start](./RED.md) had one failure. No existing suite or fixture was edited.

## Measured in the event log

Vince's F1.23 response to the same refused call still starts on tick 252 and ends at 289. The one play at 251 remains keyed to `wordless:Vince` from `Vince.mouth`. With the later face response held, the live readiness read is exactly `["F1.23",251,false]`; the event carries `silent: true` immediately and after delivery. With the face in, that read is exactly `["F1.23",251,true]` and no silent field is present. Neither case has an extra play. The returned line and reaction log match.

The capture-mode control makes zero readiness reads and produces the same events and log as the ready live control. Without the manifest lookup there is no read, line, log entry or sound event. Autoplay was off. The real deferred store used shipped data via a staged HTTP boundary. There was no sound loader veto, audio context, audio playback, full night, capture recording, browser or headset in this test.

## Source boundaries

The [world's own join](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/talk/system.ts#L115-L133) exposes the [existing combined readiness callback](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/core/systems.ts#L55-L65). The [only changed outcome](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/faces/wordless.ts#L448-L458) is the sound-event flag. The simulation has already committed the line, spacing and counts. It does not delay, replace or replay the reaction. The gate is not a decoded-buffer check: [fetched audio passes](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/sound/loader.ts#L1252-L1259); waiting audio or a pending face can veto playback.

By inspection, [the player](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/sound/player.ts#L955-L965) counts the stamped line as skipped before the begin or waiting paths. The [predecode request](https://github.com/BrandonChurch93/VR-Poker/blob/74d34482210856925aa1c2b765052797d6907bbd/src/sound/wants.ts#L55-L64) while a reaction is pending remains unchanged. These player details are not playback measurements.

## Receipt

Dec 21, 2026, 01:23:21 MT. Start two on the product changes, same sparse worktree and installation, 16 GiB free, same verified copy in `VRPOKER_REFERENCE_COPY`, same command: `node_modules/.bin/vitest run --project unit tests/B15960/wordless-ready.test.ts`. Vitest 4.1.12, exit 0. Test SHA-256 before and after: `bc647c9eb45d931836a702585be49ac146bf8ba0a9be3828e60ebccec1474a8e`.

```text
Test Files  1 passed (1)
     Tests  3 passed (3)
  Start at  08:23:21
  Duration  2.71s (transform 1.93s, setup 0ms, import 2.48s, tests 76ms, environment 0ms)
```

One focused strict TypeScript 7.0.2 check at the product commit, same unchanged test and 16 GiB free: exit 0, no diagnostics, 1.708 s elapsed. This was not a repo-wide build.

```sh
node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --resolveJsonModule --isolatedModules src/core/facts.d.ts src/talk/system.ts src/faces/wordless.ts tests/B15960/wordless-ready.test.ts
```
