# VR Poker · B15534 AJ live visit

**The third and final visit passed.** In one private loopback tab, a real Sit, a paid hand, a voluntary departure and a second Sit reached night two. The [AJ player](https://github.com/BrandonChurch93/VR-Poker/tree/370a35f153bb2b9c1a9441a56c741c2e24061f64/tests/B15502) stayed pinned at a0e05049d3875d7ef76815bf2a9776dc3b6946d4. The [reviewed observer](https://github.com/BrandonChurch93/VR-Poker/tree/97063b688caebd0671078ae994e87003f4f454dd/tests/B15534) was used without modifications. Previous attempts: [startup assertion](https://github.com/BrandonChurch93/VR-Poker/tree/eb76153b7573f144252357a829a9777480d535e9/tests/B15505), [interrupted return](https://github.com/BrandonChurch93/VR-Poker/tree/575d5ee5b89745185e3e4f258c1dce9fa63ea542/tests/B15505b).

## Four original 1280 × 720 JPEGs

- [Draw](marked.jpg), tick 5274. After 2 and 4, before D. The full fan and selection are not clear in this view; the exchange is established by the recorded input and two swapped cards at tick 5822.
- [Payout](payout.jpg), tick 8015. The pot went from 100 to zero. You held 270, Donnie 170, Vince 190 and Sal 170.
- [Watch guide](guide.jpg), tick 8726. W and H exposed the instructions and Leave control at the next ante.
- [Second seat](fresh.jpg), night two, tick 18. The table restarted with 200 per player, a zero pot and the lamp lit.

## Trace

Seed 1987, unmodified live speed. No reload, state writes, auto-play or clock control. The first click was at 16.492s and the hardware frame passed at 17.051s. The ante, check, draw, call and show used A, Space, 2, 4, D, A, S. Payout came at 150.505s. The hold on L contacted Leave at tick 8782; release at tick 8847 recorded reason left. Game over was observed at 177.956s with lamp level 0.9722 at tick 9593. By 190.453s the lamp was off, the player unseated and Sit visible and enabled at tick 9628. The second click was at 190.585s. A fresh night was observed at 190.923s. The interval between observations includes a browser delay; 35 tick increments do not mean the visible return took only 0.6 real seconds.

The observer checked balances 16,012 times, with no mismatch or context loss and all 22 recorded input events trusted. It recorded 103 HTTP 200 responses and no browser errors. One T4 with 2 CPU and 8192 MiB ran Chromium 156.0.8078.159 via ANGLE NVIDIA Tesla T4. This is not a headset, hosted-origin, audio-quality, visual-quality or frame-rate certification.

## Recovery

Submitted once at 21:44:40 MT on December 20, 2026. App ap-ELVZ9ZNV95V6aaMYEtHJMX, call fc-01MABEN2DN7ESR68DP1A68XTSV, launcher command 47665. Driver exit 0, direct status result at 191.847s (estimate 200s, driver cap 275s, hard cap 295s). Launcher timeout waiting for trailing logs was not the result. The later log shows mirrored snapshots through closed at 193.063s. A single timeout-zero read of the completed call recovered all seven direct files, verified against their byte lengths and SHA-256 digests. No managed volume reads were needed.

The complete visitor log is [run.log](run.log); [report.json](report.json) holds the observed states, inputs and frame metrics; [summary.json](summary.json) is the supervisor return. The early and late managed log excerpts are initial.log and managed.log. The remote checkpoint directory is vr-poker-b15534:/B15534/. Only four original JPEGs were returned. The private game bundle and other checkpoint images are not included.
