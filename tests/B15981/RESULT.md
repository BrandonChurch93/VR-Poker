# K local play checks: hostcheck and mouse visit passed

Two single starts on the same [sealed stock play site](PACKAGE.md), not standard dist or a published address. A full [inventory](K.tsv) and [guard](seal-K.cjs) matched before and after each. Fresh output paths, no rebuild. Timings include pre/post checks; logs combine stdout and stderr.

| Dec 21 2026 MT | Check | Estimate / hard stop s | PGID | Free bytes before → after | Elapsed s | Exit |
|---|---|---:|---:|---|---:|---:|
| 01:44:42.193 | [Host log](host.txt) | 60 / 120 | 549 | 10,469,335,040 → 10,469,306,368 | 18.638 | 0 |
| 01:45:08.571 | [Visit log](whole.txt) | 420 / 840 | 904 | 10,469,306,368 → 10,464,071,680 | 323.050 | 0 |

## Local strict hostcheck

`npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15981-host/hostcheck.json`

The [record](host/hostcheck.json) passed 14/14. First load through still and button: 29 files, 7,472,463 bytes in 0.6 s. Ready: 101 files, 70,541,984 bytes in 8.8 s. No outside calls or missing files. Local top-level XR policy allowed; no headset or live-address test. 3,817 pack-only members plus three direct members checked. Stock record says cleanBuild false because this check reused the package; its default agent label is not a claim that the lead ran it. This is not a clean-build gate record.

## Whole visit

The stock [loopback server](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/tools/lib/frozen.mjs#L57-L75) served only out/work/play/site. Passing the address bypassed the default dist builder. [Stock visitor](https://github.com/BrandonChurch93/VR-Poker/blob/099d9cb764aa6362d695fb55b127674687781539/tools/visitor.mjs#L627-L655) used the live game with stepped ticks, not hand.whole, a take, determinism, reset, a timing test or an audio probe.

`node tools/visitor.mjs --address http://127.0.0.1:44459/ --seed 1987 --hand 1 --every 0 --out out/work/B15981-whole`

[Visitor record](whole/visitor.json): first view 8.9 s, seated 21 s. The first pointer down was at tick 3615 on canvas (389,588); the completed ante was reported at 3929, not the down tick. The visitor moved stack.You.14, checked at 4827, kept all five at 5662, called with stacks 12 and 13 at 7236 and showed at 8169. Vince’s pair of tens won the 12-stack pot over Sal’s nines, Donnie’s fives and the player’s seven high.

[Before](whole/state.before.json) tick 12 → [after](whole/state.after.json) tick 9569 (hand 2): Vince 20 → 29, each other seat 20 → 17, pot 0 → 0, total $800 → $800. Autoplay false in both states. Help opened and changed the picture at 9751. Holding L with Help open led to farewell and return to Sit down by tick 10513, game over, unseated. No direct move keys, page errors or server misses. All three men built, no fallbacks, zero flagged; the reported standIns count is 23, not zero.

Named stills: [lobby](whole/first.png), [seated](whole/seated.png), [next hand](whole/end.png), [Help](whole/help.png), [returned lobby](whole/left.png). No clip was requested. The run demonstrates this one local stepped path, not continuous mouse cadence or GPU performance.
