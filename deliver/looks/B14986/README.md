# B14986 — interrupted ten, December 20, 2026 MT

Branch agent/recover-b14986. Base 0c48dd2d1b2108a16fdbf05d1928b8ed52af5d5b plus test-only bf21945a2f4babbcd4166fcfc924be5326c5aaee. The interrupt test blob is unchanged (84358fe7c41955c53283d359f6c5b4e53fae5c43). Prior RED supplied by B14984, not rerun. No changed orders, money rules, card poses, clocks, test limits or inputs to existing tests.

## Product and evidence

- 6e1afb82b78aa58dbc1ac4cd6cd1ea365c41c7fd: an existing unheld board reservation tracks the live centre up to 12 mm from its initial anchor inside the strip. Wait for sleep; keep the original clock. nudge.log: sparse dependency missing, zero tests. nudge2.log: four of four nudges passed.
- 86c035d35c062d27fc4fd64129a89fd7233f7779: only a keep-five tap may coexist with an existing reservation. No right-hand prop, discard or other mandatory use is made eligible. Keep the ask, serialize its knock after release. ask.log: four forced orders passed the cash checks. The independent first witness d4af91d65c7b93bf516cd78e1c3472dd41bd8a5c was RED: zero held cards, not five (tap.log). type.log also RED: optional gesture boolean and missing sparse fixture. No card created or moved.
- 268993fa8813aa956f2e3ddb59c221520c54ffea: target the exposed end of the row when the cards are on the felt. kit/02-SUBJECT says knock, A5.11 keeps all five, puppet actions.ts specifies a tap on his cards. A forced order on You's turn is not a turn_started that raises Vince's row. The generic built ask clip is variant based, not a zero-count-specific contact proof. inventory.log is a separate unthrown seat check.
- 0f33583e003bf7a8c40a0ded057b2d68c016db0c, tree 38020584e689254f1129c4bed94cf9142d0d8810: diagnostic checks all five unchanged row boxes rather than nonexistent fan. type2.log passed; tap2.log 4/4; matrix.log 8/8. refs.log verifies the copied manifest and configured keys. Commands, start/end, bytes free and exit codes in logs. Node 20.20.2, TZ America/Boise, NO_COLOR=1, VRPOKER_REFERENCE_COPY under out/work/b86.

## Measurements and limits

MEASURED on rough and film: original exit 1971, first touch 2060, claim 2062 (late nudge 2068), air 2122, rest 2151. Zero missed holds of 60 (late 54). One claim, zero ledger, duplicate or placement failures. Right step at most 43.78 mm, left 57.83 mm, head mismatch under 18.46 mm. Ask applied 2044 or 2076 and played 96 ticks. First zero gap against card.42 at 2136 or 2155. Additional depth check of raw matrix: lowest distal vertex during knock at y 731.18/731.01 mm rough and 723.54/723.44 mm film vs felt 740 mm. B14986 alone therefore has a penetration defect despite passing contact; see B14989 separately.

MEASURED controls.log 44/45, RED. First withdrawal, regrips, occupied hand, near (2060/2062/2122/2151), deadlines, visible cash and lift checks passed. cash-takeback/withdrawal.test.ts:135 live second press air expected ranking_card and got house_card. No rerun or change to controls. This job started on 0f33583; its tail overlapped the isolated B14989 post-release skin edit. Not a clean all-suite proof.

UNKNOWN: cause of that card mismatch, human or headset experience, larger knocks, other competing actions, fan-in-hand pose outside this fixture, and general visual quality. The ask is an injected puppet inbox event, not an observed scheduled poker action. The diagnostic handR point and built wrist are different; contact here is measured from visible skinned distal vertices, not handR. No claim of a general scheduler fix.
