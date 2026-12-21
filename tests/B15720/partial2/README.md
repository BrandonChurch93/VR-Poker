# B15720 start 2: blank-tab visibility preflight incomplete

The [observer](../voice2.mjs) used the [same BA pin](../partial1/pin.json), game, checks and private Xvfb environment as [start 1](../partial1/README.md). Only the explicit enable-automation browser argument and four phase labels changed. There was no autoplay switch. All 15 external copies verified, 15,422,924 KiB free. Start 2026-12-21 06:09:14 UTC, exit 06:09:17 UTC. Estimate 120 seconds, external limit 240 seconds.

The [report](report.json) records 2618 ms and a partial result. Numeric return code 0 means the script recorded the exception, not that the observation passed. Chrome 159.0.8154.6 reported no forbidden switches. The blank-tab phase required the first page to become hidden when the second was selected, then visible and focused on return. It did not complete. The report does not identify which predicate or operation failed.

No game navigation or Sit click occurred. No stills, audio path, hidden clocks, starts or sample windows exist. The zeros in the error counters do not measure gameplay. This result neither confirms nor disproves playback or pause behavior.
