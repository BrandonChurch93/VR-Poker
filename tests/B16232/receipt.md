# B16232 — thrown money at the table's hold point

Base 28c8f077106f8551c58dfe5393d882bbdcfe0182. Test 6354ac138f25356f45bcc74f42d3ffa4028bd846. Shop 4ebedb02d65bfd0834d57cccb9c1c0ee0ca28d04.

The kit's gift rule (13-SHOP, section 6) and the existing catch.palm description cover this catch. No contrary rule or exhausted test of this specific omission found in local review. The cash route lacked this hook. The sound is at the physical money's current held position on the table's receipt tick, not on the hit or debit. It is still on the known nine-step arm approach (cashplay.ts); this does not establish visible palm contact, audible quality or device timing.

Three bounded starts only. Each used an external archived copy of the pinned references, 15/15 verified, and a fresh 5 GiB disk floor. No render. Setup transcript below; red.log and green.log retain the two batch outputs with the local repo path replaced.

1. Setup 60/120 s, exit 0. npm ci --ignore-scripts --no-audit --no-fund.
2. Red 90/180 s, exit 1. Vitest serial verbose tests/B16232, four missing cues only, miss silent.
3. Candidate 150/300 s, exit 1. Same plus men.storycash, men.storyroll and livesound.played. All five added cases and both stock cash files passed. Through tick 529 the only catch per throw was at 142 (Vince, stack and roll separately), 182 (Sal roll), 176 (Donnie roll). A roll thrown between men returned without a hit, debit or cue. No extra sound at hit, debit, on subsequent held ticks or at landing. This measures the sound event log, not speaker output.

45/46 passed. The stock generated text comparison failed. Both played.mjs --check and played.mjs --shop-music --check reported stale inventories. Neither file regenerated. No independent typecheck, no rerun.

## Setup output

~~~
28c8f077106f8551c58dfe5393d882bbdcfe0182 3b4204d70774acb1c5a1bcf2af34c9b6a6d6fb20 e2d883495c900965f25faa0f6b50a43aad9b485e
free=10865827840
15
free=10375471104

added 123 packages in 5s
?? out/pins/

real    0m10.039s
user    0m7.148s
sys     0m4.032s
~~~
