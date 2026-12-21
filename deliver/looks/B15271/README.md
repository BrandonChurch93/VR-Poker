# T · Clean package inspection

MEASURED on December 20, 2026, Mountain Time. Job 29984 began at 7:50:56 PM, ended at 7:52:21 PM and exited 0. One fresh sparse checkout of lead/join-b15268, commit 8d86c9561fb9e45b6ba467c42ff5eeff66eced9d and tree d4d7937b9fb736a6b71bd481276985a673ba92fc. Approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 checked before cp -a of the entire directory to out/work/B15271/approved. All 15 checks passed there with sha256sum -c MANIFEST.sha256, and the stock verifier accepted VRPOKER_REFERENCE_COPY pointing there.

An empty out/work/play destination was required. The checkout was clean and more than 5 GiB was free before every job. Node 20.20.2, npm 10.8.2. Process limits: 180 seconds for checkout population, 120 seconds each for install, build and hostcheck.

1. `npm ci` installed 123 packages.
2. `npm run build:play` built [the clean T commit](dist.stamp.json) in 22.1 seconds. The [report](build.json) and [log](build.log) are outside the site.
3. `npm run hostcheck -- --strict --skip-build --dist out/work/play/site --record out/work/B15271/hostcheck.json` [passed 14/14](hostcheck.json). cleanBuild false in this separate check means the folder was not rebuilt. First load 29 files, 7.43 MB; ready 100 files, 70,495,304 bytes. No public address or physical headset was tested.

Only out/work/play/site: 127 regular files, no symlinks, 143,845,143 bytes. [Repository siteHash](siteHash.json) 151fdf54952f3d916ceb7f96369101d5de79f731a916f477c9d4c153babc67e8. The [inventory](site.tsv) lists sorted relative path, length and SHA-256; its digest is 030664059b44f73924f8e2372930e9c427f64533344d381c9d410aa9cea23f66.

The same folder was archived locally with `tar -cf T.tar -C ../play/site .` and `split -b 20M -d T.tar T.part` from out/work/B15271. Archive SHA-256 6913a0aa4a4c4f5209da6b0656d1397a7082e5c01f09618024189d0b08ea4eb5. [Transfer checksums](transfer.sha256) describe the seven private parts and manifests. The receiving operator confirmed a matching inventory. No deployment.
