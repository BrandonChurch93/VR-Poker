# AX guest attempt 2 · Preparation only

The [first observation](../evidence/README.md) ended before a usable gameplay record. This revision preserves the [AX package](../build/pin.json), [inventory](../build/site.tsv), panel reader and [two-hand protocol](../build/README.md). It changes only the browser driver's allowed-request method and diagnostic capture.

The local prefix still ends in a slash and the navigation target is the same server root, without parameters. JavaScript now calls `route.continue()` for matching requests. The driver writes a partial receipt before navigation. An uncaught exception monitor records only the phase, elapsed time and a fixed fatal label alongside the existing observation. It does not suppress the exception or resume play.

Static checks covered the served root mapping to the pinned index, the target comparison, both module syntaxes and the Playwright Core 1.65.2 JavaScript Route API. The installed and packaged core bundles had identical SHA-256 digests. The 128-file package matched the original pin. No browser or game was started for these checks.

Verify [SHA256SUMS](SHA256SUMS) from this directory to check the driver, reader, pin and site inventory.
