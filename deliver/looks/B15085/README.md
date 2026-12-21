# Sal, paid airborne ball: head rule vs drawn skin

Measurement only. Clean b55ef170b2a3de63693e3cfdaeac0120746046a5; product e159e07f0abe481aa80e42072d84d1a88c2b644c unchanged. node_modules/.bin/vitest run tests/B15085: four paired cases passed in 32.88 s. node_modules/.bin/tsc --noEmit exited 0. JSONL contains all four measurement rows. Passing means the cases were reproduced, not that the immediate response is present.

The B15070 stroke module is identical (blob b2f9f73a7be18361d215a5d846814bf64b0434d8, 0a9502ded196005b082234942cbcaadce1f9884c). Seed 1060, night.later, paid ball. Miss control aims short, releases on the same tick, no contact with a man. One Sal contact per hit and no catch. Smooth face, both tiers.

| Stage | Pickup | Release | Impact | use.ball.head.sal | First answer | Delay |
|---|---|---|---|---|---|---|
| deal | 1093 | 1284 | 1298 | 1299 | 1680 | 382 |
| before_draw | 1299 | 1490 | 1504 | 1505 | 1680 | 176 |

Offsets are world.tick minus impact event tick, -3 through +20. At 1298 his action is idle through +1, deal from +2. At 1504 his action is deal throughout. Through +20 the head center and chest match the miss, head angle difference below 0.000002°. Holds, gaze output, blinks, cards, physical stacks/rolls/bills, dollars, pot, bet and action interval agree. Temper +1 and brow 0.26 appear at +2. No immediate physical duck, despite the delayed clip's description in src/scenes/sal/built/PLAYED.md:183. This is not the separate use.ball.hit.sal during payment.

## Geometry limits

At the receipt pose, proxy vs drawn bone-carried ellipsoid: center error below 0.037 mm, angle below 0.0012°. The original B15070 deliver/looks/B15070/head.log at 3978fcdf704d68ff6c7097d44c4f698a5e6af46e measures the rounded event point: normalized distances deal / before_draw 1.11746 / 1.08956 with ball radius alone, 0.99364 / 0.96953 with the shop's additional 30 mm (src/shop/hears.ts:578–582). Inside the rule, not proof of skin contact.

The event point in thrown.contacts is NOT the end-of-step center in geometry. At +1 their separation is 17.86603 mm. Geometry uses the deformed first head skin's triangles (including its skirt), the end-of-step center and 30 mm ball radius. By the triangle inequality, subtracting the center separation gives conservative lower bounds on clearance at the actual event point against the very same +1 drawn pose:

| Tier | Stage | End-step gap mm | Event-point lower bound mm |
|---|---|---:|---:|
| rough | deal | 30.973 | 13.10 |
| rough | before_draw | 27.250 | 9.38 |
| film | deal | 30.277 | 12.41 |
| film | before_draw | 24.511 | 6.64 |

This does not measure a continuous sweep, the body under the head, or the pose at a fractional simulation substep. It neither overrides the shop rule nor proves the safety of any proposed change.
