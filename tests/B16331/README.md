# B16331 — Sleeve contact

On agent/b16331-contact, the existing felt.brush reader still chooses the row, force, timing, take and felt-height onset at src/sound/brush.ts:82. The live reader remembers a position per actual event outside the log. Both it and tools/mix.mjs use brushContact, progressing through contiguous simulation steps rather than draws or audio blocks. A hold change, lift, tracking break, recovery, rest, jump or departure from the felt ends movement for that event. The position freezes; playback is not stopped. A later stroke cannot reclaim the tail.

Replay matches an absolute play to a local row and reads changed-only hands at state local tick + 1, never interpolating from the next wrist. A repeated unchanged snapshot means rest. The prefix is bounded by the repeat interval. Reverse requests return the earlier position. Invalid onset history or pre-roll without a known stroke does not invent a path.

## Pins

- Base 0cec9b999f0f0692eb5121ed3f165f98d9c6786a tree 14739680f99715ab2bf9042df8fdcc2ef16fee39.
- Test b3e3b97f0ccbdf9127e7d4015637356f3af0b2f7 tree 375db620b624600d5500829ad1b743ba6e3ce454.
- Fix 8277d4550e1791573c8dd42879622f4d8d104664 tree 14545763b727ea8b1a82cbc556f3ae3d5027f4fa. Each commit's sole parent is the preceding pin.
- B16313.take.gz SHA-256 0c175fbdb663613564a2b8ded3843fbcc39c88f8735015ec1b5b4480b8cf47d5 and B16313.ticks.csv 3716ee60920bd6243de9ca866b19d73eb814614fdb69de704dce1aba91c16758 retained in out/work. No media included.

## Three starts, Dec 21 2026 MST

1. Setup 04:57:40–42. Existing locked environment; external copy only. Free 6,505,234,432 bytes.
2. Red 04:58:20–28. New test only against unchanged base product, 9/9 failed. The committed test annotates the local source literal as InputSource & {gripBlend:number}; no assertion or runtime change after red. Free 6,505,136,128 bytes.
3. Green 04:59:52–05:00:41. Clean fix pin. External copy manifest and 5 GiB reserve checked before each command; free 6,504,931,328 then 6,504,906,752 bytes. Serial 8 files, 91 passed, including 9 new. Focused strict TS exit 0. Estimate 200s / group kill at 400s.

```sh
./node_modules/.bin/vitest run tests/B16331/contact.test.ts tests/sound.brush.test.ts tests/livesound.player.test.ts tests/tools.places.test.ts tests/B16312/mouth.test.ts tests/B16313/mouth.test.ts tests/B16308/flight.test.ts tests/B16298/carry.test.ts --no-file-parallelism --maxWorkers=1 --reporter=verbose
./node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B16331/contact.test.ts
```

## Scope

Seed 1987, night.later, scripted left wrist with a lift and recontact between draws. Old live panner Y 0.7793772 instead of 0.74 m and returned X 0.094 instead of frozen −0.042 m. Old replay had no moving sleeve track. On fix, tick 6 onset [−0.202, 0.74, 0.3] moved 0.160 m to [−0.042, 0.74, 0.3] and stayed; 38 replay positions checked in reverse. Separate controlled right-hand gaps exercise waiting for decode and initial placement before start. A second left stroke after loss exercises distinct tails.

Real engine and reader, instrumented fake Web Audio graph, and test-built changed-only slices from live steps with cloned real sound rows. This is not a full capture, listening test, physical headset assessment, new film or complete typecheck. Logs below the same directory use <repo> for the local root and trim trailing whitespace.
