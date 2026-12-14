# B7831 Item 2(iv) Paper 16: Cross-Checked `FOUND, NOT MENDED` Ledger & Guard Matrix (B7831 Papers 1–18)

Date: 2026-12-14 (~12:46 PM MST)
Order: B7831 Item 2(iv) — "then B7828 3 (v) again: the next FOUND, NOT MENDED of your own papers, in your own order, paper after paper."
Branch: `agent/world-light-b7768-neck` (pushed via GitHub Contents API from `/tmp/PAPER_b7831_item2_iv_16_found_not_mended_ledger.md`; no start, no build, no fetch, no removal, no test edited, NOT TYPED)

---

## 1. Pre-Read Forecast and Outcome

- **Forecast 1**: All 18 prior B7831 papers exist cleanly, `/` free space remains `>= 1,830 MB`, and `/home/user/workspace/VR-Poker` prints nothing for `git status --short references/approved` and `MANIFEST 15 OK`.
  - Outcome: **STOOD** (`MEASURED`: `18` B7831 papers in `/tmp`, `/` = `1,835 MB`, `/dev/shm` = `2,723 MB`, `git status --short references/approved` empty, `MANIFEST 15 OK`).

---

## 2. Complete `FOUND, NOT MENDED` Defect & Guard Ledger (`MEASURED`, with burnt shares)

| # | Defect (`FOUND, NOT MENDED`) | Key Numbers & Burnt Share (`max == 255`) | Primary Code Location | Paper Hash(es) |
|---|---|---|---|---|
| 1 | **Sal R hand `R=255` burn** | `sal_R_hand` `[720,445,785,485]`: **11.1% BURNT** (film, `395` px) / **11.5% BURNT** (rough, `411` px); `sal_L_hand` `0.0%` burnt | `src/world/lights.ts:200-201` (`capStart=0.60, capKnee=0.24` -> `0.30, 0.20` asymptote `0.500 < 0.5372`) | `cd7e8ac599`, `3fa460e7d9`, `0fdf92fb52` |
| 2 | **Donnie mid-face gap `R=255` burn** | `donnie_cheek` `14.1%` / `17.5%` BURNT, `donnie_nose_bridge` `12.8%` / `14.5%` BURNT, `donnie_nose_tip` `7.8%` / `10.1%` BURNT, `donnie_upper_lip` `6.9%` / `9.4%` BURNT (`270`/`328` px); `forehead_upper` & `chin` `0.0%` burnt | `src/world/lights.ts:111-118` gap `vHeadRestPos.y in [-0.064, +0.022]` -> separate knee `0.60, 2.00` (must NOT lower `DONNIE_FOREHEAD_KNEE` or set `crownSoftCap > 0`) | `73dd2beec0`, `a1c1bd4c02`, `2dbff02224`, `53d8a5d73e` |
| 3 | **`menHandLight` rough mask collapse (`95.8%`)** | Rough `donnie_L_hand` `+13.4 R / +11.6 G / +11.7 B` over film; rough `vince` hands `+8 G / +10 B` over film | `src/world/lights.ts` `menHandLight` rough mask + `donnieCompExpr` (`lights.ts:1646`) + `bsDonnieLScale = 1.46` (`lights.ts:1659`) | `6c8d15b63a`, `22336cc171` |
| 4 | **`vince_R_hand` bypasses `capSnippet` (`0.120, 0.055`)** | `vince_R_hand` `211.1/130.2/101.9` (`0.0%` burnt, `+20.5 R` over `V1_BOXES`); `vince_L_hand` `211.1/130.8/106.3` (`0.0%` burnt, `-8.2 G` below `V1_BOXES`) | `src/world/lights.ts:1648-1650` (`vBodySkinWorldNY * bsNearFelt` bypassed on elevated card hand; needs world-Z gate) | `9d9382ce45`, `3b91becb8a` |
| 5 | **3 static-RGB unit tests blind to live drift & burn** | `world.body.skin.test.ts` (today **2 GREEN / 5 RED** live on both tiers), `world.hand.skin.test.ts`, `world.skin.grade.test.ts` (Donnie cheek `+29..30 R` drift) | `tests/world.body.skin.test.ts`, `tests/world.hand.skin.test.ts`, `tests/world.skin.grade.test.ts` (companion browser test pattern in `ea64553862`) | `8ca61395c3`, `ea64553862`, `b468a0139a`, `53d8a5d73e`, `e4510f9521` |
| 6 | **`world.donnie.neckstep.test.ts` unit-only** | Checks `0.15 < DONNIE_NECK_FILL_STRENGTH < 0.75` only; `throat_b7783` `[1095,321,1111,336]` (`0.0%` burnt) shifts `-32/-54/-63` cleanly while wide `donnie_neck` `[1045,318,1095,342]` is **68.2% BURNT** on rough (wall bleed) | `tests/world.donnie.neckstep.test.ts`, `src/world/lights.ts:125` | `3fcb8c88b7`, `cf4f55f46f` |
| 7 | **Donnie rough cuff & hairline edge burn** | Rough `hand.before-draw` viewer-L cuff `43` px (`0.0` px on `bet-touch`); hairline strip `donnie_fh_upper` `[1058,224,1104,240]` `4.8%` film / **5.6% BURNT** rough; `donnie_R_hand` rough `4.7%` burnt | Baked rough albedo/roughness (`donnie_painted` `bsMask` at `lights.ts:1641` excludes white cloth) | `e662f0c4df`, `b5cb1ca703`, `02cc53d8a8` |

---

## 3. Verified Guard Constraints for Future Edits (`MEASURED` by code read)

- `tests/world.head.forehead-collateral.browser.test.ts`: requires `DONNIE_FOREHEAD_KNEE` untouched (separate mid-face knee block required).
- `tests/world.skin.grade.test.ts:118`: pins `MEN_SKIN_GRADE.donnie.crownSoftCap === 0`.
- `tests/world.donnie.forehead-r240.browser.test.ts`: pins `fhR240Pct <= 2.0%`, `mfOverFh >= 0.80`, `ckOverFh >= 0.65`.
- `tests/world.donnie.laugh-lip-r255.browser.test.ts`: pins `at255 === 0` on lower lip (`y < -0.064`).
- `tests/world.sal.bodymask.test.ts` (`LAB_ROW`) & `tests/world.hand.skin.seat.test.ts`: both require `node tools/record-film-lab.mjs` in the same commit as any `src/world/lights.ts` edit (B3478); `LAB_ROW` samples Sal's `handL`/`handR` live on rough (`hand.ante` seed 42) against `film-lab-record.json` (`<= 1.0` CIELAB).
