# Street gap reuse

The [checked commit](https://github.com/BrandonChurch93/VR-Poker/commit/e88ad74b35c9e287ce57e169fd22f766a9284eba) changes only the room's internal last-start reader and adds the [comparison](./street.test.ts). The [sanitized log](./check.log) covers that commit, not this evidence-only child. Six unchanged street tests and two new tests passed; full `npm run typecheck` exited 0.

## What was counted

In isolated room steps at 60 Hz from tick 0 through 108000 inclusive, the test forwards every random hash request to the real implementation. It counts only the car and horn gap streams. The comparator calls the unchanged public car and horn schedules from zero each tick as the [prior implementation](https://github.com/BrandonChurch93/VR-Poker/blob/dcb81c0d77aa27b7426a99e9dc070f79a8344e42/src/scenes/room/street.ts#L128-L147) did, and independently assembles ordered sound events. It includes duplicate siren records, one at the first car's start and another siren one tick into the third car.

| Seed | Identical rows | From zero | Cursor | Gap hashes avoided |
| ---: | ---: | ---: | ---: | ---: |
| 2 | 801 | 638662 | 11 | 638651 |
| 42 | 721 | 631877 | 10 | 631867 |
| 1987 | 801 | 638015 | 11 | 638004 |

These are operation counts, not time or frame rate. No whole game, display, rendering, or headset performance was measured.

The cursor holds only the last and next rounded boundaries and the next draw index for each stream and world. With the same inputs, between those boundaries the last start cannot change. At a boundary it advances using the same indexed hash and integer sum until the next boundary exceeds the requested tick. Earlier intervals or changed seed, tick rate or gap endpoints restart at zero. Siren eligibility is evaluated again, never cached. A separate comparison covers jumps, repeated ticks, rewinds, interleaved worlds and changed settings.

## Check conditions

Two starts; no retries. Setup allowed 120 s (240 s cutoff), free 16498323456 bytes before fetching and 16498229248 before switching, above 5 GiB plus 2 GiB. Checked clean base dcb81c0d77aa27b7426a99e9dc070f79a8344e42. Verification allowed 120 s (240 s cutoff), above 5 GiB plus 1 GiB before each command. Checked clean HEAD, lock blob 311fe9aedbe1735f976057892739a223459a5644, unchanged stock street test blob 8a9990298ba0b9789b0ddd03e1d65fb73b0df407, and detached VRPOKER_REFERENCE_COPY tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 hashes. Offline npm, no install. The log replaces the absolute workspace path.
