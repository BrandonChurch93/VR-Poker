# AO player · Checking while holding the fan and trading one card

The player checked without putting down the cards, pulled the second card out of the fan, exchanged it, laid the fan down and called the next bet. The visit stopped after that call, before showdown or collection. It tested the private AO browser build, not a deployment, headset, sound quality or frame rate.

## What the four pictures show

| Picture | Tick | Observation |
| --- | ---: | --- |
| [Read](read.jpg) | 4902 | Watch instructions and the seven-high label are visible together. |
| [Checked](checked.jpg) | 4985 | The watch is down. The fan and label remain after K registered a check at tick 4981. |
| [Pulled](pulled.jpg) | 5809 | After Tab and release, the second card, the four of hearts, is in the other hand. |
| [Exchanged](exchanged.jpg) | 6839 | The ten of diamonds occupies the second slot. The old label is gone. |

The four original 1280 × 720 pictures are snapshots, not continuous footage. The observer recorded that only the second slot changed. The draw question started at tick 5713, before the replacement at tick 5984. No new draw question started after replacement during this visit. The player laid the fan down and called 20 at tick 7039. The pot reached 80 and the player held 170.

## Scope and checks

The source commit and tree are in [measurements.json](measurements.json). The first typecheck stopped because the sparse checkout omitted three imported helpers. Adding the tracked helper directories restored the inputs. The second stock typecheck passed, and the first player build matched the original seal for all 128 file paths, lengths and digests. The working tree stayed clean. There were no game or test edits.

The operator observed one T4 invocation and confirmed the stop. The browser used live time and trusted keyboard and pointer events. The observer recorded 9,461 balance checks without a mismatch, no context loss and no browser errors. The visit used seed 1987 and tested one hand only. See [SHA256SUMS](SHA256SUMS) for the checksums of these files.
