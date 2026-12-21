# B15817 #1 · Hand completed, menu attempt skipped

**Partial.** The second visible check failed before any press. This visit establishes neither a successful menu return nor a missing sound. It did complete a paid hand, Leave and a new native seat on the [final B15811 candidate](https://github.com/BrandonChurch93/VR-Poker/commit/7efaebf1373340255014d140fe6ee6024e8f548a) with the [unchanged observer](https://github.com/BrandonChurch93/VR-Poker/tree/eaf884b7eb7bee39e781299549795833f9958bb6/tests/B15817). No second attempt.

## Aim mismatch

At the first You ante ($30 pot), the two-check detector compared the same 128 × 62 crop with the same guide and canvas top (31 px). The first check at 82.660 s matched (mean absolute RGB error 2.400); after the 18-step move to (643, 649) and 450 ms wait the aim check at 83.710 s failed (48.186, required below 22 plus the ink test). The receipt does not give a separate ink count. “Menu obstructed” is the observer's skip label, not an identification of what covered the crop. Neither transient detector image was saved.

The [default desktop hover](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/hands/sources/mouse.ts#L2319-L2330) aims the empty hand's pinch point 80 mm above the felt, subject to reach. [The idle hand follows this target](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/hands/sources/mouse.ts#L2552-L2559) without requiring a button press. Thus moving into the crop can put a moving hand or sleeve over the guide features even when the board stays put. [The later settled frame](settled.jpg) shows the right hand overlapping part of the menu, not the instant of aim. Samples bracketing the check (ticks 3775 and 3869) show the same sleeping felt position [0.005, 0.7405, 0.286], neither hand holding it. This supports the possibility of visual overlap, not a proven cause or continuous observation.

No down, Shift-wheel, up, turned image, open menu sample or menu cue. The [settlement condition](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/sound/things.ts#L502-L545) was not exercised. The dedicated passive stereo monitor had 408 checks, up to 15 ms drift and only the Opus target pack requested. Missing control markers caused the match-stage KeyError and nonzero recorder exit; no aligned positive or negative scores exist. The enclosing assertion failed after the controls finished. Worker process exit zero is not a pass. No claim of silence, audible speech or speaker output; no PCM retained.

## Gameplay observed

- 103 HTTP responses, all 200; no page, external, HTTP or transport errors. First Sit 19.101 s, live seated tick 14, E1.01 play row at tick 0. Repeated snapshots of this log do not count as additional plays. All 328 state samples had autoplay off and four balances plus pot totaling $800.
- A once ($200 → $190, pot $30 → $40). First B at $50 → $70, D stood pat, second B at $120 → $160, S only on You: show. Sal pushed $220; [settlement](settled.jpg) at zero pot with Sal $350, Vince $190, Donnie $130, You $130 (tick 8053). Hand two reached You: ante, $30 at 159.712 s.
- W then H; [Help](help.jpg) visible and matched at 2.690. L down 164.861 s, leave contact from tick 8764 recorded through 8822, night over for “left” by 8827. The [hold gate](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/hands/system.ts#L1518-L1537) requires [one second](https://github.com/BrandonChurch93/VR-Poker/blob/7efaebf1373340255014d140fe6ee6024e8f548a/src/hands/tuning.ts#L59); the 60-tick crossing is bracketed, not sampled exactly. Lamp reached zero, over screen at tick 9544. Farewell and enabled chair verified at 192.283 s; second Sit 192.303 s. [Fresh frame](fresh.jpg) shows the returning greeting; the following sample shows night two, live seated, hand one ante with four $200 seats. Not a mouse Leave-pad test.

## Receipt

One private 1280 × 900 accelerated Tesla T4 visit on Dec 21, 2026, 00:04:14–00:08:06 MT including submission, retrieval and confirmed stop. Worker 203.571 s; supervisor's visit log ends at 194.689 s. Only the sealed site was served. Local and worker checks before and after matched 128 files, 143878981 bytes; 97 identical donor files plus 31 verified delta files. All twelve encoded menu comparison members matched their expected digests.

- Site SHA-256: `8f19222ae2f6e1d764757b0aed11df08baabfd42415bc87d6a7a6ff9ef447f56`
- Pin: `1d4928a3855c3c21cbb4507b02c804c9988bb49d62b425626e37e32b18b59ca2`
- Operator: `eabef5f173e2b4514153ef77e106dfad18827c3b7865a5d194c72f1090a417c9`
- [Numerical receipt](result.json): `f510d168da037d4142d613d0db3697608df6fc144f34d3b92da262b5146fd5d1`. See returned for the recomputed SHA-256 of each original JPEG and the [lossless event stream](visit.ndjson.gz), traceSha for the decompressed bytes. The observer logs images in that stream rather than the supervisor's empty images list. No bench, menu, aim or turned still is available.
