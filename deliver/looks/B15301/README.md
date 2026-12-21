# U · Clean package inspection

MEASURED December 20, 2026, Mountain Time. Fresh sparse checkout of lead/join-b15296 at e6b26b725ec65f1f303e1af50750f91687817a7a, tree 7c588a96d102e66feeffc865402de0ae9dc01804. The approved Git tree was 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 before the whole-directory cp -a into out/work/B15301/approved. All 15 checks passed there with sha256sum -c MANIFEST.sha256. The stock verifier accepted VRPOKER_REFERENCE_COPY pointing at that external copy.

## Build and verification

Job 67755 from 8:01:50 PM to 8:03:56 PM, exit 0. More than 5 GiB free before each job. Clean source and no prior out/work/play at the start of the only player build. No changes to game code, tests or pins.

1. `timeout 90 npm ci`: 123 packages installed. Node 20.20.2, npm 10.8.2.
2. `timeout 120 npm run build:play`: [clean stamp](dist.stamp.json), [build report](build.json) and [log](build.log). Took 43.9 seconds.
3. `timeout 120 npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15301/hostcheck.json`: [14/14 passed](hostcheck.json). cleanBuild false because hostcheck checked the already-built folder rather than rebuilding it. First view 29 files, 7.43 MB. Ready 100 files, 70,497,440 bytes, 14.6 seconds in software. No live address or physical headset check.

Job 17250, 8:02:56 PM to 8:03:14 PM: `timeout 120 npm run typecheck` exited 0, [no diagnostics](typecheck.log). The sparse checkout included the pinned face, hand and room source inputs needed by the tests.

Job 94446, 8:03:59 PM to 8:09:43 PM: `timeout 560 npm test -- --project browser tests/room.shaders.test.ts` exited 0. [Both tests passed](shaders.log) in a 340.15-second run. Rough compiled 142 and linked 71; film compiled 216 and linked 108. Both drew a developed print and returned non-black wall pixels with zero shader, console shader and GL errors. The staged site hash was checked again afterward and matched.

## Static folder

Only out/work/play/site. 127 regular files with no symlinks, 143,847,279 bytes. [siteHash](siteHash.json) bc579257f2c3f8049f0764dbc8810e1cf316fe4623f5be956f16abc86d10cc81. [Sorted manifest](site.tsv) SHA-256 2c5056631965c76a572beb1ad33ce9dd388775b679af65996c7cf97e58902f5e.

The single site was packed with `tar -cf U.tar -C ../play/site .` and `split -b 20M -d U.tar U.part` under out/work/B15301. U.tar 143,964,160 bytes, SHA-256 f7d49e6a53c8a8e3e10ed2cc5fb0acc29d9811d16307fcab21c557f593f9f1c4. [Transfer digests](transfer.sha256) identify the seven privately handed-off chunks and metadata. These are local test inputs only, not a deployment.
