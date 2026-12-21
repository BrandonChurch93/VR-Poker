# B15347 — filling a raised glass isn't a splash

Base X 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb. Frozen native test 506c641b26b0faa5bee9775fed61b55d6d615e46; product only e0e7d5da4f22c4bda1c4a80b832f81c1163c7db3. Same test SHA256 f7d5459007733d7c395e03f8a55077b8c60106326acfc381d4ed09e0e2cec1f4 both starts.

Kit 13 §6; script/shop_events.json:615 (hands.drink.donnie, H1.m12, lands in face) vs script/lines.json:5577 (C2.01, pour your own). Table glass.ts reports spill on tilt, not the recipient. In pour.ts a non-overflow intake has pourTick and pourInTick current and wetTick not current. Ignore that row before consuming a shop hold. No edits to physics or dialogue.

Controller-only native stock, no purchase claimed. X wrongly spent the Donnie response on tick 694, despite 55.3914 mL entirely into glass.You across 59 ticks (pour.own); directed tilt 899 then silent. Fixed: no early event, temper 0 instead of 1 after fill, only event 899 despite old glass.You destination from 752. Same two grips, ante, pot 30, player 200. Second tilt toward drawn head is the existing near-head answer control, not evidence of simulated liquid-head collision. No ruling on ordinary rail misses or overflows; no reruns or adoption of disputed B14900/14914 controls. No prior matching two-hand raised-glass transfer found.

Two starts only: single-worker Vitest tests/B15347/transfer.test.ts, 35 s estimate / 70 cap each: red 7.522 s (expected failure), green 7.519 s. Scoped strict TS including src/core/facts.d.ts 25/50 each: 2.206 and 2.105 s green. Minimum available before these checks 16633076 KiB. No renderer. External complete reference copy passed 15 manifest entries, 14 configured keys.
