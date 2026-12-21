# Offline staging, not publication

`stage.mjs` is opt-in and has no CLI, network, decoder, register writer or
build hook. Use Node 20+ on Linux with procfs and GNU `/usr/bin/mv` supporting
`--no-copy --update=none-fail -T` (tested with coreutils 9.7). Use a private,
trusted working directory containing real directories `out/work`. It must
not be shared with untrusted processes. The only handoff is the new directory
`out/work/gesture-proposal`. No writes to the game or to an incoming package.

## Inputs and handoff

1. Use the untouched baseline manifest bytes, not the manifest in which the
   new cuts were measured. The SHA-256 pin in `stage.mjs` is for the B16410
   base only. A new baseline needs a new review. Existing recordings are not
   read, copied or rechecked by this overlay.
2. Supply independently trusted reviews and incoming plain data as in
   [the compiler contract](README.md). Bind the final full record and both
   final JSON copies **after** the stock face-field and listen-first passes.
   Do not construct trust from the package, or put any review into the game.
3. The caller may use this in an isolated offline workspace:

```js
import { stageGestures } from "./pipeline/sound/gesture-pack/stage.mjs";

export function prepareProposal(pristineBytes, independentReviews, packages) {
  try {
    return stageGestures(pristineBytes, independentReviews, packages);
  } catch (cause) {
    throw new Error("Staging rejected; stop and inspect, never overwrite", { cause });
  }
}
```

The returned `manifest` is the full proposed list, not a compact runtime
manifest. Each new voice record is a copy with only its two encode and two
timing paths changed. The original record digest remains in `audit.rows`;
the staged digest covers the changed record. The directory contains:

- `public/audio/manifest.json`, both content-addressed encodes and both
  sidecars per new ID. Only the added files accompany the proposed manifest.
- `proposal.json` outside the public subtree: `audit` (baseline, manifest,
  raw and staged record digests, both cut digests, member paths and hashes)
  and `proposed`, an inert array of `{id, man, role, cut}`. This is not a
  production approval or a complete stock release. Never publish this tree.

## Safety and scope

Both baseline and result undergo bidirectional voice/item checks. The compiler
must verify the whole batch before staging. The two parent components are
opened individually without following links. New files are exclusive to a
private scratch directory, re-opened and hashed there before one no-replace
rename. A replay into the same workspace fails even for identical bytes.
There is no cross-workspace replay ledger. On failure, a private hidden
`.gesture-*` scratch directory may remain; never consume it. No cleanup,
overwrite, copy fallback or recovery from partial data is automatic.

Only the returned directory is a handoff. Recheck the independently reviewed
digests at any later packaging boundary. This check does not authenticate the
reviewer, establish how a recording sounds, validate the stock ledger,
recreate editorial lists, update production acceptance or run a host audit.

The Node-only API is declared in `stage.d.mts`. Its proposed entry shape is
structurally compatible with the runtime acceptance fields, without importing
the game. The pinned tsconfig does not typecheck this pipeline and the stock
Vitest glob excludes standalone tests under `tests/**/*.mjs`. Run
`node --test tests/B16412/stage.test.mjs` explicitly. Tests write only
synthetic members under isolated ignored work roots; they do not use the
real proposal destination.
