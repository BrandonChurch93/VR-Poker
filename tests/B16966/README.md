# B16966 — recorded table reservation parity

Base 4d99a61c. Run `B16922_ROOT=out/work/B16881 node_modules/.bin/vitest run tests/B16966/record.test.mjs` with the existing pinned private stage. No staged files are generated. This is a plan and scheduling test, not a mix, a render, an approval, a device test or an audible-quality claim.

The existing offline walker used the same-speaker default and treated each state as drawn. Consequently it would admit the second witness even with its pending Sal line, and would invent the first onset when no draw landed on it. The private invocation is now `gesturePlan({ ...options, scope: "table", windows, missedDraws })`. Supply the same prepared burst windows as the live reader. A table take must contain complete recorded speechReservations, with queue due dates in absolute ticks. Missing or broken evidence cannot fall back to retrospective inference.

WorldTake does not store live frame pacing or file readiness. In a private comparison supply missedDraws as a Set of local state numbers (published draw minus startTick), not sound stamps. Without it, every capture state is drawn. This is subtractive evidence for attacks only. It does not retime active voices, move speech or reconstruct device pauses. A missing input on the offline side is silent for the whole take; it does not model future network loads.

## Witnesses

The test runs independent capture and live games with native list timing and normal autoplay. It serializes just the capture window from onset minus six to replacement plus three, retaining the entire original sound prefix and all state slices. It compares the queue on every state. Plan time is local sound stamp; publication is startTick + stamp + 1. Speech timing comes from the actual capture rows through reachSound, voicesOf and lineSpanOf, compared with createPlayer source starts on the live fake clock.

| night.later | First draw with F1.43 | Normal, four steps landing on onset, one tick after four steps | Four steps skipping onset, cold/missing | Sal in all five |
|---|---:|---|---|---|
| Seed 7 | 3125 | Once on 3125 | No start or retry | A6.45 on 3158 |
| Seed 5 | 10149 | Veto | No start or retry | A6.48 on 10161 |

All ten matched. The three retained cases ran 26,400 frames before speech and released for 240 frames, past first burst end 20,640. Prior same-speaker planning admitted both witnesses. Repeated onset draws did not replay. Missing windows, absent or incomplete queue history, and invalid missed-state indices failed closed. The serialized take remained unchanged.

Only the test worker selects the pinned proposal as in B16922. The plan's WAV, face, shipping and codec checks remain in force. No production caller or registry changed.
