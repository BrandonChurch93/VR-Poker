# B16995 — the observed inverse contact

Independent question after the rejected B16985 probe. Same branch and production
code as 6a1096d58dc2d6919235ed905652f27f28518278. No changes to the old hypothesis,
its result, the stock test or the game in this follow-up.

1. Setup: 120s estimate, 240s cap. Reused the verified sparse checkout.
2. Baseline: 45s estimate, 90s cap, 12.02s observed. `NO_COLOR=1 node_modules/.bin/vitest run --config tests/B16995/base.config.mjs`, 3/3. Explicit diagnostic config reads the original src/shop/hears.ts from fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3; no other production file changed. The original Git object is needed only to regenerate base.log.
3. Validation: 55s estimate, 110s cap, 14.10s observed. `NO_COLOR=1 node_modules/.bin/vitest run --no-file-parallelism tests/B16995/contact.test.ts tests/B16348/`, 23/23. Default config, no transforms or mocks. Keep base.log with contact.test.ts: it compares both complete coherent sample windows and event/sound sequences to the original.

All paths use normal night.later engine ticks, seed 1987, right scripted take,
lap switch at 1133, 30 ticks per place. No contact injection. Down and up
rebuild the joints at every moved wrist. Wrist-only up reproduces the existing
fixture. Rows inspect the raw hair bitmap, unexpanded head and 39 points on
the table tool's final metal face. The held centre and table pose are distinct.
The independent dimensions correspond to the B16348 mesh controls. A grey
metal sample alone does not waive the centre acquisition or table gates.

- Down, attached: 1355 six bare points, zero grey, no patch or loop. At
  1367 the centre is bare (9:20); two points on 9:18 and 15 bare produce
  a sides cut, mask 4 and loop. Gate exit 1414 ends it despite three grey
  points. The 62 logged frames match baseline exactly.
- Up, attached: 1248 outside, 1249 cut. Eleven points still on grey at
  1271 despite the bare centre. Two at 1283; zero and 11 bare at 1284,
  when skin is heard and the loop ends. All 69 logged frames match baseline.
- Up, wrist only: the original false skin and temper at 1263 change head
  position and rotation from 1267, grip from 1268, cell from 1269. Identical
  input wrists throughout the window. Reprojecting the same new grip at
  1269 and 1270 against the old head gives bare 9:20, against the actual
  new head grey 9:19. First bare 9:20 on the corrected path is 1271;
  only then skin, temper and stop. This is not the attached metal rule.

Only simulated gameplay currency. No renders, third-party calls for assets,
or paid jobs. Git delivery scoped to agent/clip-border-b16985.
