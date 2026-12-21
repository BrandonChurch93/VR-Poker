# B15785 #2 · BJ stopped at the strict switch check

Submitted 2026-12-20 23:48:10 MST. Explicit managed stop confirmed at 23:48:36 MST. Total 26 s including retrieval and shutdown, worker 7.901 s. The [locked observer](https://github.com/BrandonChurch93/VR-Poker/blob/7ecac756bf3fee8052c5340e5c304650124ac1a6/tests/B15785/second/observe.mjs#L50-L70) was used without changes.

The worker verified the BJ seal and Tesla T4 device. The dedicated virtual sink was ready. Chrome 159.0.8154.6 launched. The spawned child argument list matched all ten required arguments in order and value. Chrome’s command-line report included all ten and **one extra switch name: ozone-platform**. Its value was not retained. The observer failed closed at line 69. The worker review assertion reflects the absent completed visit.

This establishes a discrepancy between spawn arguments and Chrome’s report for #2, not what caused it, which backend was selected or what switch was counted on #1. There was no hardware WebGL verification, blank-tab calibration, game navigation, recording, screenshot or gameplay evidence. No retry. The [BI receipt](../../first/result.json) is unchanged.

Exact [BJ worker receipt](result.json) SHA-256: d592955bb589faf2617f4d15969f418aeab5a72bb630ea506e78dc3ec31b85f0. BJ pin 0e3d78ed0d917323839a64d55d12e96a55fed4f9af9432f710e4641cb2db663e.
