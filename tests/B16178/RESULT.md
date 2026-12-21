# B16178 — AG stock play seal

MEASURED Dec 21, 2026 MT. Local package passed. The detached source was clean at each stage; no publication or remote runtime test was performed.

- Commit 05715a6692cdd1bdd87539dad0bbc3156bfc9887, tree 50ffd7563bc808ea76a05ad76a4a5c136582f5a8, sole parent fffec78379fea5477cce471036f6b5d3d8c29512.
- 03:25:33–35: pinned the shallow sparse source, verified the external approved copy against 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 file digests, included audio/FORMAT.json and kit/notes/third_reader/backed22.ts. Reused the clean root npm ci installation with byte-identical package and lock manifests. See inputs.sha256.
- 03:25:38–03:26:11: stock npm run typecheck and npm run build:play both exited 0, with 17 GiB displayed free at both starts. See stock.log, build.json and dist.stamp.json. Build captured its lobby image. No shader-test or headset claim.
- 03:26:24–32: sealed the play folder out/work/play/site. All three stages were single starts within their 120/90/90-second estimates.

## Identity and comparison

The 128 regular files total 143,906,791 bytes. See pin.json. The site digest hashes each sorted relative path, LF, then its raw bytes. site.tsv records path, decimal size and SHA-256, separated by tabs with LF endings. entry.tsv includes the HTML and its direct relative targets.

- Site: b4d2fdbb17d9f7fdf710d8ce5b4e85b6df20914c4dd86469288d6b37ea7f6d45
- Inventory: 34f1b53ae38e8d7ba500a790ef432c9dbd74c41edab636314b0b68bc892d23cf
- HTML: 224cac0b0b5539cd378fb3e8cc0e03e35cada9fe72db05beb850ec984c6b22b9
- assets/index-B_4i-rgv.js: 1,048,604 bytes, 31cd07e92ae1fac6cbb57307c9130fd2e984afec14da8a2681b1d8bd426943f7

Against the [X inventory](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/site.tsv), SHA-256 5ec3938f205e04aa96a52e15bc70fdbb1ae5cfb84a09012ce9d8fe2a4a31056f: 85 identical paths, 38 unique to each side and five changed in place (audio/manifest.json, index.html, lobby-still.json, packs/manifest.json and sw.js). Net +21,418 bytes. See delta.tsv.

All 3,162 indexed audio members matched AG checkout bytes and Git blob IDs, covering all 93,489,495 bytes across 21 packs without gaps. Packs 3 and 12 changed; audio.json records both ext.blast offsets, sizes and digests. The emitted audio manifest matched the AG Git source after dropping only record and listenFirst and serializing compactly.

seal.json identifies the private full archive and the 43-file delta, which is not a standalone site. Both ordered member lists and every decompressed byte matched the folder. post.json records rehashes after sealing. See ../B16179 for the separate local strict check.
