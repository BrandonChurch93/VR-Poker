# B15881 · Passive noises from the actual duplicate

Base 104552abb731e29e580512f67d25a6c6df0fbbf5. No prior specific paired passive-placement starts found in available history. Prior tests/shop.noises.test.ts checks the reporter and single drops, tests/twin-spray/contact.test.ts active stream contact. Neither rerun. All three starts consumed, December 21 2026 UTC. Same command each (15 s estimate / 30 s hard):

    NO_COLOR=1 timeout -k 1 30 npm test -- --config tests/B15881/isolated.config.ts tests/B15881/noise.test.ts --maxWorkers=1 --retry=0 --no-cache --reporter=verbose

- 07:35:49.464 fbbce74690ad2d1131a86a326e0483c118441ce4 exit 1, 3.617 s, free 17493438464 bytes before/after. Five positional failures, one fallback pass. Three felt cases stopped at the second item's contact precondition: the spare was itself above the surface. No positional conclusion for those three on this start.
- 07:36:16.349 cee2766d8ebf3ac18712ace4041211cc4274960c exit 1, 3.606 s, 17493356544 bytes before/after. Added only layAt and its import to rest the spare before the other purchase falls. All eight failed on position alone, fallback passed.
- 07:36:38.806 c072b2d6ba35ecf2b20a13c97c25f57e6cea22e2 exit 0, 3.609 s, 17493254144 → 17493311488 bytes. All nine passed. No test/config difference from second run. Test SHA256 7fe2ab62d7bda946900a5fe8cf9a18f30d375827d5bdc09c37a4fbfdfa7ee8f9.

Two delivered purchases. Left/right second can at x ±0.26 m, y 1.01 emitted once at tick +4 despite further reversals. Previously the opposite hand at y 0.98 sounded. Real stepFreeThings contacts of hairspray, tonic and ball on floor at x 1.15 and hairspray, extinguisher and ball on felt at x 0.18 previously used the spare at x −0.26. Each now matches the surviving thing's complete position copied at shop sync, even after moving the item. Removed can keeps prior generic fallback.

Only spray.shake, drop.can_floor, ext.down, ball.table and ball.floor. The engine keeps the detector ID privately per hook and resolves it only for a present, matching, finite, non-away thing. Neither hook nor final row gains a serialized field. The world source stays the kind, not a moving thing. No player, levels, active uses or other impacts changed. Shop event proof only; no PCM, headset or listening claim.
