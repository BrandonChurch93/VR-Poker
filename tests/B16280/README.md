# B16280 · Reproduced, not fixed

The [unchanged red test](https://github.com/BrandonChurch93/VR-Poker/blob/da12cd93f7c7b77e222223262185cce4eadb6a9e/tests/B16280/spray.test.ts) on bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd failed at the stereo sign assertion. Two shop.buyDirect orders, simulated grip positions, production worksHeard and shop.useItem calls, and unchanged spray.stream events. This is an isolated offline test of the shipped loop with reverb off, not a headset recording or natural hand trace.

First can: +7.938 to +7.938 dB right over left despite crossing center. Second: +5.073 to +5.073 dB. The first play at 1213 stops at 1320, the other starts at 1320 and stops at 1410. The PCM check reached the stereo sign assertion after checking silence. The later source-position and fade assertions did not run.

Three starts, December 21 2026 UTC. All observed more than 5 GiB free and verified the external 15-file copy. No paid calls or asset creation.

- [Setup](B16280-setup.log), PGID 10505, 90/180 s, passed. SHA-256 fabd1df1721165803e1f992b4e468ee3667ded99830278311a9232c10cc14288.
- [Red](B16280-red.log), PGID 10872, 90/180 s, exit 1. SHA-256 5119a673eee5a9d858e6a86b8efdca4f185dcf255325da1b6261229786991264.
- [Stopped integration attempt](B16280-green.log.gz), PGID 11460, 120/240 s, exit 129. Git rejected the unsupported --no-cone option on sparse-checkout add after switching to c8e0e645bfd870a8e450840ff1e1394b9988cb02. Uncompressed SHA-256 1df4412204dca0debb98952c401c26febfaee2cfbbe0ae12ac37ae9055f83ee3. No cherry-pick, product patch, green test or typecheck. No fourth start.
