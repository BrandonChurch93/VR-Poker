# B16782 · Downstream speech timing

Base 5f5420cd2bde2373cac739e8b54aeb3c66157b86. The test reads the first three actual sequence entries, file lengths, gap settings and checked word marks. It supplies a changing live speaking slice to the real player with fake audio, buffers and a fetched first file whose decode lands late. This is a scheduling measurement, not native audio, intelligibility or full gameplay proof.

| Third turn | Due tick | Start before → after | First word minus preceding last word, ticks |
| --- | ---: | ---: | ---: |
| D1.44 normal and skipped draws | 211 | 211 → 221 | −9.76 → +0.24 |
| B12.06 | 438 | 438 → 462 | −23.80 → +0.20 |

D1.42 starts at 72; D1.43 starts at 188 instead of 146. The sparse case skips draws 205–210 so Sal's key has not been swept yet. B12.04 starts at 90; B12.05 keeps its original 45-tick same-key wait until 193. No file head or tail is removed in either chain. A pending voice must have begun before it can count as a predecessor. No new wait applies to an unrelated tail, a deliberate cut-in or a reply whose gap has already cleared.

## Chronology · Dec 21, 2026 MT

- Setup at 10:15, estimate/cutoff 60/120 s. Checked the pinned approved tree, 14 configured names and all 15 detached hashes. No prior test budget reopened.
- 10:16:03–08, estimate/cutoff 60/120 s. At fd2fc27680d53959069a35cfa844c2d0448f4acb, node_modules/.bin/vitest run tests/B16782/chain.test.ts returned 1: all three chain cases red; 15 controls passed.
- 10:16:33–49, estimate/cutoff 90/180 s. At 85413d4d3f786a5b81cd78a57a676bf9d44695dd, the same file with --reporter=verbose --no-color passed 18/18; node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit returned 0. No fourth start. More than 15 GiB free before each start, below 1 GiB projected growth each.

Raw stdout and stderr retained, including terminal controls and blank lines. SHA-256:

- red.log: 9be213abf08251bc504ad43b309542f8852bc803ed605d98b2a29333d3069163
- green.log: 479297db500618654862f9dde16432fa861c1ce1c0cb471ddd1b6d306a82c05f
