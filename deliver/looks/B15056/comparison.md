# B15071 · Why the two F builds differ by eight bytes

The original B15056 site and the B15057 manifest are NOT byte-identical. The only differences identified are generated Git label lengths and the resulting Vite chunk names and references. The service worker cache name includes the label; do not mix releases or assume cache keys match.

- B15056: site.tsv, blob 1d5390133c16d7a27ebb36f3471cc295933944e7, SHA-256 fe69e27e9b53add453dd8a043378c5fce922000ab7e74d04c192888141ee7c23. Original 124 files, 143821130 bytes; siteHash 17b0d8177af724c901f424be0108ca04bf9b91e348788b55a2d3664695860a46 at launch and inventory. See build.json and dist.stamp.json.
- B15057: 087899decba2b32cf32f4ed0e39c8eb220b1824f:deliver/looks/B15057/site.tsv, blob e5a5f1e2c808c100011ca1801184131db69cabb3, SHA-256 26f40612e315015c28701a6e3d539a110db2bd0975ef1abc624bc711c2cdeae4. 124 files, 143821122 bytes.

## Read-only comparison

95 entries matched on relative path, bytes and digest unchanged, including the lobby PNG and the packed media. For the remaining 29 the table in comparison.tsv records the paired paths, both original digests, lengths, replacement counts and computed digest. No site bytes were written, staged, copied into the branch, regenerated or deployed. The F checkout remained clean.

For each unmatched path, pair by identical path or by the same JS stem before the final hyphen and eight-character Vite suffix, with size delta 0 or +2. This identified exactly one counterpart per row. Read the B15056 file in memory. Substitute only the literal short ID 47fb7b45d with 47fb7b4, then each of the 25 exact assets/ JS basenames (without the directory) with the paired B15057 basename. Include references in HTML and sw.js. No general minification, whitespace, formatting, code or path normalization.

Four short-ID replacements: one in the index chunk, one in lobby-still.json, one in packs/manifest.json and one in sw.js. These account for the entire eight-byte difference. 126 equal-length chunk-name references changed. All 29 computed hashes and lengths matched the other manifest, with no residual mismatches. This compares the retained local bytes to the other manifest, not a claim that either was hosted.
