# B15792 | Seek the siren during the pass, not after it

PASS on 9ac4997589efcf0222f0095bf4ff2a1314ab2adb, tree 4de6942f486c0572e33e13cc3271ef1ea3abef2a, sole parent BJ 4a10bf02ab98a2ebabcd87501f71d7cbc8ed8487. The [runtime](../../src/sound/player.ts) change only admits the canonical keyed non-looping sound past the transient cutoff. It uses the earlier of the positive listed duration and decoded end on entry, including when a file arrives after waiting. It also prevents redundant pan updates from cancelling the active seek rise. No media or pin changes.

[First start](README.md) failed 6 of 16 cases. [Second receipt](second.json) passes 16 of 16 plus 24 nested duration checks. The same results apply to Opus selection and forced MP3 fallback. The test models the loader and player clock with shipped-byte identification and manifest durations, not native PCM, listening or the frequency of a browser policy. It gives the street writer a deterministic calm acceptance rather than playing a complete night.

| Age in elapsed ticks | Before → after offset (s) | Other controls |
|---:|---|---|
| 0 | 0 → 0 | Immediate gain, take 0, pan −7.3 → −7.16833 |
| 15 | 0 → 0 | 250 ms grace unchanged |
| 16 | absent → 0.266667 | Pan −7.03667 → −6.905; next update at +2 ticks preserves scheduled rise |
| 60 | absent → 1 | Pan −5.98333 → −5.85167; normal six-tick updates |
| 719 | absent → 11.983333 | Last tick inside nominal file; no assertion of audible signal |
| 720, 721 | absent → absent | Cutoff at and beyond listed end |
| 60, car and watch | absent → absent | Both remain late transients |

On a seek the source gain rises from 0 at clock 1 s to 0.03935500754557775 at 1.05 s. Same-draw pan changes and the +16 case's next movement did not cancel it. After all original checks the +60 control issued a distinct gain SET to 0.019677503772788874 and a stop at 1.116667 s, scheduled to end at 1.166667 s. Both routes retained one bed, one master opening and no duplicate siren.

## Modeled duration stress

Nested in each route's final control, the same player was exercised in separate fresh visits with direct delivery and a held fetch. At 48 kHz, 577200 frames (+25 ms) admitted age 719 and rejected 720/721; 574800 frames (−25 ms) admitted age 718 and rejected 719/720. The wait arms first verified the file was absent with one waiting voice. These are synthetic boundary conditions, not an observation of real padding. The manifest's own shipped readbacks and the existing B15753 native receipt report 576000 frames at 48 kHz for both matching files.

## Receipt

One worker, 30/60 s, no installs or retries. Run head 926084f749abdf8270755f2078f0d16818aa6f07 tree 04705f31ac2c49cf2ee6aa7876166fec4edb71fa. Compared with first evidence 271e0ce6974f8ae483e8ccf5eb645e756853d82f only the runtime and [pass.ts](pass.ts) differ. The observer added 78 lines and removed zero; runner and all original checks remain. Player SHA-256 bc80d074fd93c8f0ea21095f0f9cb64c3b030542617b23b09be785504ab4316d; fixture 8789ca619d946e74fbd3e5f7d17552e37f6f6b9ba908ee358f98faa1325fee07; second.json a64f58a4f1be644f069f8c652a056d92901241c308b458a199f2e615d22e9f42.

Command: `time timeout -k 1 60 node tests/B15792/run.mjs /tmp/B15792-second.json`. Preflight 18,119,667,712 bytes free, minimum across cases 18,119,618,560. Exit 0; real/user/sys 2.305/2.045/0.579 s. No warnings. No third start.
