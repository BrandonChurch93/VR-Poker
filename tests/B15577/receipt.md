# Ordinary cash roll: live inspection and return, B15577

The right ring finger entered the held roll by 4.197 mm in rough and 4.562 mm in film, beyond the 4 mm finger limit in config/showcase.json. The left hand failed a stricter cylinder check, not the deformed finger measurement. Both hands acquired, lifted and replaced their roll. Neither changed the wager or displaced another piece of the player's money.

## Recorded operation

[Test](ordinary-roll.test.ts) on exact clean `1a9eae8fb221785c301dfe845a065d96a26bf135`, tree `b9d4437e940129bd65a6ed486c56684e9f78f423`, test-only child of AP `9f45fade62c2da2ef9c662a40734d16479eeed3a`. Test blob `1b68256b69d3031b4fe41d93a6224f5b64b19f6f`. Conservative count 2/3 includes B15180 at `a23ceda8784ed4186d447d1207ea19bcc936943b` (canonical static roll, not a live route). One new invocation, no retries or changes after seeing results. [Original combined output](attempt-2.log), distances in metres, 10,701 bytes, SHA-256 `e2062b677793c80b740a27e9d2b1846c755d056a1f829f439bec983c2c817557`.

~~~sh
VRPOKER_REFERENCE_COPY=$(realpath ../out/approved-AP-b15576) TZ=America/Boise NO_COLOR=1 timeout 90s npm test -- tests/B15577/ordinary-roll.test.ts --no-cache --reporter=verbose --maxWorkers=1 --retry=0
~~~

Job 54591, Dec 20, 2026, 22:09:44.585–22:10:02.640 Mountain time. Vitest 4.1.12: both cases failed, exit 1, duration 15.58 s, elapsed 18.055 s, estimate/cap 45/90 s. Clean tree before and after. Free space 6,785,208,320 bytes at launch, 6,785,200,128 after. No competing renderer. All 123 installed packages matched lock entries; literal relative-import walk reached 487 files with none unresolved. Entire external reference copy rechecked against tree `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798` and 15/15 manifest hashes.

## What the player could do

Separate fresh night.later worlds, requested seed 1987, live mode, list read, autoplay off. The ordinary fingers-only script supplies joint and curl samples with the existing leaning head, not a headset recording. No named hold, placement command in the input, button press, world edit or setup relocation. Each side reached for roll.You.0 at its original position (−165, 767, 292) mm at the pending ante on tick 250, looked at it, paused, returned it and withdrew. All lengths below are mm.

| Observation | Left | Right |
|---|---:|---:|
| First pre-grab digit proxy touch | 268 | none |
| First pre-grab motion | none | 274 |
| Maximum pre-grab travel | 0 | 12.21618 |
| Grab / fully blended / release / asleep | 281 / 287 / 372 / 377 | 288 / 294 / 379 / 384 |
| Held / seated / seated during look, ticks | 91 / 85 / 23 | 91 / 85 / 23 |
| Maximum lift | 202.941 | 205.998 |
| Maximum wrist reach from leaned shoulder | 540 | 540 |
| Minimum hand / head gaps | 141.331 / 311.056 | 17.471 / 247.587 |
| Felt proxy depth / resting error / final error | 0 / 0 / 0 | 0 / 0 / 0 |
| End tick | 526 | 533 |

The 12.216 mm right-hand displacement predates acquisition. The closest sampled digit was still 4.210 mm outside the enclosing cylinder before acquisition. This does not identify the pushing collider or exclude palm contact. No motion of other owned money was observed. Every checked account vector was [5,3,20,800,0,16,20]: game step, pot stacks, player's stacks, total dollars, purchases, physical money pieces and physical value in stack units. No wrong grip, lost track, regrab or early release was flagged.

## Contact diagnosis

| Maximum held depth or seated gap (mm) | Left | Right |
|---|---:|---:|
| Stock Y-axis skin penetration, clamped at zero | 0 | 0 |
| Capped X-axis ring proxy | 4.13820 | 6.12019 |
| Rough / film digit depth in actual roll | 0 / 0 | 4.19657 / 4.56224 |
| Rough / film palm depth in actual roll | 6.81486 / 6.86701 | 9.75165 / 10.69992 |
| Stock thumb seat gap | 6.22850 | 6.22850 |
| Rough / film thumb pad to seat | 4.32417 / 2.64695 | 2.77485 / 2.72221 |

The peak right ring samples were both at tick 321: rough vertex 3440, triangle 47; film vertex 58966, triangle 81. The measured X-cylinder proxy was already above 4 mm at right tick 291, before the blend finished. No candidate winding was irregular. On the left, a zero depth with vertex and tick −1 means no positive digit result, not a measured palm witness.

The actual model lies along X with half length 33 mm and radius 27 mm. The ordinary wrap uses Y, while src/hands/system.ts:953–957 and 1064–1071 use the physical X profile for a high roll. Both observed starting centres were outside that special case (12.225 and 5.981 mm away). The ordinary profile can therefore report zero even when actual ring vertices violate the bound. Palm and enclosing-cylinder checks are separately stricter diagnostics; neither alone proves a violation of the finger clause.

For every held tick the test poses each tier of clay with the displayed wrist and preceding arm samples. It measures skinned clay vertices, excluding nails and cuffs, against roll triangles in the roll frame. The measured enclosing cylinder and current maxima prune only candidates unable to deepen a recorded witness. Signed solid angle identifies interior candidates and nearest triangle gives depth. This is not a continuous triangle intersection test, a union-depth computation across overlapping parts, or proof of clearance from every other object. No product change or third attempt was made.
