# B15579 · VR Poker AO · One in-place update

20 December 2026, Mountain Standard Time. The upload returned `uploaded` for [VR Poker](https://www.perplexity.ai/computer/a/vr-poker-EgE6xjsnSy.4aYr7ZJo5vg) at 22:01:58. The existing address and asset UUID `12013ac6-3b27-4b2f-b869-8afb649a39be` matched exactly. All 128 returned paths matched the [AO sorted inventory](https://github.com/BrandonChurch93/VR-Poker/blob/c000f8750ecf86aac69f8e0db38dd7594ed898c9/deliver/looks/B15567/site.tsv). No validation issues or error were returned. Publication metadata was `unpublished`, as in the [AD upload](https://github.com/BrandonChurch93/VR-Poker/blob/f9182fba8b3ff9a781d6cc9c0fa68be3fa554f8b/deliver/looks/B15457/receipt.md). No visibility change, separate publication, new app, rollback or second submission.

## Local checks

[Sealed player](https://github.com/BrandonChurch93/VR-Poker/blob/c000f8750ecf86aac69f8e0db38dd7594ed898c9/deliver/looks/B15567/README.md) from bf79570a144b75794b56ea67696b80897fc82e8c. The preflight catalog showed one version, timestamp 1797826042, five seconds later than the prior receipt's catalog observation. This does not identify the hosted bytes.

At 22:00:51 an overstrict local precheck stopped before submission because the build retained six empty directories for music, voice and effects under both audio formats. The prior AN build had the same empty directories. Nothing was changed. At 22:01:01–02 the complete check allowed only those empty directories and passed: clean checkout, over 5 GiB free, no symlinks, nonregular files, extra files or flagged private patterns. All 128 paths, lengths and file hashes matched the sealed TSV, 143,861,159 bytes. The owned APP with index.html and no open external edit was reselected immediately before the one call, using the existing asset UUID, sealed player folder and default validation.

- siteHash: eaa1fc88febc9904b1e220b52f4fff43286747ac28d868a5b250ea1a4a2a9590
- site.tsv SHA-256: f3799543e9e7ed756aac520904182b000f3de7b23bcc61d66cae227138b840a1
- index.html SHA-256: b30e90630a1049047f2f4d01fbe5d152cd178727578c8b382c01f73410886c6d
- assets/index-DMeNPjNo.js: 1,014,645 bytes, SHA-256 3813f68b25f1c84086c2f34c6aade5f3bdc5fc5510a119efb402a3ea3afe1821
- packs/manifest.json: 2,035 bytes, SHA-256 a533c9b3accb5c21c12c00de91ab8281ccb4373e30be14177ee8c95bae491fcf

Local siteHash and index digest were unchanged at 22:02:29. The upload receipt confirms paths, not remote byte identity, guest availability, gameplay or headset support. No guest navigation was used to generate this receipt.
