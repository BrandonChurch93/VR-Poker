# BC · Compiler and final sound unit checks

Verified `lead/join-b15736` at `bfe51591be151904b6526eb98017260fc525c88d`, tree `7497f7afdac2b2093aad3bfd2df9b80b01d73507`. The detached checkout remained clean. Five paths changed from BB: three source files and the two unit fixtures.

| Check | Start to finish, Dec 20 2026 MT | Elapsed incl. RC capture | Estimate / cap | RC | Result |
|---|---|---|---|---|---|
| [Stock typecheck](typecheck.log) | 23:16:23.708591739–23:16:32.632429318 | 8.923837579 s | 60 / 120 s | [0](typecheck.rc) | No diagnostics |
| [B15726 start 3 of 3](pending.log) | 23:16:34.769457634–23:16:39.982571317 | 5.213113683 s | 20 / 40 s | [0](pending.rc) | 6/6 passed |
| [B15732 start 3 of 3](pile.log) | 23:16:41.452120711–23:16:46.475804388 | 5.023683677 s | 10 / 20 s | [0](pile.rc) | 7/7 passed |

Before each separate command the external copy passed verification, dependencies matched, lazy fetching was disabled and free space exceeded 5 GiB. See the [compiler](typecheck.gate), [pending audio](pending.gate) and [pile](pile.gate) records for exact commands and hashes. Native outputs and numeric statuses were saved separately before review. Shared logs omit terminal styling, surrounding whitespace and the checkout path.

- B15726 matched Git blob `2515360be79ac378769e7e846e8e0f012e21e5ec`. The [two earlier runs](https://github.com/BrandonChurch93/VR-Poker/tree/54874e326c6392d4c64bc7a1621930ebae40daf3/tests/B15726) covered the same six cases.
- B15732 matched Git blob `9e86d71f016bb94bb25bb00b9b813cff719dc02b`. The [two earlier runs](https://github.com/BrandonChurch93/VR-Poker/tree/75440027f64ae3c5e54f4994e10252fb8af18fff/out/B15732) covered the same seven cases.

These checks cover modeled gesture and audio-clock transitions and pile handling sound events. They do not establish browser permission behavior, physical audibility or a full gameplay pass. Neither fixture has another attempt remaining.
