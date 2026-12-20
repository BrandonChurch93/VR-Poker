# VR Poker capture replay

These are engineering captures, not scores or approvals. The source is `30868238beb6a41350fec10bb2134227993696d3`. Each key directory holds the original PNG, the comparison PNG and the two records written by the tools. Absolute paths in those unchanged records identify the capture lab; use the paths in `index.tsv` to find the retained files. The hash of the still in each comparison record identifies the exact input.

Run from a clean checkout of that commit with Node dependencies installed and the project browser available. Use a separate output directory outside the checkout. The logical picture paths in the config are resolved by the project tools through the separately verified copy; the approved masters are not working inputs.

```bash
set +x
set -eo pipefail
test "$(git rev-parse HEAD)" = 30868238beb6a41350fec10bb2134227993696d3
mkdir -p ../b14247-evidence/out/approved-copy
export VRPOKER_REFERENCE_COPY="$(realpath ../b14247-evidence/out/approved-copy)"
git archive HEAD:references/approved | tar -x -C "$VRPOKER_REFERENCE_COPY"
(cd "$VRPOKER_REFERENCE_COPY" && sha256sum -c MANIFEST.sha256)
for key in L P1 F2 P2 P3 F1 F3 H3 H4 H5; do
  test -z "$(git status --porcelain --untracked-files=all)"
  test "$(df -Pk . | awk 'NR==2{print $4}')" -ge 5242880
  node tools/keyimages.mjs --key "$key" --out ../b14247-evidence/frames/"$key"
done
test -z "$(git status --porcelain --untracked-files=all)"
```

The recorder selected `hand.before-draw`, seed 1987, frame 0, film tier, 16 samples and the original dimensions for each key. H5 uses the existing seat camera. The other nine use the separate study scenes. Each comparison sheet is the tool's two-panel presentation, not a replacement for the original-size still. The index lists dimensions of the associated PNG even on record rows; byte counts and SHA-256 values always describe the named file. Clean means an empty tracked and untracked status and the source commit in both records with no `+changes`.
