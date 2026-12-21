# B16148 — full right-hand fan thrown off-table at draw

Both headset readers passed on AA `38b065a970f7f1f2a908da40ab3e6cd4b804015d` plus only [this fixture](full-fan.test.ts), commit `3017636557c92e194be9dac3f177bbd28a5f49bb`. Seed 1987, mounted simulation with emulated controllers or synthetic 25-joint hands, not hardware. Sensor poses drove a stack push ($10 ante), knock, right lift, lateral release and second lift. No named holds, destinations, presses or autoplay reached the engine.

## Observed in both cases

Draw at world tick 1962, first lift complete at 2054, second at 2263. Below are simulation event ticks (world tick after step minus one). All five launched together at 2085. No hit or landing events for these cards during the observed flight and recovery; no seat pass. The last card settled after 60 of 180 allowed ticks (1 s at 60 Hz).

| Slot | Card ID | Outside table radius | Row path | Settled face down | Position error (mm) |
| ---: | --- | ---: | ---: | ---: | ---: |
| 0 | card.22 | 2086 | 2106 | 2144 | 0 |
| 1 | card.10 | 2085 | 2106 | 2145 | 0 |
| 2 | card.3 | 2085 | 2107 | 2142 | 0 |
| 3 | card.6 | 2085 | 2107 | 2144 | 0 |
| 4 | card.14 | 2085 | 2106 | 2136 | 0 |

From draw through re-lift: hand 1, step 16, You to draw; no exchange or further payment. Total $800, pot $40 (4 stacks), each seat $190 (19 stacks) throughout. All IDs, slots, owners and faces persisted; all five again held above felt by the right hand.

Static comparison only: [unchanged mouse fixture](../hands.mouse-cardtoss.test.ts#L321-L351) targets Vince, expects an impact and retained draw, then deliberately exchanges one. This lateral miss tests neither the impact response nor the subsequent exchange. No existing suite was rerun.

## Execution record

Sanitized summary; raw logs retained separately. Explicit external reference copy tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`. Two starts, no retries; group kill at twice estimate.

| Start | Command | Estimate / kill (s) | Free bytes | Wall (s) | Result |
| --- | --- | --- | ---: | ---: | --- |
| 1 | `npm run typecheck` | 60 / 120 | 14673883136 | 9.217 | exit 0 |
| 2 | `node_modules/.bin/vitest run --project unit tests/B16148/full-fan.test.ts --maxWorkers=1` | 120 / 240 | 14673887232 | 15.318 | exit 0, 2/2 |

Raw SHA-256:

- Type: `724775af3d98f81eacec8827f8f75a7423b06c4b75d43a05ae9d145258d10f42`
- Unit: `e067a8b99023555256c0a907f76238e67e05e3dc90ea460a65866d9624cf9e19`
