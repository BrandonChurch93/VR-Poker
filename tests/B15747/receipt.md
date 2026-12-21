# B15747 · BD stock room shader check

On verified detached `lead/join-b15739` commit `c31d7f700b3cbfa4b333f2b67dd00f4744f7fcb5`, tree `b3aefeb287f0893810ae66bdec5430b1719d3050`, both cases passed on the sole invocation, [exit 0](stock.rc). The run lasted 216.837194839 seconds from 23:19:35.344446996 to 23:23:12.181641835 MT, December 20, 2026. Vitest reported 214.30 seconds.

| Tier | Seconds | Compiled / linked | Shader / console shader / GL errors | Wall RGB | Slots | Developed print drawn |
|---|---:|---|---|---|---:|---|
| Rough | 30.092 | 142 / 71 | 0 / 0 / 0 | 117, 84, 60 | 6 | Yes |
| Film | 177.622 | 216 / 108 | 0 / 0 / 0 | 116, 83, 59 | 6 | Yes |

The [gate](stock.gate) records the command, hashes, 240/480 s estimate and cap, and unchanged 180/360 s test limits. An earlier dependency comparison found a different Vitest results cache before any launch. The actual run used a separate clean checkout with matching dependencies, verified external reference copy and more than 5 GiB free. The checkout stayed clean. No other commands ran as checks.

The [native log](stock.log) retains terminal formatting. Only the checkout path was replaced, verified by reversing that substitution and comparing bytes. Original SHA-256: `8f8ae90913f8afe79747fd584a36c154718cde4e5dc543f5998abf74ece46f6c`. The deprecation warning was not a shader error. The result covers only programs exercised by the stock room cases on BD, not a separate film still, a later join, a build, or release approval.
