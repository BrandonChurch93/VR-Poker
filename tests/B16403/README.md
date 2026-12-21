# B16403 — paired payout candidate, blocked before verification

Do not treat this branch as a pass or a shipped fix. Neither Vitest nor tsc started. No evidence of live or offline performance, overhead, first-payout behavior, calibrated audio, heard output or a joined game is claimed.

Base: 06cfc2956d481a5dd1168043a64a43fea886b69c, tree 8a85e658aa074ba5db9fd7c4f18482d4bb5275d7. Source-only candidate plus setup evidence: b6395d4806bfbbbddf7ace32a843a3d050f195b3. Verification pin: c803f8a3915dfc0716cc9d72494ab02663cc034f, tree 9dd2fcc4fdbba84ed0595c5e6eb33d3668dc403f. The original test was moved outside discovery after closure. Its original path, compiler input and shell invocation are preserved at the verification pin. No standalone retry.

## What stopped

- Start 1 (300/600 s): 2.308 s exit 0. Exact sparse base, 15/15 detached file checks, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. See setup.log. No new install.
- Strike 2: the sparse tree did not have a tests parent directory when preparing the evidence folder. A plain mkdir of tests/B16403 and the subsequent log copy failed. The folder was created with parents and the log copied. This was counted conservatively. No engine launched; no separate raw transcript was saved for the mkdir error.
- Start 3 (840/1680 s): combined.log, 0.504 s exit 1. Free space 5,384,298,496 bytes at the shell guard. During export of just two stock sources, Git archive attempted a missing unrelated draft object 9cfcaeee30d90aa1d94f85f4b4e728793988ca25 in the partial clone. The local-only guard blocked that fetch. No baseline or candidate was loaded. The two original source blobs are 81958e7da067b3eea4b42286fb3b1229c9a260ff (core/systems.ts) and f61373f2116ef48e135191ca00a7b213f2fca53e (sound/player.ts).

## Static scope, not measured behavior

Both paths call payoutStep in src/sound/rake-follow.ts:16. The wrap in src/core/systems.ts:118 is live only. The candidate samples the declared payout and stamped cohort at completed steps, not the nearest stack, with a last-known position per log until expiry. Player hooks at src/sound/player.ts:28,904,1517–19 consult it at creation and on sync. No new sound event or scheduling operation. No stock tool, game rule, Sal, clock, take format or RNG edits.

The **standard capture and mix path never invokes the detached adapter**. An explicit producer would need to call captureWithRakes around makeWorldTake while its scene giver is present, retain the returned companion separately and provide it to rakeTracksFor with the same asset/configuration digest at playback. The digest is supplied by a trusted caller: hasGiver verifies presence, not the true identity of the registered function. A different digest, different take bytes, changed clock or missing companion is intended to fall back to ordinary placement. Companion data is not an authenticated transport. No claim that alternate registrations sharing the same supplied tag are detectable.

The supported extension is renderMix({trackOf}) at tools/lib/mixer.mjs:576,718–43, not a CLI plug-in. tests/B16403/paired.test.ts.txt composes the adapter with sourceTrackOf for a filtered money.rake row. tools/mix.mjs:599–633,714–17,903 still provides only its stock tracks to the normal command. The proposed test is a dry impulse measurement, not the shipped PCM or a full mix. It includes controlled push/pull/split/one-step identity losses, plus hand.pot seed 16403 with a registered rough giver. No case ran.

Camera captures not opted in allocate no companion. Opt-in cost would include reading state slices for payout windows and full take text serialization and hashing at production and validation. Stored positions grow with changed samples and identities. Timing, memory use, sidecar byte count and parity are unmeasured.

## SHA-256

    ecb18a0d0f141a8fcf14287f09e64af7a66f5710f4a4c6ee158f44b39fc70b48  setup.log
    0ce39d2b5933d0b62d855f4445e9cf1b2f4eca02b76bde79336b75e42f7979fe  combined.log
    99f235e0b50972e3fbabd1e211ce4c2937a6d234ee3f01dc881a76eee58450e0  paired.test.ts.txt
    515b09a9a7987f43ba765e3643ed2f9754a976aedae8fcac109098e8a6e0f3d6  verify.sh
    9b9a60b11897ae01026533b18f7901d521a967a489111ad4f5f3e72fc0a39164  tsconfig.json
    aa575b1dfc62135b69bee8dec7bcad7396eb98a6433a5b573f6b450bdcf111d2  src/core/systems.ts
    3f6288cb0c410bc444ad8be2125dca03efc25e2a18e724e7e499b5a1c63bb260  src/scenes/table/rake-poses.ts
    af00af619ce4e9aa89525d3c7d241b685b03505ef9b502a0f2ad2f36bbe136a6  src/sound/player.ts
    5e54536a96149e8dbec79a34c374c55fd2c5a402d3e52888342ea2924f71c660  src/sound/rake-place.ts
    7dffd0a4c4f1e8bd00cb7431929b6aff4e005ac80aa492215a163fb1d24ac67b  src/sound/rake-follow.ts
    5b759172faddaece18af02026bf793aa0cd04fd7f573deda5df6933ee2d52f99  src/capture/rake-track.ts
