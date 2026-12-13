# B7577 3: the change, the low and high, the forecast: BEFORE the start

Second builder of Donnie's head, 2:20 AM MT Dec 13. Pushed before the ONE
start. A reading, not a change. Nothing offered. No bar MET.

## Misses first

1. The reckoning's driver stopped on its first run (one line missing);
   it printed no reckoning then; mended at the next commit and run once.
2. Both of my reckoning rules UNDER-count (B7555's miss): at seat 1.0,
   where 466 px are clipped as drawn, the "green" rule gives 358.

## The change, by file and line

- NO file of any tree is changed, and config/look.json is not touched.
  The ruling allows the seat set in my working tree; my harness does
  less: it replaces ONE text of src/world/lights.ts line 1072 on its way
  to the browser, as in the 219 s start.
- Line 1072: `const seatScale = now.lamp * menCfg.seats[seat] *
  swingGain;` becomes `now.lamp * menCfg.seats[seat] * (seat ===
  "donnie" ? v : 1) * swingGain`, v = 0.4, 0.6, 0.8, 1.
- By file this is line 42's seats.donnie at v: 1072 is the ONLY line of
  src, config or tests that reads the men's seats (searched now on the
  join's tree). The text is found once in the source; whether once as
  served is known only at the start: if not, that run stops unspoilt and
  says so.
- My tool got one line (any run name with its own text); b7577_env.sh
  holds the four texts. Both at a66606833.
- Tree /tmp/w/j3 at 0743e0b4e (not the joined top 07307998c, which adds
  2 lines of src/main.ts). Film, 1920 by 1080, night.later, seed 3, tick
  190, the same seat's view; fill NOT moved; all else as shipped.
- Order: S04, S06, S08, S10 (seat 0.4 first; if the last is lost, still
  A stands for 1.0).

## Low and high

Low 430 s, high 470 s (my four-run start of B7355 took 445.7 s). Bound
25 percent over the high: 587 s (the tool's wall 575; timeout 587).
Memory's least: 2,100 to 2,450 MB; the tool stops under 1,600 MB.

## Forecast: cheek's clipped px of 1,527, by my gate (any channel >= 254)

Reckoned from kept stills A, T (top at 0), F (fill at 0), record
b7577_reckoning.reads.json: floor rule 466, 0, 0, 0; green rule 358,
160, 0, 0 (seat 1.0, 0.8, 0.6, 0.4); green at 0.7: 11.
- Seat 1.0: 466 exactly. FALLS on any other count. (Second rank: the
  still's hash equals A's 76ae4be2; said, not a fall of the count.)
- Seat 0.8: 150 to 300. FALLS under 150 or over 300.
- Seat 0.6: 0 to 40. FALLS over 40.
- Seat 0.4: 0. FALLS on any px clipped.

## Forecast: the patch against P3's (1.7922)

The seat does NOT reach the patch: 3.66 to 3.74 at every seat (2.04 to
2.09 times P3's), 0 px clipped. FALLS at any seat outside 3.66 to 3.74,
or on any patch px clipped.

## What the start cannot tell

Sal, Vince, the rest of Donnie, any other tick or view; the lamp's level
at tick 190; whether a seat under 1.0 is wanted.
