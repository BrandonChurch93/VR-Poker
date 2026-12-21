# B15319 — Second start, isolated fix

The frozen test passed on start 2/3. The [first-start receipt](README.md) remains the record of the red on W. No third run here; reserve that for independent combined validation.

- Product commit ad86f12d7ab3f4185974a13ec5c169f8a77b4f14, tree 9a0b36893ff83783821e9c0e78f262bc1777f820, frozen and pushed before verification after the table owner's explicit release. Parent eaae9fb6260905915f310151a55056e591a35abb. Only src/scenes/table/acts.ts changed, blob b63e3e2dbbd9b1cc4928b0e0a0dc56918bb7c790.
- Unchanged tests/B15319/floor.test.ts blob 2c00fcfa2a3588f764631f997d8d3dd3b5aee558. Same W base, isolated dependencies, independent verified reference copy and two commands as in README.md, including src/scenes/sal/puppet/system.ts for native strict TypeScript. Free space 17 GiB before each. TypeScript exit 0. Vitest 4.1.12 started 03:16:52 UTC Dec 21; exit 0, 1/1 passed, 57 ms test, 2.53 s total.

## Measured change

Roll crack 229, right pair scoop 230, single release 233, floor 260, last landing 271, rest 278 as before. Both views cleared the entire coin plus the 60 mm margin by 472.795 mm when turned away. It remained on the floor at 279–289: pre-hand, active pot, both looking, each looking separately, missing raw head, each pending pickup, current left grip, input right claim and reservation. Only the final two rows changed:

| Tick | Both outside | W | With fix | Table IDs / remaining | Made / gathered / in glass |
|---|---|---|---|---|---|
| 290 | yes | floor | away | 9 / 8 | 9 / 0 / 0 |
| 291 | yes | floor | away | 9 / 8 | 9 / 0 / 0 |

The eight siblings kept their positions, locations and grips. No overflow nomination or collection receipt. Shop issuance stayed nine. Wallet and card remained $190; Sal, Vince and Donnie kept $200 each, You $190 and pot $0. The test uses an actual direct shop debit, fixture post-charge piles, real table manipulation and physics, supplied stage and gaze samples. No joined hand, headset or rendered claim.

The product calls takeAway only on the qualifying individual, never on a group. It leaves the shop and money ledgers untouched. Checks beyond the eleven observed vetoes, including animation, flight and queued collection fields, are code guards rather than additional dynamic test claims.
