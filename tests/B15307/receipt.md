# B15307 — head movement is not another physical tap

Base c57b06a0d90bf624d414ab95cf8ed142e4fae9f1. One CPU live-mode synthetic controller visit per case, with the sound list read, no issued commands, game-state writes, loss or renderer. This is not device evidence. Both starts used fixture blob 260f5c8b8239233a29a72cedadb050f3ea8bed1e and the verified whole copy out/work/b15278. More than 12 GiB available at all starts.

- RED e9d8c891a4b2fe0ad3eb0968fea70a36ce30c52a: one failed, withdrawal control passed. The deliberate tap opened Help at 506. Head-only movement lowered the watch at 562 and raised it at 583, closing Help without a new tap.
- GREEN 55bbf1c49e44caf1d37dfffb2d3e1e2c5879630f, tree 6ed59e9271387589605c9aa28f24fd9cac875a13: both passed. Only the deliberate tap at 506 until a physical withdrawal and fresh tap closed Help. Narrow TypeScript 7.0.2 check exit 0, no diagnostics.

The presented index stayed 13.908–15.00003 mm from the presented button through all 90 samples in the continuous case (radius 22 mm). Minimum measured hand/head clearance was +4.9784 mm. The withdrawal control cleared while down and returned at 80.720 mm. Both cases required the later fresh tap to close Help.

Source check: only prior dial contact in the XR body path starts this latch on lowering. Sampling stays active through waitForClear; a clear sample deletes it even while down. Neither Seat nor Leave can trigger the new guard. Folded/animating pad suppression, hold timers and return checks are unchanged. No prior suite was started.

Historical commands:

~~~sh
timeout 120s node_modules/.bin/vitest run --project unit tests/B15307/head-only.test.ts --no-cache --reporter=verbose
timeout 120s node_modules/.bin/tsc --ignoreConfig --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --noEmit --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/core/facts.d.ts src/hands/system.ts tests/B15307/head-only.test.ts
~~~

Recorded crossings and samples, six RED then six GREEN. Distances min/max/gap in metres:

~~~text
{"tick":562,"facing":0.8499768540574495,"angleDeg":31.790848007704337,"mm":13.925680134368589,"up":false,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"tick":583,"facing":0.860096131906637,"angleDeg":30.67262171096617,"mm":13.94815796772183,"up":true,"touching":"watch","helpOpen":false,"presses":[[506,"watch.help"],[583,"watch.help"]]}
{"withdraw":false,"samples":90,"min":0.013907997886935662,"max":0.015000030380216153,"gap":0.00497842406748549,"presses":[[506,"watch.help"],[583,"watch.help"]],"open":false}
{"tick":562,"facing":0.8499768540574495,"angleDeg":31.790848007704337,"mm":13.925680134368589,"up":false,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"tick":595,"facing":0.860096131906637,"angleDeg":30.67262171096617,"mm":80.71966727852043,"up":true,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"withdraw":true,"samples":90,"min":0.013907997886935662,"max":0.0827984191777735,"gap":0.00497842406748549,"presses":[[506,"watch.help"]],"open":true}
{"tick":562,"facing":0.8499768540574495,"angleDeg":31.790848007704337,"mm":13.925680134368589,"up":false,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"tick":583,"facing":0.860096131906637,"angleDeg":30.67262171096617,"mm":13.94815796772183,"up":true,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"withdraw":false,"samples":90,"min":0.013907997886935662,"max":0.015000030380216153,"gap":0.00497842406748549,"presses":[[506,"watch.help"]],"open":true}
{"tick":562,"facing":0.8499768540574495,"angleDeg":31.790848007704337,"mm":13.925680134368589,"up":false,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"tick":595,"facing":0.860096131906637,"angleDeg":30.67262171096617,"mm":80.71966727852043,"up":true,"touching":null,"helpOpen":true,"presses":[[506,"watch.help"]]}
{"withdraw":true,"samples":90,"min":0.013907997886935662,"max":0.0827984191777735,"gap":0.00497842406748549,"presses":[[506,"watch.help"]],"open":true}
~~~
