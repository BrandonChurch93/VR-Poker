# B15466 · Controller contact against the first discharge

One failed route, one passed. A lighter already held lit at Donnie in the right hand stayed lit through a simultaneous first discharge from the left hand. The reversed arrangement (lighter at Vince, horn on right) extinguished it. These are simulated gamepad measurements, not a physical headset, actor judgement or a render. The two routes use the person nearest each lighter hand, not the same actor.

## Evidence and limits

- AE 0d151e14f4068a1ed7418c2f42554db691d41bd9 plus only [contact.test.ts](contact.test.ts), frozen before running as b48750c11223b354da077bb4d60f137b47a91367, tree 2900ba9dd7a6bd070008a51c06e60ff12b6d864a. Test SHA-256 2f1a79a1405959fc869d604c35663627089e2ad1cab2841e399acf9da26ecc0c.
- Both preflights clean, external whole reference copy reverified 15/15 each, minimum 16,197,341,184 bytes free. Existing dependencies. GIT_NO_LAZY_FETCH=1, NO_COLOR=1, VRPOKER_REFERENCE_COPY set to the external copy.
- [Scoped types](types.log), job 56543, 2026-12-21 UTC 04:12:38–41, one start, 2.405 s vs 25/50 s, exit 0. SHA-256 5c78ee740c017aa63cc1b5822177afed56efa6521a260287011184fd816abf58.
- [Pre-fix transcript](red.log), job 52185, UTC 04:12:44–04:13:06, elapsed 21.839 s vs 60/120 s, exit 1. One invocation, both rows completed. SHA-256 f219fa5bbf65dec7fa66cf1e77f4858c8f1f8c65d86dfef8f53e94989ea3914b. No product change, old test run, retry, build, install or publication.

```sh
timeout 50s node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --types node,vite/client --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules src/core/facts.d.ts tests/B15466/contact.test.ts
timeout 120s node_modules/.bin/vitest run --project unit tests/B15466/contact.test.ts --maxWorkers=1 --no-color --reporter=verbose
```

## State and timing

Live night.later seed 1987. Real controller card taps, one $40 in-game debit, both squeezes held through the action. Both rows acquired bought.1 and the stock lighter, pulled the pin at input 1740, lit the lighter already near the head at 1752 and reopened both triggers. No grip override, use press, scripted grasp or world edits. At input 1764 both triggers close again; a targeted contact, not another wheel flick. Both rows retain the correct two grips. Peak input and game wrist distances were 541.909 mm or less relative to the shoulder under the head (560 mm arm); peak lean 349.47 mm with left horn and 279.90 mm with right horn.

| Horn | First action at 1764 | Head distance before input | Published 1765, 1766, 1778 and 1862 |
| --- | --- | --- | --- |
| Left | squeeze | Donnie 302.34 mm | Live blast but light, owner, lid and loop persist. Extra lighter.open at 1764. |
| Right | flame_at_man | Vince 317.98 mm | Live blast, no light, owner, lid or loop. Flame stop at 1764. |

Both contact events dispatched at 1764 and were given at 1765. Only the right horn allowed the subsequent lighter miss at 1850 and new strike at 1874, after blast release at input 1862. One pin, start, loop play, loop stop and end per horn. The nine assertion failures are consequences of one left-horn route, not nine runs.

Continuation only: both props released, one normal A shortcut at 1976. Each ante was one stack. The player received a turn at 2952/2964 respectively with $150 and the pot at four stacks. No second debit.

## Scope

AE src/shop/hears.ts:89,988–997,1142,1237 collects both uses against one state; src/shop/system.ts:1104–1124 dispatches them sequentially. src/shop/items.ts:653–659 douses the lighter, but :275 sets it lit on contact; src/shop/engine.ts:958–963 treats the temporary change as another opening. A narrow intervention could process only this physical pair as existing contact before dousing, keeping both uses and the original order references.

No prior simultaneous mixed-controller start located in the inspected history. B14923 (9faafa5bb) used two command-based trials of earlier fire and later dousing. B15036 (c9892f226) was a single late sweep job and B15064 (df2b6d38d) three disjoint single-horn groups. B15090/B15217/B15222 palm subset, B15361/B15372 ember, and B15388/B15392 post-thaw are each spent at three. The stock hands-combinations, lighter-miss, two-lighter and flare-during-blast files address other interactions; no total lifetime count asserted or retries claimed for those.
