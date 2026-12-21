# B16006 • P • first invocation incomplete

Evidence only on [P](https://github.com/BrandonChurch93/VR-Poker/commit/b77881f3bf6f14286ebb38533b6c5f55719c441f), tree 32d0dbaed52761cbe55b52151a0fa79ae377cb89. External archive of P:references, 15/15 manifest entries verified from copy before checkout, clean parent, existing dependencies. Initial prep shell option error before operations (prep.log), then actual prep 1.89s (60/120s), 6,217,240,576 bytes free (verified.log). No install.

One unit invocation, Dec 21 2026 01:58:29–02:00:00 MT, 5,893,861,376 bytes free, estimate 45s / timeout 90s. Runner rc124 at 90.064s; its detached worker survived GNU timeout and was killed separately on identification (PPID 1, elapsed 93s, then zombie). No retry. No JSON produced. Raw keys.log SHA256 a5e6e40847d0876f539013197677aee7baf7731565f1a063fcdc153659cc1760.

    timeout -s KILL 90s ./node_modules/.bin/vitest run --project unit tests/B16006/keys-feedback.test.ts --maxWorkers=1 --retry=0 --reporter=verbose --reporter=json --outputFile=../out/B16006/keys.json --no-color

Stock keys.offer live preset uses made-up player to reach offer, then autoplay off. Seed 5, no fallback. Clean Y passed in 70.513s: offer observed 49517, one keyboard stake and one keys.drop seat:You at 49547, cash unchanged at zero, sole ring in pot at 49757. Sound log only, not speaker output. Neither past-line nor home-then-Y reported a result. No evidence for or against the proposed defect.

[Stock tests](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/tests/sound.realhands.test.ts#L500-L539) cover a placed stake with no duplicate and a separate no-hand stake. No tests/sound.keyshand.test.ts in P. [Placed-drop lookback](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/sound/things.ts#L571-L585) includes age 150 ticks; [fallback suppression](https://github.com/BrandonChurch93/VR-Poker/blob/b77881f3bf6f14286ebb38533b6c5f55719c441f/src/sound/system.ts#L522-L524) does not explicitly test keyboard origin. No product changes.
