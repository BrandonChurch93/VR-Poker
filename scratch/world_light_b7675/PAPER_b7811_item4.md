# B7811 Item 4 Paper — Actions Where Each Man's Right Hand Is Clear of the Player's Cards From the Seat (`room.v1`)

- **Timestamp (MT)**: `2026-12-14 11:04 MST` (`MEASURED`)
- **Sources read (read-only)**: `src/scenes/sal/puppet/actions.ts`, `src/scenes/vince/character.ts`, `src/scenes/sal/character.ts`, `src/scenes/donnie/character.ts`, `src/world/lights.ts`, and our measured `b7805_rough_bet_sheet.jpg` (`323b489911`).

---

## Pre-Read Forecast (cast before inspecting `actions.ts` and `character.ts`)

1. Vince (left) and Sal (center) are clear of the player's card fan (`x ≈ 830..1075, y ≈ 420..560`) in 100% of their actions, and our scratch change touches ONLY Donnie (`0` Vince/Sal actions show it).
2. Total actions per man: `10–18`.
3. Donnie actions moving his right hand clear of the player's fanned cards: `4–8` (plus all actions clear when the player's cards are down/folded/between hands).

---

## Measured Counts & Action List (`src/scenes/sal/puppet/actions.ts`, `46` Total Actions)

- **Player's card fan footprint in `room.v1`** (`MEASURED` on `b7805_rough_bet_sheet.jpg`): **`x ≈ 830..1075, y ≈ 420..560`**.

### 1. Vince (seat left, `x ≈ 200..470`)
- **Clear of player's cards**: **`29 / 29` actions (`100%`)** — all shared player-seat actions (`idle`, `ante`, `push a bet`, `call`, `raise`, `match the keys`, `top up`, `take stacks back`, `look at his cards`, `knock`, `fold`, `ask for cards`, `show his cards`, `pull in the pot`, `laugh`, `lean back`, `lean in`, `nod`, `good night`, `sip`, `offer the keys hand`, `take the keys`, `take the money`, `nudge`, `wave it back`, plus Vince-only `shoot his cuffs`, `smooth his jacket`).
- **Shows our scratch change**: **`0 / 29`** (`src/world/lights.ts` scratch lines gate on `manKey === "donnie"` and `entry.man === "donnie"`).

### 2. Sal (seat center, `x ≈ 480..780`)
- **Clear of player's cards**: **`40 / 40` actions (`100%`)** — `12` dealer actions (`call the ante`, `shuffle`, `deal`, `take a fold`, `deal the draw`, `dealer draws`, `call for the cards`, `read a hand`, `push the pot`, `gather the cards`, `slide stacks back`, `break a roll`), `2` Sal-only business (`puff his cigar`, `square the deck`), and `26` shared actions.
- **Shows our scratch change**: **`0 / 40`** (not touched by scratch `src/world/lights.ts`).

### 3. Donnie (seat right, `x ≈ 800..1200` — `30` actions, excluding `serve`)
- **When player has NO card fan up** (before deal, `ante`, after player folds, showdown, between hands, `hand.before-draw` tick `33`): **`30 / 30` clear**, and `vec3(1.46)` shows on Donnie's outer right wrist (`x = 835..895`, `z > 0.04`, `y < 0.94`) and left hand (`x = 895..970`).
- **When player's 5-card fan IS up (`x ≈ 830..1075, y ≈ 420..560`)**:
  - **Clear left of the fan (`x < 830`, near felt `y < 0.94` — `11` actions; where `vec3(1.46)` can show on visible right hand)**:
    - `5` push actions (`push(v, ch.gesture)`): `ante` (also before fan is up), `push a bet`, `call`, `raise`, `match the keys` (outer fingers `x = 808..840` peek past the `7♥` at touch, and move further left during push toward pot).
    - `2` pot-pull actions (`R("line")` -> `R("money")`): `pull in the pot`, `take stacks back` (also normally after hand ends).
    - `1` discard action (`R("toss:discards")`): `fold`.
    - `3` pot-reach reactions (`R("pot")`): `take the keys`, `nudge`, `wave it back`.
  - **Clear above the fan (`y < 420` — `6` actions; right hand raised above `bsNearFelt` `y = 0.94`, so `vec3(1.46)` does NOT fire there; only the 3-line neck shows)**:
    - `fix his hair` (`R("hair")`), `play with his chain` (`R("chain")`), `eat a peanut` (`R("mouth")`), `sip` (`R("glass")` raised), `lean back` (`R("chest")`), `good night` (`R("chest")`).
  - **Occluded behind the fan (`x >= 830, y >= 420` — `13` actions while player's fan is up)**:
    - `idle`, `drum the rail`, `look at his cards`, `knock`, `ask for cards`, `show his cards`, `top up`, `laugh`, `lean in`, `nod`, `offer the keys hand`, `take the money`, plus `sip` at the table grab before lifting.

---

## Forecast Verdicts (`MEASURED`)
1. Vince & Sal 100% clear, scratch touches only Donnie: **STOOD** (`29/29` Vince, `40/40` Sal, `0` touched by scratch).
2. `10–18` actions per man: **FELL** (`46` total in `actions.ts`: `29` Vince, `40` Sal, `30` Donnie).
3. `4–8` Donnie clear actions while fan is up: **FELL** (`17` actions clear — `11` left of fan near felt + `6` above fan; `13` occluded while fan is up; `30/30` clear when player has no fan up).
