# Private AA play package — local host 14/14

The private play build and strict local host check passed on [AA](https://github.com/BrandonChurch93/VR-Poker/commit/38b065a970f7f1f2a908da40ab3e6cd4b804015d), tree `36da0f28c816cb65581df3c699bbafd348f63392`, sole parent `39684bab3ef9e4507860bd92180105c96fece8f8`. This was not a publish, customer build or live-address check. The earlier [selected shop run](../B16129/README.md) and [shader tiers](../B16143/README.md) were separate efforts.

Fresh local path: `out/work/play/site`. [Package seal](AA-seal.log) **9d6d9087ca050539328394b5a8d6e6d64187eeb3c01df38a2a6456f40d5192bf**, 128 files. The stock [siteHash](https://github.com/BrandonChurch93/VR-Poker/blob/38b065a970f7f1f2a908da40ab3e6cd4b804015d/tools/lib/frozen.mjs#L25-L36) hashes each sorted relative path, LF, then file bytes. The [inventory](AA.tsv) lists path, byte count, file SHA-256; its own SHA-256 is `005849d2d81b4eee35b257321282e4d59c646804647c95723547927ab11d2d2b`. [Build stamp](dist.stamp.json) records the clean source, embedded mode and lobby still.

## Measured limits

| Measure | Bytes | Limit (bytes) | Remaining (bytes) |
| --- | ---: | ---: | ---: |
| Site | 143,901,330 | 400,000,000 | 256,098,670 |
| Largest: packs/audio-12.bb8873c3.bin | 8,276,780 | 10,000,000 | 1,723,220 |
| First load through Sit down | 7,481,957 | 25,000,000 | 17,518,043 |

The [build report](build.json) covers the play package only. It retained the live tier, both decoder probes and both sound sets, omitted 35 recording-only files, and packed 946 Opus, 946 MP3 and 1,270 timing files into 21 packs. No full comparison build ran, so the remaining budget is not an estimate of compression savings. Compared with [W](https://github.com/BrandonChurch93/VR-Poker/blob/8ad9883c01d6a5d1a40013c0820e9f9139b3b0fd/tests/B16090/README.md), AA has 4,628 more bytes overall and 4,609 more at first load.

Google Chrome for Testing 159.0.8154.6 requested 29 files through Sit down (0.59 s), then 101 files cumulatively through ready (70,551,491 bytes, 9.2 s; no kit limit for ready). No missing or outside calls. [Host record](hostcheck.other.json) includes the relative-path, pack, sound, music credit, text and deployment-settings checks. Local top-level xr-spatial-tracking was allowed; tracked vercel.json sets no Permissions-Policy. No --live check, actual headset, third-party embedding or remote permission claim. Browser ran; only the host command's internal rebuild was skipped, hence cleanBuild false in that report.

## Execution

One start per row, 21 Dec 2026 UTC. Before build, all 8,690 tracked sparse inputs matched AA. Before each stage the checkout was clean, the external copy verified 15/15 and the free-space floor was 5 GiB. Separate process-group SIGKILL deadlines, no retry, all exits 0 and working tree clean afterward.

| Step | Start UTC | Free bytes | Estimate / cap (s) | Wall (s) |
| --- | --- | ---: | ---: | ---: |
| [npm run build:play](AA-build.log) | 10:07:58.022 | 10,505,510,912 | 60 / 120 | 23.299 |
| [node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site](AA-host.log) | 10:08:22.025 | 10,353,250,304 | 60 / 120 | 17.271 |
| [Node siteHash and file inventory, inline command](AA-seal.log) | 10:08:40.042 | 10,353,225,728 | 10 / 20 | 0.551 |

The seal log omits one trailing space on the printed node command header. No game files, assembled package, or code edits are included in this receipt.
