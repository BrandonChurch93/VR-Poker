# B15999 · L play package PASS / visit PARTIAL (exit 2)

The single visit ended during capture of the Credits dialog. This is an observer timeout, not evidence of a dialog fault. No retry, reload, resize, reset, hostcheck, deployment or product edit.

## Package

Clean detached [L](https://github.com/BrandonChurch93/VR-Poker/commit/523e2e362b92d322c562bceb0fb756d1af6750e0), lead/join-b15996, tree cb266575090286439eaa57deafca68a98a8518e5, public 9b3d275849ff1fefce3391349e7805eee86095b0. Separate l99 checkout and output; unchanged lock and package, local dependencies, external digest-verified reference copy only. Only changed sources versus [K](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539), checked against Git blobs:

```
7df6ad79dfe2128c0c70ba53cbf050297614e7e8 be79257e1dd403861cde612a61975411040c6f697838bdcaa9ca397e39f2909b  src/scenes/table/index.ts
1ca9c3c9d964351e8df0d0454a1c01d3d0a8efe2 27268861eb2f7e16bc1b7a9df307542e8ad2e2b62bad2dda2ff105ad1f9857a5  src/scenes/table/stack-lift.ts
62e3cef973d9d9d91554457af3e8a2dc17aaad67 fe5deb1da2f6b06388402dd57cdd54d6b838bc71a8390db727570b0998ad9c3f  src/scenes/table/things.ts
04c5dfc5481d2e0d52b3418f630c67506da2a915 a54a9ebf6df2336a57d5d0b4ab71a47560c9506c4da662219e16386a1f43593e  src/sound/index.ts
```

Dec 21 2026 MT. Individual group limits in seconds. Free space before each >5 GiB.

| Operation | Start | Estimate / stop | PGID | Free bytes | Wall seconds | Exit |
|---|---|---|---|---:|---:|---:|
| Checkout | 01:52:14.681 | 45 / 90 | 2507 | 10453782528 | 8.724 | 0 |
| npm run typecheck | 01:52:25.228 | 20 / 40 | 2743 | 9603031040 | 10.115 | 0 |
| npm run build:play | 01:52:37.446 | 40 / 80 | 2886 | 9603026944 | 22.954 | 0 |
| seal-L.cjs | 01:53:13.515 | 25 / 50 | 3453 | 9450774528 | 1.205 | 0 |
| Visit incl. pre/post seals | 01:53:52.570 | 180 / 360 | 3715 | 9450741760 | 209.820 | 2 |

Site fa107d78fcba6a15065927b652121e2605ac00f6d31d41263a52281f2bca4d02 before and after; [inventory](L.tsv) SHA-256 043c28b7fb2f721de86c6091fd843a177c53bf60a88a1067ae6f0c8e184c0ef7. 128 files, 143892692 bytes total, first code 7473329, largest 8276780. [Seal](seal.txt) and [checks](seal-L.cjs): 657 face records, 76 sidecars, six character GLBs, 3162 packed audio entries and five credits.

## One stepped visit

[Observer](visit.mjs), [raw wrapper output](visit.txt), [trace](observed/trace.jsonl). Fresh loopback desktop, seed 1987, stats enabled, trusted input, no autoplay. All four surviving originals are 1280 × 960 and match logged hashes. This tests state and native source lifecycle, not continuous playback timing, waveform, perceived sound or lip sync.

- [First seat](observed/first.png) tick 6 night 1. At You ante 3569 four existing native buffered loop nodes, zero ended, four running-context. Four bed play events. Trusted W, H, [help](observed/help.png), L; hold from 3761, press 3822. At 3867 [farewell](observed/farewell.png), left, still seated, E9.03 speaking. Line events E9.03/04/05 at 3866/4107/4389.
- [Return](observed/returned.png) tick 4469, over, unseated, focus Sit. All four tracked nodes had fired ended by the return probe; context still running. Passive listeners on existing objects only, no Web Audio overrides or node-to-clip attribution. See [player](https://github.com/BrandonChurch93/VR-Poker/blob/523e2e362b92d322c562bceb0fb756d1af6750e0/src/sound/player.ts#L1225-L1281).
- Trusted Credits open, five music paragraphs matched CREDITS.md in order; final paragraph bottom inside dialog bounds. At observer 179306 ms focus close, dialog open, still unseated at 4469 with 98 events unchanged. Geometry and text only, no footer image. See [page](https://github.com/BrandonChurch93/VR-Poker/blob/523e2e362b92d322c562bceb0fb756d1af6750e0/src/ui/page/page.ts#L130-L144).
- 194322 ms TimeoutError after the 15000 ms screenshot budget (preceding return capture took 14676 ms). No fallback PNG survived. Padding, outside click, focus restoration, no leak across dismissal, second seat and fresh loops **not tested**. No conclusion on those paths.
- 103 same-origin requests; zero external, data, failed, bad status, redirects, websockets, page errors or missing paths through close. No active visitor group or Chrome remaining at process check.
