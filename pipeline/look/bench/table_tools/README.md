# The table unit's proofs

One command draws the table's fixed test views from a clean commit and puts each beside its approved picture.

```bash
bash pipeline/look/bench/table_tools/make_proofs.sh table_pass19
```

- It stops unless `git status --porcelain` is empty, so a proof is of exactly `HEAD`.
- Stills: `table.top`, `room.v1`, `room.v2`, `room.v3`, each at the film tier (2720x1530) and the rough tier (1280x720), take `hand.before-draw`, frame 33, drawn by `src/world/bench/still.mjs` into `out/work/table_proofs/<pass>/` (git-ignored). Two drawings at a time.
- The approved pictures are copied to `/tmp/approved/` and only the copies are read.
- `make_sheets.py` writes into `pipeline/look/bench/<pass>/`:
  - `top_<tier>.jpg`, `v1_<tier>.jpg`, `v2_<tier>.jpg`, `v3_<tier>.jpg`: the build on the left, the approved picture on the right, the same size, no label.
  - `crop_<name>_<tier>.jpg`: 3x crops of the felt and rail, the cards, the money, the glasses and the bottle, the ashtray and the lighter; the build on the left, the approved picture on the right; the boxes are in `crops.json`.
  - `metrics.json`: for every pair, the mean colour of each side (CIE Lab, D65), the CIEDE2000 distance of the two means, how far L* spreads, and a detail number (the mean L* step between neighbouring pixels).
  - a `.record.json` beside every picture, with the full commit, `changes: 0`, and the still's own record.

The numbers are measures of colour and detail. They do not say whether a picture looks right; the pictures are for that.
