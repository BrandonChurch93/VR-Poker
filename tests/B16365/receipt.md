# B16365 — a desktop T tap on the paid camera

Base lead/join-b16361 eceb7df972c9a4cd24ce2df2eaf4ec9d8dd18f08. Red 45d1e64e7804b6c102818639eec324d0051ba003 added the reproduction and logs. The same test ran on green; tested mouse.ts SHA-256 9eb6d25aebce7b94791df3e72a28fae789c137231ed8e9925604f128020c1c6b.

Buy the camera, grip bought.1 (1998), aim at Sal, hold T briefly (2268), put it down, pick it up again (2769), aim and send T down and up before stepping tick 3039. Red lost the second close (0 then 0) despite 771 ticks between shots and a 180-tick recharge. Green delivered pinch 1 then 0 with exactly one flash start, shot sound event and Sal print per press at 2268 and 3039.

The mouse source retains only this sample's trigger edge on the same settled camera and hand. No scheduled shot or change to the shop's rules. Controls cover empty hand, cancel, switching, release, a blocked tap through recharge, and holding through recharge. No separate different-item transfer run. These are stepped source and event observations, not native audio, headset or rendered verification.

## Starts, 21 December 2026 UTC

- setup.log 12:40:54–56; estimate/cutoff 60/120 s; 9738440704 bytes free. Reused install and checked reference copies.
- red.log 12:41:26–53; 60/120 s; 9738309632 bytes. One failure, one control pass.
- green.log 12:42:18–12:43:40; 240/480 s; 9738207232 bytes before tests, 9738170368 before typecheck. Five files, 24 selected passed, 20 filtered by name; typecheck exit 0. Exact selection and file hashes in log.
