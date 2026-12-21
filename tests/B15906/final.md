# B15906 · third and final start · GREEN

Six of six passed on [product 4959850eb](https://github.com/BrandonChurch93/VR-Poker/commit/4959850eb5c56dc243263f7a83db66bfd35fcc1b), tree 5816fe0d79009f0536a09fb40871793c00b3fefd, plus [observer only](https://github.com/BrandonChurch93/VR-Poker/commit/a8d6a1301bdbecb451d2ded5f6af04a6124f9ccc). Clean branch agent/b15906-final. Frozen [test](return-speech.test.ts) SHA-256 d224945542ffb9cb8c8e5905a2a0e521dd4f26220ee59a0594babd80df69f79d, identical to [RED #2](https://github.com/BrandonChurch93/VR-Poker/blob/68076f9d4276554d867f62697a1976743abee591/tests/B15906/red2.md) (four failed, two passed). [Start #1](https://github.com/BrandonChurch93/VR-Poker/blob/974fde8cf093ccc99377af606ee19f8ef33487b4/tests/B15906/red.md) counted, including its auxiliary observer error. No further starts.

```
VRPOKER_REFERENCE_COPY=/home/user/workspace/out/AH15486-approved timeout -k 2 58 node node_modules/vitest/vitest.mjs run --project unit tests/B15906/return-speech.test.ts --maxWorkers=1 --retry=0 --reporter=verbose
```

Stock hooks, verified external copy, same lock and dependency installation. Estimate 30 s, cap 60 s including termination. 6,158,082,048 → 6,158,077,952 bytes free. Wall 5.939 s, Vitest 3.73 s, exit 0. [Raw log](final.raw.log) SHA-256 801d010d6c387d99d1c7f759b8b6cbcee145be9e1477aa0a39696097cc795110.

## Dispatch through speech

In both versions all accepted physical contacts keep use.darts.hit.vince / G3.m04, +1 temper, raised and dispatched at T and given at T+1. The scripted sibling is separate. G3.05 is the return line; an act is not speech. Each row covers ticks 0–600.

| Case | RED #2 on J | Final on successor |
|---|---|---|
| Miss 100, returns 190/400, clear | Queue 101–144; line from 100 at 145; fallback H2.m03 at 190 | No token or queue at 100/101. Own warning 190, queue 191–234; line from 190 at 235, cause 153. No fallback. |
| Same, blocked | Queue 101–311; line from 100 at 312, cause 2 | Queue 191–311; line from 190 at 312, cause 3. No fallback. |
| Three misses 100/190/400 | First triggers G3.05 at 145; later two produce G3 acts | Neither tracker consumes G3. No G3 line or act. Step 2 H2.m03 dispatched 190, given 191; H2.04 starts 310, cause 153. |
| Isolated reserved miss 100 | Queue 101, line 145 | No reservation, line, act, hold or board. |
| Two hands at 190 | One accepted contact despite two sounds; G3.05 at 235 | Same, cause 152. The debounced bounce cannot revoke the return. |
| Stamped scripted sibling before miss 100 | Script line 145 plus miss act | Same script line, no miss act, physical shop token false. |

The two returns hold 190–213 and 400–423, release 214/424, reach board 226/436. Speech is strictly after arrival for the first return, and the later return has a wordless act only. Neither credits a player bull or changes player stacks. All three-contact cases retain levels 1/2/3 and the empty-hand dodge, without confiscation or a taking line.

The following projection of each six-row raw log has identical SHA-256 638c88349bda296e88404d7141e7a6ab2649c6d9a156658926b4e1ac25e12d39. It compares contact dispatch, not the intentionally conditional warning.

```
rg 'B15906 \{' "$log" | sed 's/^.*B15906 //' | jq -c '{shots,blocked,sibling,asks,reserved,held,flights,sounds,contact:[.dispatch[]|select(.event=="use.darts.hit.vince")],levels,dodge}' | sha256sum
```

## Scope and provenance

This is not a one-change A/B. RED used J a01a7544ec1e98ecc4b1fbf4b2881ed5a7f587ed. K d8a0d5513b025d26397e7275f453e69c736a6820 added XR visibility/watch handling and shop audio selection/speed plumbing. Parent 464c7ac4e25de1810f74335c1531617468856957 added shop touch handling. J→parent spans nine src files including the core contract. The product-only commit follows that parent; the subsequent test commit adds only the frozen observer.

The fixture supplies paid inventory, contact rows, table disposition, opening voice length and isolated reserved decisions. The two-hand case uses the shop's own reservation decision. It exercises pickup/release, shop, gives, Game.player and the talk join. It is not a full controller, trajectory, purchase, rendering, cancellation or listening test.

The private WeakSet follows exact objects, not an ordinal or a shared tick, before synchronous listeners. Live and physical-input capture generate shop moves after the reader, then pass them to the game directly (src/core/systems.ts:107, src/game/system.ts:201, src/game/night.ts:341,382,442). The night forwards the same event to talk (night.ts:164,209–219). World-take JSON snapshots are for drawing, not a transfer between these steps. Independently deserialized events have no physical provenance and retain legacy scripted semantics. No serialized field was added.

Eligibility uses the table-confirmed catch that initiates the existing return. It does not predict interruption, cancel queued speech on later removal, or add a new arrival timer. The stock 24+12 tick return finishes before the 45-tick beat in the observed cases. Night-end, interruptions and hypothetical future changes to those clocks are not certified here.
