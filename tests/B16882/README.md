# Donnie F1.41 — single-burst proposal, B16882

The first stretch passes the measured criteria. It is not eligible for production under the standing rule. B16882 authorizes this isolated proposal only. B937 (2) in `pipeline/sound/onesound.mjs` and `tests/sound.onesound.test.ts` names five Vince rows, not Donnie. No permission is inferred from the numerical result. Listen first: the performance and whether the second burst belongs to the groan are unknown.

## Prior work and scope

On parent `ed4f587ae85426893b5f85e65f92d239da84c14f`, B16851 (`4851aa9`) measured the whole 1.98 s work cut, not a single burst. B16852 (`f7a1e69`) concerned F1.42. No prior F1.41 single-burst proposal was found in the recording chain, working records or lead journal through `520afb0`. The failed take, failed record, ledger entry 847, hearing store, eligibility and manifest are unchanged. No paid calls. Project total: 25,486 of 26,400 credits.

## Measurement

The original 48 kHz mono 16-bit PCM has 103,680 samples. The original stop-start gap was 0.50 s by the burst counter. The separate cut-location rule uses 10 ms peak windows 40 dB below the source peak: 0.860–1.150 s is 0.290 s of silence, above the 0.200 s minimum. These are different measurements.

The unchanged `twoHalves` rule retains up to 150 ms of silence on each side and never crosses the silence midpoint. The unchanged `pickOneSound` selects the stronger first stretch. Sample intervals are zero-based, end exclusive. No resampling, gain or stitching; only 5 ms fades (240 samples) at each edge. All samples between those fades match the source exactly.

| Test | First, proposed | Second, comparison only |
|---|---:|---:|
| Source interval | [0, 48240) | [48240, 98880) |
| Duration | 1.005 s | 1.055 s |
| Own burst duration, minimum 0.30 s | 0.61 s | 0.69 s |
| Peak | −6.5 dBFS | −12.8 dBFS |
| First / last 20 ms raw peaks | −78.27 / −59.94 dBFS | −63.46 / −80.77 dBFS |
| First / last 20 ms after fades | −84.29 / −59.94 dBFS | −66.79 / −80.77 dBFS |

Both stretches have one burst, no stop-start flag, zero full-scale samples and a peak above −45 dBFS. All four raw and faded edges clear the −46.45 dBFS ceiling. The second burst is measured against its own peak here, not against the louder full take.

STATED by the tools on the proposed file only: small.en “Ugh.” (0–0.64 s), medium.en “Ugh.” (0–0.58 s). The normal wordless verdict passes on the first reading; the second was run independently. The recommended listening review is separate from the automated verdict.

## Reproduction

From the repository root with the kit's pinned virtual environment and both models cached locally:

```sh
HF_HUB_OFFLINE=1 HF_HOME="$PWD/out/work/stt/hf" node tests/B16882/measure.mjs --hear
```

This writes only in this folder. The reader timestamps change on remeasurement. See `proof.json` for hashes, sample ranges and level checks, and `readers.json` for the two transcripts and automatic verdict. The proposal metadata is not a shipping record.
