# B14895 · Two withdrawals from one paid bowl

Base adaafe086ec83c30106bc2bd70d88ce3fe885ba3. The fingers-only regression at 988f24de47ed437c091e66af9d596d558868afcd ran before the game change. Product 1676fc384ade4e6f9fa3422269a9c33085cd913e changes only src/shop/hears.ts. Candidate 9c011b8db060f7c3e72f1151c532ea9d6d5e97cc adds controlled reader checks. Its source is 9d290fa9e854eb3a18cc5471957339ca30339907.

## Physical observation

The simulated live night uses finger and wrist inputs, not a headset. No purchase, take, collision or answer was assigned. A $10 house-card purchase served bowl bought.1. The right hand gripped peanut.0 at 1241 (made 1240), threw at 1320, then gripped peanut.1 at 1335 and dropped it at 1347. Donnie was hit at 1348. The original single and overlapping throws have identical 29-sample flights through contact.

In red1.log the single got one response. The overlap had the impact sound but no shop event, temper, line or return. The miss passed. Result: 1 failed, 1 passed. In green.log the same unchanged live test passes both cases. Both hits give hands.peanut.donnie at 1348, C6.11 at 1348, game receipt at 1349 and temper 1. Donnie returns peanut.0 at 1421. It lands on felt at 1447. Comparing the JSON flight records across commits, the single and miss are unchanged in full; the overlap flight samples also match. A miss does not produce an answer.

## Bounds and checks

The unchanged room.shaders test passed both tiers in 362.39s. Rough compiled 142 shaders and linked 71 programs. Film compiled 216 and linked 108. Both reported zero shader, console shader and GL errors.

The physical paid bowl and peanuts sale must agree with the nut's source and time of withdrawal at grip. Its flight uses the existing per-hand, per-take moving release witness, consumed on first contact. No changes to physics, dialogue or clocks. The 17 reader tests use controlled observations and do not establish live play on their own.

Green: 19/19 including 2 live tests. Adjacent: 119/119 in 13 files, including paid-ready, prior paid flights, darts, other flights, shop, peanut inventory, mouse and sound. The deliberate failed decode in paid-ready is a passing negative control. Typecheck exited 0. Logs record clean commits, disk headroom, commands and caps. Only the external whole-directory copy of the references was verified and configured. No headset, full suite or deployed build was checked.
