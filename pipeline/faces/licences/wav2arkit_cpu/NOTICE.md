# wav2arkit_cpu — licence notice

Recorded Dec 1, 2026, about 9:40 PM MT (America/Boise), Phase 0, by the faces helper.
The model is not in this repo. It is downloaded into `.tools/models/wav2arkit_cpu/` (git-ignored).

| | |
| --- | --- |
| Address | https://huggingface.co/myned-ai/wav2arkit_cpu |
| Revision downloaded | `48b7d27a147d4dfcce4c8225b11209ce4cd76e05` (the head of `main` on the date above; last modified 2026-02-22, STATED by the Hugging Face API) |
| Fetch | `https://huggingface.co/myned-ai/wav2arkit_cpu/resolve/48b7d27a147d4dfcce4c8225b11209ce4cd76e05/<file>` |

## What the model card says (STATED)

The card's front matter, quoted:

```
license: apache-2.0
base_model: 3DAIGC/LAM_audio2exp
```

The card's "License" section, quoted:

```
Apache 2.0 - Based on:
- [3DAIGC/LAM_audio2exp](https://huggingface.co/3DAIGC/LAM_audio2exp)
- [facebook/wav2vec2-base-960h](https://huggingface.co/facebook/wav2vec2-base-960h)
```

## What the files say (MEASURED)

- The model repo holds **no licence file**. Its six files are `.gitattributes`, `README.md`, `arch_diagram.png`, `config.json`, `wav2arkit_cpu.onnx`, `wav2arkit_cpu.onnx.data`. Asking for `LICENSE` and `LICENSE.txt` at that revision returns 404.
- `config.json` has no licence field. The ONNX file's own metadata is empty (no licence, no author).
- So the card and the files do **not disagree**; the files are simply silent. The only statement of the licence is the card (its front matter and its last section). There is no copyright line and no NOTICE file to carry forward.
- `APACHE-2.0.txt` beside this note is the **standard** Apache License 2.0 text from https://www.apache.org/licenses/LICENSE-2.0.txt (sha256 `cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30`), saved here because the model repo ships none. It did not come from the model repo.

## The two models it is built from (STATED)

| Model | Licence as stated | Where |
| --- | --- | --- |
| 3DAIGC/LAM_audio2exp | `license: apache-2.0` in the card's front matter (revision `0fe5f4dbb283ec7d9c01688681e6e4b6ac314858`); its code repo `aigc3d/LAM_Audio2Expression` is Apache-2.0 by GitHub's licence field | https://huggingface.co/3DAIGC/LAM_audio2exp , https://github.com/aigc3d/LAM_Audio2Expression |
| facebook/wav2vec2-base-960h | `license: apache-2.0` in the card's front matter (revision `22aad52d435eb6dbaf354bdad9b0da84ce7d6156`) | https://huggingface.co/facebook/wav2vec2-base-960h |

UNKNOWN: what data LAM_audio2exp was trained on and whether that carries terms of its own. Neither card was read for that.

## Files downloaded (MEASURED)

| File | Bytes | sha256 |
| --- | --- | --- |
| `wav2arkit_cpu.onnx` | 1,862,753 | `cdecbfad3915dd20b2f0718942d0b8894b2ee11edcc5a9a9da45d29a46af2ed9` |
| `wav2arkit_cpu.onnx.data` | 402,063,360 | `c0f0364673c6e50be126b193e2b56809c16ac6bee4805aea9b8251ce53429bf8` |
| `config.json` | 1,985 | `281cdabf83258d3bbb4954452e55e9c68abe579e130de107d2b16b10a6320151` |
| `README.md` (the model card) | 5,058 | `43e39dab820a9e42242dfb4923ebe83902fc441465667d2ec598bf4b9c666ccd` |

Both sha256 values of the model files equal the ones Hugging Face lists for that revision (its LFS object ids).

## One place the card and the files do disagree (not about the licence)

The card's table says "Size: 1.8 MB". That is only the graph file. The weights are in `wav2arkit_cpu.onnx.data`, 402 MB, and the model does not load without it. Both files must sit in the same folder. Over the 5 MB limit for this repo, so it can never be committed here; the build fetches it.

## What using it under Apache-2.0 asks for

If the model file is ever passed on (it is not shipped in the game; only the curves it produces would be): include a copy of the licence, keep any notices, and say if the file was changed. Curves made by running the model are output, not a copy of the model. Record it in `ASSETS.md` before it is used (`kit/14-FACES.md`, section 7).
