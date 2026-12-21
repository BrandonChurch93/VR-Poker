# VR Poker · BN desktop preview refresh

One in-place upload of [BN](../B15862/receipt.md) on December 21, 2026, with the existing app explicitly selected and default validation. No build, replacement app, permission change, new publication, retry or rollback. This record omits viewer addresses and account identifiers.

| Event | MST | UTC | Result |
|---|---|---|---|
| Preflight | 00:31:33.958532029 | 07:31:33.958532029 | 10,367,266,816 bytes free. Exact local seal, current owner, title VR Poker, no open edit, one version and unchanged catalog timestamp. |
| Submit | 00:31:34.743 | 07:31:34.743 | Existing target, site directory only, entry index.html |
| Return | 00:33:02.018 | 07:33:02.018 | uploaded, same app ID, all 128 returned paths exactly equal to input, no error or validation issue returned. Tool elapsed 87.275 s. |
| Local readback | 00:33:09.174553081–00:33:09.625093271 | 07:33:09.174553081–07:33:09.625093271 | 9,935,958,016 bytes free. All paths, sizes and hashes unchanged. |

The catalog retained the same current app, owner and title with one version, no open edit and remix disabled. Its timestamp advanced to 00:32:57 MST (07:32:57 UTC). The upload returned publish_metadata_status **unpublished**. No independent access, guest or remote byte check is asserted here.

## Local seal before and after

Commit d8a7906215f926f64056f2ef6f153a3d72aac60a. The [128 files](../B15862/site.tsv) total 143,879,924 bytes. The [stock entry](../B15862/entry.tsv) names only the BN main module, not the [BM-only path](../B15862/delta.tsv).

| Input | SHA-256 |
|---|---|
| Sorted relative path, LF and file bytes | 9359004a8f446e0d10f258a5b0a92dd61ee48d61fd93c2e7cfcd6068c503f1d7 |
| Inventory TSV | 3b0b5532f1991297f3d98b0933150103227f47daae4162bc659520cd8032068a |
| index.html · 9,715 bytes | 623a73bef9a6942a34fd5d1dbcb9e9723ce553050f5b938d3176c82b08423346 |
| assets/index-Bsojwj3K.js · 1,031,443 bytes | 410eea83d55090b35df0f978c05565ef924014f48416395be211a02923217e0c |
