# B16404 · Four physical stacks from the player’s pile to Sal’s

MEASURED: One desktop session passed 11/11 recorded checks. After buying a glass the player physically moved a $10 ante, a $10 opening bet and a $20 call. The four original IDs landed in Sal’s pile after his kings won the $140 showdown. The player then left with $150. There were no refused moves, page exceptions or Key A events.

## What happened

- Tick 858: the house took $10 for the glass. The player’s $200 fell to $190. The purchased glass was listed as bought.1 by 1488.
- 1753: ante_paid, $190 → $180 and $30 → $40 in the pot. Deal started at 2053, deal_done at 2054. Five physical player cards were in the row at 2570.
- 2834: the player bet $10 after Donnie checked. Bank $180 → $170, pot $40 → $50. Vince, Sal and Donnie all called; pot $80.
- 3532–4033: Donnie drew one, the player knocked to keep all five at 3619, Vince and Sal each drew three. This was a real draw decision, not a physical discard by the player.
- 4371–5289: the player checked, Vince bet $20, Sal called and Donnie folded. The player’s two stacks counted once as a $20 call, $170 → $150 and pot $120 → $140.
- 5583 and 5589: F presses after picking up the fan. The player showed queen high at 5666; Vince showed nines at 5786, Sal kings at 5997. The pot decision at 6091 awarded 14 stacks to Sal, no odd stack. The pot moved at 6682. Hand ended at 6802: Donnie $180, You $150, Vince $160, Sal $300. With $10 to the house that accounts for $800.
- Hand two reached the player’s ante with the other three antes already in. W at 7262, H at 7428, L held 7594–7706. Exactly one watch.leave and player_left at 7705, midHand false, $150. At 7706: stage over, reason left, no grips, watch and Help down. Stopped with Sal’s end_night pending; no claim of a subsequent night_ended event or another session.

## Same-ID evidence

[Raw trace](money.json) · [external driver](money.mjs) · [run log](browser.log). Each row below follows one ID through the left hand, unheld table contact, first sleep past the 0.16 m line, transfer to the pot, then final sleep on Sal’s side. All four changed owner to Sal on tick 6682. Each final state was on the table, asleep, zero linear velocity, no hand and no remaining path.

| ID | Left grip | Table | Asleep | Pot | Asleep with Sal |
| --- | ---: | ---: | ---: | ---: | ---: |
| stack.You.12 | 1536 | 1676 | 1681 | 1753 | 6743 |
| stack.You.13 | 2617 | 2757 | 2762 | 2834 | 6737 |
| stack.You.10 | 4890 | 5030 | 5035 | 5289 | 6731 |
| stack.You.11 | 5071 | 5212 | 5217 | 5289 | 6725 |

The wager stack .13 was released by pointer at 2730. It rested at (−0.0511337, 0.755, 0.0654026) m at 2762 and remained at those coordinates at 2834 when ownership passed to the pot. The reader’s 72-tick commitment interval began at sleep, not at button release. The first stack of the later call initially showed a pending one-stack read, but the second grip at 5071 preceded that deadline. After the second stack slept at 5217 the reader posted two together 72 ticks later. No premature one-stack call posted.

The driver inspected each tracked ID every step. trace.tracks retains status changes, game events, moving samples every six ticks and periodic stationary samples. Columns are tick, ID, heldBy, where, asleep, owner, spot, path present, position, velocity, pot dollars, player dollars, pending reads. Event ticks are just-processed ticks; snapshots show the next world tick. trace.controls contains the actual moves and presses, not the driver’s intended actions.

## Desktop stills

| In-game view | Tick | SHA-256 |
| --- | ---: | --- |
| [First betting turn](turn1.png) | 2570 | 6e968f90e14efdb480b3ac91dbcb297819550c795ab1b5b8591567258953249a |
| [Left hand carrying the bet](turn1-held-0.png) | 2730 | 5705dfb8bdde7410a0a1b460e09c02743450c40feb298f0f14eac88341e125f7 |
| [Draw decision](draw.png) | 3568 | 3beb9cf5afde7174e1dc2647e10562e44f4319ed28bb63f9205a8695cd51c290 |
| [After payout, next ante](payout.png) | 7212 | 32b496735340e49899d4c9be0e91d1bac01dfca3652e313bf02fda264b47e844 |

## Timing and sound limits

Live night.later seed 16404, autoplay off, 1280×720 desktop with 640×360 requested game view. The browser recorded 57 trusted events. The stock QA interface stepped every tick from world tick 8 to 7706 in 676 contiguous groups, at most 12 per observed WebGL submission interval. This deliberately distorts timing: 7,698 ticks are 128.3 seconds of game time, not the 976 seconds the command took. No native-speed, headset or listening claim.

The original WaveShaperNode → destination connection remained in place. A passive parallel AnalyserNode sampled 8,192 mono time-domain values per window at 48 kHz. All 676 sampled windows had a running context and positive RMS, peak absolute sample 0.537303; RMS range 0.00000748–0.139319. trace.mix columns are world tick, audio context seconds, state, absolute peak, RMS. This is intermittent post-mixer signal evidence, not continuous coverage or isolation of any particular cue. The browser was muted. Separately, matching encoded bytes and decoded buffer identities gave 14 money.push, 27 cards.deal and one watch.button native starts, all running at zero offset.

## Provenance and attempts · 21 Dec 2026, America/Boise

Clean game [157a32d30928d2c5db1c9706bcd486ef2e59183a](https://github.com/BrandonChurch93/VR-Poker/commit/157a32d30928d2c5db1c9706bcd486ef2e59183a), tree 465bd32fb484477e59584a51904ded4f61167095. Stock buildSite plus packDistAssets ran once outside the checkout. The identical before/after site seal was c3e9103290d4b12ce39293fabd94c024cffe30e636cd9aee37ab6674f68400f4 for 3,915 files and 283,956,526 bytes. Git status remained clean. Missing requests: /lobby-still.json and /lobby-still.png. Build warning: “inlineDynamicImports option is deprecated, please use codeSplitting: false instead.”

1. [Preflight](preflight.log) 06:05:22–06:05:58, estimate 6 min, limit 12, exit 0. External verified copy, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No install.
2. [Browser](browser.log) 06:06:00.560–06:22:17.009, estimate 26 min, limit 50, exit 0. No retries. Every logged disk gate exceeded 5 GiB. A separate [sparse receipt checkout](pin.log) preserved the first two frames at b6842045da1298a3bde4fcdb5177d15865d02f0b, stock commit 06:12:05.716–06:12:06.994, 16,394,174,464 bytes free, exit 0.
