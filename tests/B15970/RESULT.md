# One hand paid and the lobby returned; audio sampled on a stepped clock

J completed one native keyboard hand in the packed desktop page. This is not a full playback pass. Only 16 of 248 Play requests had associated Web Audio starts. All 250 sound events and the head pose at every state tick are preserved. There are no audio samples here.

## Visit and visible controls

[Build and identity](PACKAGE.md) · [frozen observer](hand.mjs) · [timeline](observed/timeline.jsonl) · [inputs, game and frame observations](observed/visit.json). One local browser, fresh signed-out context, no account, remote host or service. Start 1 of this distinct route at 01:33:19.217 MT on 21 December 2026. Estimate / stop 360 / 720 s, process 133.658 s, internal through rehash 133.489 s, exit 0. Before 13,493,088,256 bytes free, after 13,483,061,248. Clean J and the full site seal matched before and after. No fixture, injected move, autoplay, extra audio branch, second start or rebuild.

Live night.first, seed 17, 60 ticks/s, public step clock, 640 × 360 render request, stats enabled. Native full-page 1152 × 800 captures; SHA-256 for each PNG and JPEG in the timeline. No document visibility or foreground-focus history was recorded. The visible page and trusted inputs below do not prove an ordinary continuous frame cadence.

| State tick | What the page showed or accepted | JPEG / original |
|---|---|---|
| Before Sit | First page, unseated; visible Sit clicked, trusted | [Entry](observed/entry.jpg) / [PNG](observed/entry.png) |
| 3 | Seated greeting, autoplay false, no stand-in systems | [Greeting](observed/greeting.jpg) / [PNG](observed/greeting.png) |
| 3569 | You: ante. A paid one stack; pot 3 to 4 | [Ante](observed/ante.jpg) / [PNG](observed/ante.png) |
| 3649 | Response A2.01; B at 4372 then paid one stack | [Response](observed/response.jpg) / [PNG](observed/response.png) |
| 5227 | Digit 3 marked Qh; D exchanged exactly one, index 2. B at 5671 and A at 6343 paid two stacks each; S at 6717 showed | [Draw](observed/draw.jpg) / [PNG](observed/draw.png) |
| 7193 | Showdown, Vince won with two pair. Not paid yet | [Pot](observed/pot.jpg) / [PNG](observed/pot.png) |
| 8203 | W 8045–8048 then H 8109–8112 opened Help; automatic hand 2 ante had begun | [Watch](observed/help.jpg) / [PNG](observed/help.png) |
| 8979 | After L held 8203–8335, game over, unseated and first page with Sit visible again | [Returned](observed/returned.jpg) / [PNG](observed/returned.png) |

Game event ticks precede observed state by one. Pot ended at 7192 for $190, 19 stacks, no odd stack. At 7904 pot_pushed moved the pot from 19 to zero, Vince 14 to 33, Donnie 19, You 14 and Sal 14 unchanged. Hand ended 8044. Player left at 8297 with $140, midHand false. Night ended 8978, reason left, one hand played. All ten keydown/up pairs were trusted. The interval after Help was advanced in batches: the actual watch touch time, fade and full farewell were not visually followed.

## Sound API observations, not device playback

[Game events](observed/sound-events-api.json) · [listener](observed/listener-api.json) · [decode and start records](observed/webaudio-api.json) · [all 248 Play requests by ID, tick and take](play.tsv) · [file-only audit](audit.mjs). The raw record is commit 1f82b0f427abf75f168b7fc15d08d1f79e472df1. Listener state 0–8979 inclusive, 8,980 contiguous samples of hands.head with position, quaternion, page performance time, hand number and current event count (4 to 250). No interpolation. Every event tick has a pose. The additional rows are one stop and one set. Browser timestamps and Node elapsed time have different origins.

No HTTP missing paths, page errors, logged warnings, failed decodes (560 resolved), unlisted Play IDs, silent stamps or sampled player skip messages. The visible stats reported zero not on site and zero not decoded. No private late/held counters were exposed. Stock Chromium is muted. The running audio context accepted 16 source starts: four beds, one radio, four short effects and seven voices. Each buffer matched a packed file SHA and its public bytes. The short effect row assignments use same piece and the 15-tick lateness window, not private player callbacks.

| Voice | Play → sampled state | Buffer s | Age s | Start offset s | Remaining file s at start |
|---|---:|---:|---:|---:|---:|
| E1.01 | 0 → 3 | 3.99 | 0.033 | 0 | 3.99 |
| D4.05 | 3520 → 3569 | 2.38 | 0.800 | 0.800 | 1.58 |
| A2.01 | 3648 → 3649 | 2.36 | 0 | 0 | 2.36 |
| A6.11 | 4383 → 4384 | 3.12 | 0 | 0 | 3.12 |
| B1.04 | 4570 → 4571 | 1.36 | 0 | 0 | 1.36 |
| B3.07 | 7949 → 8045 | 2.24 | 1.583 | 0 | 2.24 |
| A1.01 | 8164 → 8203 | 0.98 | 0.633 | 0.633 | 0.347 |

Age is (sampled state − Play tick − 1) / 60, not wall latency. All seven requested start times equalled their observed audio-context clock. B3.07 decoded at 8045 and started from zero despite its age. D4.05 has a game stop at 3648 with atWord true and fadeTicks 4, 15 ticks before its listed speech end 3663. The next sampled draw came much later in wall time. Actual source stop, natural completion, ducking and audible duration were not measured.

## Omissions

The public clock advanced in long batches, often with no intermediate draw for the player. The ledger distinguishes the next sampled draw from an exact player sync time. No associated start was seen for 232 rows: 43 of 50 voices and 189 effects. Of these, 42 voices and 185 effects had already passed their listed file spans at the next sample. Four effects still within duration were money.push 3538, cards.overhand 3632, money.rake 7952 and cloth.satin 8940; each was older than the [short-effect grace period](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/src/sound/player.ts#L974-L985). For E9.05 at 8899 the nominal age was 1.317 of 1.32 seconds but its speech end was 8978 and the next sample was already the lobby. E9.03 and E9.04 also had no observed starts. The omitted rows are not confirmed loader skips, and they cannot be credited as played. Ordinary cadence remains untested by this visit.
