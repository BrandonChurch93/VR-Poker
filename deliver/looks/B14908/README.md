# B14908 — one list-timed capture, seed 1987

MEASURED on clean B14900 `07fddeca7cceacc0bdf84c825ecbef0f880dc967`, tree `6558cc81396c505f5fa04a864d5effa230dda070`. No code or test changes. Separate game and evidence worktrees. Main journal 506df988, Status 1077 (read via fresh local ref after shallow main update rejected). Same approved Git tree as B14869 (4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798); external copies rechecked 15/15, configured keys 14/14. Same lockfile and installed dependencies, no new install. 14 GiB free at launch.

Dec 20, 2026 MT: prepared 4:24:21, started 4:24:48, ended 4:25:53. Single attempt, 65 s wall time, estimate 120 s, cutoff 240 s; preparation and proof estimate 4 min, cutoff 8. Stock invocation with VRPOKER_REFERENCE_COPY pointing at the external copies:

    npx tsx tools/lib/gate-night.ts --mode capture --seeds 1987 --timed list --out /home/user/workspace/out/B14908.json

## What passed

Exit 0 (B14908.log timestamps UTC). List read: 772 items, 635/657 lines timed to files, 597 retained word-time sets. The gate starts night.first at the beginning and steps by one until game.over. No preset seek or seed override. 121,132 ticks at 60 Hz (2,018.9 game seconds), 1,729 happenings, longest quiet 779 ticks against 7,200; no exception or stuck turn. On all 121,132 ticks the gate found 52 cards with distinct rank/suit pairs. 645 lines started, zero consecutive duplicates or repeated once-only lines. Terminal night_ended reports left after 23 hands, $840, not a keys-loss or keys-hold termination. B14908.json is the unmodified receipt.

## What this cannot prove

The stock command is **not a hands-played or stand-in-free path**. See tools/lib/gate-night.ts:76, src/capture/worldtake.ts:111–168, night.first in the preset registry and src/core/systems.ts:95–130. The gate requests autoplay:true but neither it nor this preset asks for byHands. Real hand and table systems plus the real move reader run, but madeUpPlayerByName adds scripted moves (standIns: ["moves"]). In src/core/standins/moves.ts:100–101 the player can leave at start_hand. This is not a measured watch interaction.

The stock counter observes the entire tick sequence but exports totals, not a chronological event ledger, prior keys history or per-hand balances. The terminal figure comes from playerDollars, not an independent referee. Full cash conservation and detailed chronology remain UNKNOWN. No second replay. One seed and mode only, not all six checks of kit/09 row 10, a full Phase 7 signoff, a browser test or headset evidence.
