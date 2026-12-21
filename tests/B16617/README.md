# Re-scooped handful: baseline and pending checks

Base 64bcf7c103cbdcbdee651bc2f995cb88c736fc29, tree 55e25e96d5bc76cbc19c1e26f371f73f78238614. Baseline 2315a92336cc893a65a001c2f7d2b3c2c18038fe. The stock sources, tests and existing evidence outside src/sound/quarter.ts and tests/B16617 are unchanged.

| Attempt | Estimate / hard cap | Growth allowance | Result |
| --- | --- | --- | --- |
| 1 depth-one filtered fetch, switch, confirm tree and detached reference checks | 60 / 120 s | 500 MiB | 17,967,824,896 bytes free before; 1.605 s, exit 0 |
| 2 baseline | 60 / 120 s | 150 MiB | 17,967,685,632 bytes free before; 16.932 s, exit 1 |
| 3 patched check | 120 / 240 s | 500 MiB | exit 2 before the runner started; no verification result |

The manifest blob matched 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Detached copy: all 15 checks passed including 14 approved pictures. The baseline log shows six quarters released at 1736 and four felt landing rows at 1739, but only the initial scatter at 1290. The physical miss and simultaneous groups failed. Nine controls passed.

The last launch had a quoting error in a nested shell command. It included a free-space guard but did not capture its result; the next disk reading was 17,967,575,040 bytes free. No test or typecheck result exists for the patch here. The shell diagnostic was returned before log creation and is transcribed below. No further launch.

Pending on the integration host: tests/B16617/handful.test.ts including added scripted, changed-stamp and single-glass cases, prior B16606 and unchanged table.quarter-flight, hands.mouse-drop, shop.made and sound.things tests; TypeScript check.

```text
/bin/bash: eval: line 3: syntax error near unexpected token `('
/bin/bash: eval: line 3: `NO_COLOR=1 node --input-type=module -e '''import {startVitest} from "vitest/node"; const v=await startVitest("test",["tests/B16617/handful.test.ts","tests/hands.mouse-drop.test.ts","tests/table.quarter-flight.test.ts","tests/shop.made.test.ts","tests/sound.things.test.ts"],{config:false,watch:false,run:true,maxWorkers:2,silent:false,reporters:["verbose"],testTimeout:120000}); await v.close()''''
```
