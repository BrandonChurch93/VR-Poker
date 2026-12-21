# VR Poker · Guide recovery after a throw

On bceb46ab6108e6d2749722aef43e67c761866c65 the long throw is a
[§7](../../kit/13-SHOP.md#7-coming-back) unseen return, not a timed handback.
The thrown card is recoverable. A fixed view of its home never satisfies
the visibility test. Do not make a man collect it or relax the guards.

The [motion test](guide-motion.test.ts) uses the release parameters of
[the earlier row](../table.hand-arrives.test.ts#L459) plus two controls.
It steps HANDS then TABLE on an initialized live-mode table with finger-only
inputs and simulated desktop submissions, not a rendered page or headset.
It does not run a deal, assess a man's drawn hand contact, or run that row.
Unlike B15043's controller drop and B15332's supplied rests, each case reaches
the boards through the free-body solver. The observer calls the original
floor sweep once and records its input and result. The same guide, not a copy,
must subsequently be taken and lifted by closing the left fingers.

## Measured · 60 Hz, zero-based tick at the step

| Release | Floor contact | Asleep before sweep | Return begins | First air on path | Home | Grip |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Parameter](motion.ndjson#L1-L36) | 38 | 58 | 272 | none | 272 | 359 |
| [Near](motion.ndjson#L37-L53) | 50 | 57 | 57 | 96 | 128 | 159 |
| [Far](motion.ndjson#L54-L78) | 38 | 49 | 263 | none | 263 | 350 |

The parameter struck the wall at 36, still slid at 1.207 m/s on floor
contact and stopped at (1.696546, 0.000500, 1.878305) m. Its centre and all
corners missed player reach. The [ordinary branch](../../src/scenes/table/queries.ts#L1577-L1620)
includes any seat-centre distance at or below standing height plus the
113.717 mm half-diagonal. Donnie's bound is 1.823717 m; even the nearest
margin was +233.676 mm (+78.990 mm for the far control). Near instead met
player reach and two seat bounds. Only near emitted a Donnie came_back cue
and spent 71 ticks on a path, reaching home within the configured 180 ticks.

The parameter stayed asleep through 238, three seconds after rest. The
unsubmitted glance at 239 had a visible prior home. During the continuous
pitch sweep with 90° × 70° fields the lower edge clears the home sphere
above 0.117237 rad for this seat. At ticks 270/271/272 the signed excess
was −13.089/+5.884/+24.783 mm. Tick 271 cleared only the current view;
272 was the first [clear pair](../../src/scenes/table/hidden-cash.ts#L130-L148).
There was no path, flight or cue. The card lay exactly at home before
the gaze returned, and its centre was grabbable at 329. The later approach
nudged it before the grip; final height was 20.096 mm above home.

[Independent sweep forks](motion.ndjson#L9-L20) copy the settled world at
239, not the running pickup trial. Current or previous visibility of either
endpoint vetoed return. A held card was not free; a takeSince claim blocked
even a free card. Nominal home was 5.607 mm from the ashtray. A synthetic
stack at 2.999 mm vetoed placement; 3.001 mm allowed it (strictly below
3 mm blocks). Legacy stillInputs has no submitted view: its unturned
[depth test](../../src/scenes/table/acts.ts#L66-L85) requires more than
radius + 60 mm behind the head, so the floor cleared but home did not.
Pitching both legacy readings up 1.32 rad let the same rest return.

## Reproduction

Run only `node_modules/.bin/vitest run tests/B16807/guide-motion.test.ts --no-file-parallelism --reporter=verbose`.
Measured 3/3 passed in 4.10 s on Node 20.20.2. The 78 JSON records are
the TRACE payloads in order. Positions and distances are metres; edge
uses the current pitch alone, while sourceOut and homeOut require the pair
for desktop inputs. Event arrays precede the sweep; cue rows follow it.
The exit column in summary records is the first sampled centre outside
the table radius, not the solver's later left_table event. A value of −1
means no such phase. The focused strict no-emit check included
src/scenes/sal/puppet/system.ts for its ManState augmentation.
