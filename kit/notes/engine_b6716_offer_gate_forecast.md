# B6716 (2): Forecast for `e705dfa18` offer-gate runs (pushed before any run)

Headset: UNKNOWN
Target commit: `e705dfa18` (`scratch/engine-lobby-warm` stays untouched at `e705dfa18`; on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed).
Run discipline: one process at a time, `df -m /` checked before every run (stop 1,600 MB; nothing starts under 1,640 MB), stop each at 900 s, no rerun of any red file.

## (2)(a) `tests/page.b3635-reload.test.ts` (whole file, 5 rows)

1. `B4837: the dist these rows read was built from the tree they run on` — **GREEN** (`dist/` stamp matches `e705dfa18`).
2. `film: the reload of a seated page is committed within 5 s` — **RED by value as on the line** (expected ~60–70 s vs 5 s bar under SwiftShader software drawing; a single 16-sample film frame costs ~61–66 s regardless of lobby warm).
3. `film and rough, no ask of the drawer between the press and the reload: beforeunload and pagehide within 0.25 s (B4478 (2))` — **GREEN** (unload handlers do not wait on `lobbyWarmFence`).
4. `film and rough: no shader program is first built in the first six frames given after the press (B4561 (2))` — **GREEN** (`first = 0` on both film and rough; `e705dfa18` compiles hidden meshes + unlit words batch in the lobby).
5. `rough: the reload of a seated page is committed within 5 s` — **GREEN** (expected ~1.5–3.9 s <= 5 s; 1 prior run read 3.60 s; spread unknown; if > 5 s, report as NOT MET and forecast miss with no rerun).

## (2)(b) `tests/page.b5071-heldframe.test.ts` (3 rows) and `tests/page.b4797-uploads.test.ts` (2 rows)

- `tests/page.b5071-heldframe.test.ts`:
  - `A. rough, a capture page as tools/clip.mjs opens it: still() on a lost context throws with the frame's number and returns no PNG` — **GREEN**.
  - `B. the same page: still() whose context is lost in the middle of its draw throws with the frame's number and returns no PNG` — **GREEN**.
  - `C. the recorder: tools/clip.mjs draws through its one stillOf(), which rejects with the frame's number on a lost context` — **GREEN**.
- `tests/page.b4797-uploads.test.ts`:
  - `film: in each of three seated frames no load is sent more than once` — **GREEN** (no duplicate per-frame uploads added by `e705dfa18`).
  - `rough: in each of three seated frames no load is sent more than once` — **GREEN** (shop house card texture uploaded once in lobby before seating, not duplicated per seated frame).

## (2)(c) `npm run hostcheck`, `npm run budget`, `npm run draws`

- `npm run hostcheck` — **GREEN** (initial load 4.73 MB of 25 MB, total `dist/` 283.06 MB of 400 MB, no new assets added).
- `npm run budget` — **GREEN** (`e705dfa18` changes no geometry, triangle count, or draw call count; rough still had 78 draws / 178,948 triangles, `diff_px = 0`).
- `npm run draws` — **GREEN** (unchanged per-part draw counts).
