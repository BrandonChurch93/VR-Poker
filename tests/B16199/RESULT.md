# B16199 — AI clean stock play seal

MEASURED Dec 21, 2026 MT. PASS for local packaging. No deployment or external access claim.

- Exact AI 04558ed03a54a82bb3687d14c869b74be0e0c641, tree 102dab14859aff35d4e47778cfc1f4b4ae4134a2, sole parent AH 59926ae2a318e45a92638681183ca147d4c756c3.
- 03:32:10–23: fresh sparse detached setup, verified the external 15 files and manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, pinned inputs and root npm ci.
- 03:32:25–03:33:00: stock npm run typecheck and npm run build:play exited 0, lobby captured, full clean stamp. At least 5 GiB free at each gate.
- 03:33:10–18: sorted inventory, archive member comparisons and posthash passed. Three starts total, each less than 90 s.

See pin.json for the 128 files and 143,906,960 bytes. site.tsv holds sorted relative path, size and SHA-256, tab-separated with LF endings. The site digest hashes each path, LF and raw bytes in order. entry.tsv records the HTML and its direct relative targets.

Compared with [X](https://github.com/BrandonChurch93/VR-Poker/blob/a5d33ce1e80d8256fa9ef6076af13c1aceadcd11/tests/B15925/site.tsv), 85 identical paths, 38 unique on each side, and five changed in place. delta.tsv SHA-256: a5bae29b4878f1b100f0bdbf7eab89bda233c027b3a9f09cea63b76caf80a5c6.

Every one of 3,162 contiguous packed audio members matched the candidate checkout and its Git blob ID. audio.json details rocket launch, rocket skitter and extinguisher in both formats. The player manifest matched the compact source minus record and listenFirst. This checks package bytes, not sound playback.

seal.json records the private full and changed-only archives. The latter is not a standalone site. Each ordered list and every decompressed byte matched; both archives and the folder were hashed again. No prior-build assets were added to this pristine folder.
