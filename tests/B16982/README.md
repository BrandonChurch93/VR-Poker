# B16982 — compact asset installation and rollback

Offline fixture only. The pinned source tree is 05ba42853ee9b096236071fa2959520b8299b319, with the test files here added. No asset payload in this change. No activation, new approval, web build, playback, recoding, hearing or release. ElevenLabs 0/0 credits.

## Reproduce

Use a fresh isolated checkout, the matching repository dependencies (observed Node 20.20.2, tsx 4.23.15), GNU tar, and a previously verified reference copy under out/ via VRPOKER_REFERENCE_COPY. B16980_ARCHIVE is the private B16980-pack.tar.gz whose digest is pinned in build.mjs. Keep the checkout and generated files private. Never point at a site or deployment. Only the ignored out/work/B16982 root is created; an existing root is refused.

~~~sh
node tests/B16982/build.mjs "$B16980_ARCHIVE"
node --import tsx tests/B16982/install.mjs
~~~

The measured run imported the pinned tsx loader directly from an existing matching installation. Setup, build and installation respectively took about 3, 9 and 5 seconds on this machine, against 360, 600 and 360 second stops. Free-space checks before each start require 5 GiB plus 160, 820 and 240 MiB respectively. No more starts were used.

## MEASURED

The setup verified 15 reference hashes and 14 keys. The build bound the stock audio/face Git tree inventory and each of its 3,821 blobs, the empty registry, the five B16967 take WAVs, cut pairs, delta and 30 private payload files. Stock and two fresh independent archive extractions went through tools/pack-assets.mjs (compact) and tools/lib/embedded-packs.mjs (compare originals). These are asset builds, not full game builds. The packer's automatic sw.js and loose build inputs remain in isolated scratch; they are never installed or executed.

Each candidate had 3,845 verified members, 25 more than stock. The install image is the two discovery JSON files, two decoder probes, pack manifest, two face packs, audio index and 21 binary packs. Both independent images and the installed candidate had the same SHA-256 of the sorted path-to-SHA-256 object encoded as compact JSON plus LF. All 29 installed files (100,892,029 bytes) matched, with no loose voices, raw takes, review files, worker, HTML or other files. Both manifests were compared after removing just the five additions. All 3,819 pre-existing non-index members and 76 derived sidecar views matched by name and content, independent of binary offset.

Installation used distinct copies, not hard links. Within a fresh offline slot the stock directory was moved aside and the validated candidate moved into place. The production src/core/packs.ts reader used a Node Response adapter restricted to installed packs with a simulated pack-presence marker and embedded flag. Six file requests, no loose requests. The production manifest and performance readers joined each named cut to its two codec slices, two timing slices, active jaw curve and marks. Across the five: 293 frames, 71 with nonzero jaw values, eight marks. Both timing files and both audio files per ID matched the original private bytes, not just a truncated hash.

The 23 negative controls changed inputs in memory: source, cut, metadata, two stock files, five delta variants, seven image-inventory variants and six joined-record variants. These test this validator's refusal, not the game's approval gate. Finally the fixture moved the candidate aside, restored stock, verified every file digest and checked the original tree again. The two renames are not a crash-safe production installer.

The machine receipt is receipt.json, SHA-256 fde807dc4984d1444d243fa10e7c04a4e5e048917be2e78b183ee4117b0db2f3. Human identity and quality, live scheduling, timing in an actual event, and browser behaviour remain UNKNOWN. F1.12 remains breath-only; all five remain unapproved.
