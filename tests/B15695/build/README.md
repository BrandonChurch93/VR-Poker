# B15702 · AZ player package for the B15695 wrist test

This is a local production player build, not a deployment. The build came from [AZ 81fd612b9eb1bd16ed8c9decfcc4f937f5779d7c](https://github.com/BrandonChurch93/VR-Poker/commit/81fd612b9eb1bd16ed8c9decfcc4f937f5779d7c), tree `e5fc057967e31ac88460bc13c31606fec8c43b7f`. It contains the desktop watch controls. The observer and receipts were staged separately after building, not included in the game.

## Build

On Dec 20, 2026, Mountain Time, one sparse checkout at the AY first parent used Node 20.20.2 and npm 10.8.2. One `npm ci --no-audit --no-fund` installed 123 packages at 22:57:05–22:57:11. Both package files were unchanged on AZ. The lockfile SHA-256 was `9260c6f90768ab532428805e1bfdfefacb61b853d93cb9db1e84300716930098`. A separate verified copy under out/ passed the repository verifier and all 15 manifest checks. No originals were checked out.

On clean detached AZ, one `npm run build:play` started at 23:00:38 and exited 0 at 23:01:01, within the 60 s estimate and 120 s cap. Free space before and after was 16,684,872 and 16,536,220 KiB. The [log](build1.log), [build report](build.json) and [stamp](dist.stamp.json) record a lobby still, embedded player with both audio formats, and no uncommitted change. No hostcheck or other gate is claimed.

## Verification

The clean output contained 128 files totaling 143,871,673 bytes. A sorted list of relative path, size and SHA-256 is in [site.tsv](site.tsv). The [pin](pin.json) binds the commit, tree, file count, total bytes, index, site and manifest digests. The site hash uses the sorted paths, each followed by a newline and its file bytes.

The independent [verifier](../protocol/seal.py) checked the full private staging copy before launch. The pin SHA-256 is `f0155065f8f70bb7ee8eeb8672f6f9db3b638a268d6157518dbae94f550f88ad`. The [observer](../protocol/README.md) is the unchanged [B15695 protocol](https://github.com/BrandonChurch93/VR-Poker/tree/4ea490931191e0f4cf328088383260278f774884/tests/B15695/protocol); its complete checksum list was verified. The package is not itself evidence of play.
