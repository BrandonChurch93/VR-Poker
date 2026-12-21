# B15741 · submission 1 · startup failure

The [locked protocol](https://github.com/BrandonChurch93/VR-Poker/tree/a5fae4845fac8d303c40fd941e95057b34ee0eb9/tests/B15741) did not reach the worker. This is not a game or audio result.

December 20, 2026 MST: submitted at 23:21:29, explicit stop acknowledged at 23:23:03 (94 seconds). One submission with function retries set to zero, one T4 requested, worker limit 310 s and wall limit 550 s. Local preflight passed: 13,687,872 KiB available, clean BD, 15 reference checks, sealed 128-file site, operator digest and static non-root read/traversal and runtime executable checks. Remote image space gates passed. No remote execution of the worker means no runtime permission verification.

Sanitized terminal excerpts (the platform logged the startup exception more than once):

```text
File "launch.py", line 3, in <module>
    from worker import hashes,EXPECTED,ARCHIVE,checkspace,sha
ModuleNotFoundError: No module named 'worker'
Runner failed with exception: ModuleNotFoundError("No module named 'worker'")
```

The private launcher imports the module at file scope before the remote function adds its mount directory to the import path. The local client exit code of zero did not represent a successful observation. Explicit stop response: `{"stopped":true}`.

No worker receipt exists. Hardware readback, virtual monitor, Chrome visit, page/network error counts, E1.01 selection and playback metrics are unobserved. No screenshots or audio captured.
