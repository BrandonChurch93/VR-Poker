# B15977 · Cuff helper relocation

The [product commit](https://github.com/BrandonChurch93/VR-Poker/commit/6628e5e408490de86c6367f648f51ea21f801a80) is a direct child of P, d231bb7d3209748bd0a6400173404488f4501693. Only src/shop/system.ts changed. Its Git blob is 7691e7ac94f261b891101fe53cdcca430305b199. The 501-byte block includes one leading blank line, three comments and five declaration/body lines. The tenth line added relative to J is the modified OR expression.

Two independent byte equalities against the relocated file passed. [Byte counts and SHA-256](bytes.log) are in J, P, relocated order.

- J (0df5bb02224f0ceb82410a564d7eed6f2e5b9648): extend line 521 before its semicolon with ` || cuffsThroughThrow(world, caught, hz)`, append P's intact helper block at EOF. No other byte differs.
- P: remove that block from before the reservation declaration and append it unchanged at EOF. Unwrap the OR at line 521, replacing the newline and two spaces before the call with a single space. No change of condition, token order or intervening line numbers relative to J.

The helper is referenced only inside the [reservation closure](https://github.com/BrandonChurch93/VR-Poker/blob/6628e5e408490de86c6367f648f51ea21f801a80/src/shop/system.ts#L518-L521). The sole runtime [invocation](https://github.com/BrandonChurch93/VR-Poker/blob/6628e5e408490de86c6367f648f51ea21f801a80/src/shop/system.ts#L1174) is in the shop step, not module initialization.

## Third and final B15972 start

Clean e703519ac211527ec493be78b49723c0ef4bd75e adds only [the unchanged fixture](../B15972/cuffs.test.ts), blob 5fc86f7b181a0b6e4d0a2d64c1f2fd33a8fa9440. Dec 21 2026 01:40:21 MST, estimate 55 s / hard group kill 110 s, exit 0 in 23.239 s. [Launch](launch.log) and [raw](raw.log). All seven lines beginning with B15972 compared byte-identical to [start 2](https://github.com/BrandonChurch93/VR-Poker/blob/35bccee177f678228dd95597a6a8bad91008b230/tests/B15972/green.log#L5-L11), including the 41 passive observations, hit 3164 and single bounce 3165. No extra throw, mixed case, other test or inventory check. This does not certify the generated inventories.
