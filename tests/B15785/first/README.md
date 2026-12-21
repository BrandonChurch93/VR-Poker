# B15785 #1 · Partial before navigation

Submitted 2026-12-20 23:44:39 MST; explicit managed stop confirmed 23:45:20 MST. Total 41 s including image preparation, worker 7.623 s. One submission, no retry. The [locked protocol](https://github.com/BrandonChurch93/VR-Poker/tree/55df8db13234151def10efb2304d22f6727095a1/tests/B15785) was not changed.

The worker verified the BI site seal, Tesla T4 device and dedicated virtual sink. Chrome 159.0.8154.6 launched under Xvfb. All ten requested switches were present, but one additional switch failed the [strict allowlist](../observe.mjs#L55-L60). The observer stored the count, not the additional switch name or value; its identity and significance are unknown. The review assertion is downstream of this failure, not an independent game failure.

No hardware WebGL verification, blank-tab calibration, navigation, gameplay, audio monitoring or screenshots occurred. No conclusion about BI playback, visibility recovery or first-turn behavior. The empty images and returned maps are intentional; there are no originals to attach.

Exact [worker receipt](result.json) SHA-256: cfadfada841d65e311f8a41ddb007024e450a97e7283fbb59e31362becd5b25f. BI pin b145dea78e696678b1746016096308ef5f51ed444e8ba16336e45fb9b999e47f.
