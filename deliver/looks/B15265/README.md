# F · Exact rollback reproduction

MEASURED: the third F play build reproduced the original 124 regular files, 143,821,130 bytes, with no symlinks. [site.tsv](site.tsv) is byte-identical by cmp to 3ba0083e432fbe2545d37aa8c94b37d8df8d1207:deliver/looks/B15056/site.tsv. SHA-256 fe69e27e9b53add453dd8a043378c5fce922000ab7e74d04c192888141ee7c23. [siteHash](siteHash.json) 17b0d8177af724c901f424be0108ca04bf9b91e348788b55a2d3664695860a46 matches the original upload input. This is a local reproduction, not a download from the public app. No deployment or host test was run for F here.

## Procedure

Job 37190, Dec 20 2026, 7:53:29 to 7:54:56 PM MT, estimate five minutes and cap ten. Separate, absent sibling directory, detached clean F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. Sparse checkout included audio, config, kit, parts, public, references/approved, script, scripts, sound, src, tests, tools, pipeline/blender/{sal,vince,donnie} and pipeline/heads/vince. Approved Git tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 checked first, then whole-directory cp -a to out/work/B15265/approved. All 15 checks passed in that external copy only. VRPOKER_REFERENCE_COPY pointed there and the stock verifier accepted it.

The two previous stock starts were recorded at 6b6193c6ca82a563c1cd1e1fd1c3ce0a91bd1cfd (B15056, nine characters) and 8ed8c86234e42bbcb18e4126402071f7a25697fa (B15057, seven). The source revision was identical; the abbreviated commit was part of the shipped bytes. No code, labels in files or dependencies were patched.

1. Fresh `timeout 120 npm ci` with package-lock.json Git blob 311fe9aedbe1735f976057892739a223459a5644. 10,914,516 KiB free. Node 20.20.2, npm 10.8.2.
2. Inside the build subprocess only: `export GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.abbrev GIT_CONFIG_VALUE_0=9`. Required clean Git status, no prior out/work/play and `git rev-parse --short HEAD` equal to 47fb7b45d before proceeding.
3. `timeout 120 npm run build:play` at 7:54:19 PM MT, 10,556,648 KiB free. [Build log](build.log) reports 35.0 seconds. [Stamp](dist.stamp.json) has no uncommitted changes. Report and stamp timestamps are not inside the site.
4. Compared the complete [sorted manifest](site.tsv) and siteHash to the historical receipt before packing. Only out/work/play/site was archived. F.tar, 143,933,440 bytes, SHA-256 e818ca7b5517bb9147e437c5cdcbd72489e726a18e5a1f6f2fbc9e1c3e3cbcb2. [Part digests](transfer.sha256) cover seven privately transferred chunks and metadata, not a public copy of the site.
