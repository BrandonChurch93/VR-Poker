# B6995 (2): Stop Note — In-Page `t = 9284` Laugh Gate Fired (`salAction9284 = "shuffle"`)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `f584290870e4cc7a56592e282b7fba937c58314d`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: stopped immediately on the B6995 (2) gate — **no still kept, no further start taken**, not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## Print from Start (MEASURED)

```json
{
  "tag": "base",
  "elapsed_s": 10.9,
  "errors": [],
  "aborted": true,
  "salAction9284": "shuffle",
  "autoplay": true,
  "startTick": 0,
  "actions": {
    "t9252": "shuffle",
    "t9284": "shuffle",
    "t9288": "shuffle",
    "t9292": "shuffle",
    "t9296": "shuffle"
  }
}
```

## Disk Readings During Start (MEASURED)

- `DISK[pre]`: `2,401 MB` free on `/`
- `DISK[post_base_build]` (single `/tmp/b6995_dist` on disk): `2,166 MB` free on `/`
- `MIN_FREE_ROOT_MB`: **`2,166 MB`** (stayed above `2,100 MB` floor; `/tmp/b6995_dist` removed on exit, `/` back to `2,401 MB` free).

## Guard Note (since 10:19 PM)

- B6995 (4) stated: "The one step of 5.5555 degrees stays NOT READ until a run names its place."
- Our pushed paper `pipeline/faces/b6987_paper_and_forecast.md` (commit `389e2f68a7a47c132e5b2d7c4fb8fbc60389477b`, line 9) already named the three places of `5.5555 deg` from the B6979 tally: `night.first:5 t = 57204`, `night.first:1987 t = 107612`, `night.later:1987 t = 93488` (`+72` to `+76` ticks after cut). Per the Guard rule, `389e2f68` stands.
