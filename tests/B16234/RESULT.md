# B16234 | Denied top page to desktop Help

Dec 21, 2026, MST. One private, non-framed, real-time desktop visit. **Observed:** the lobby and How to play agreed, Sit down entered the game, W raised the watch and H opened the in-table Help card. **Not observed:** ante due, five cards, a legal check or a physical headset.

## What the player saw

- [Lobby](lobby.jpg) and [How to play](guide.jpg) both displayed “This page does not allow headset tracking. Sit down starts mouse and keyboard play.” The latter still gives the conditional watch reference above the headset section. No own-page link.
- Escape closed the guide. Sit down was clicked, then W once after the seated page appeared. [Raised watch](watch.jpg). H once; the [first image after H](after-h.jpg) was not yet proof. Then [finger approaching watch](tap.jpg) and [open Help](help.jpg), including “Check: knock table”.
- The last saved frame still showed the second welcome caption about 177 s after the Sit request. A single backquote was sent; a five-second visibility check for #note did not confirm the panel. The player never saw an ante prompt, five cards or a free check with a $40 pot. Neither A nor Space was sent. Stopped early for slow progress; no claim about the speed of a headset or another machine.

## Controls and evidence

Target 28c8f077106f8551c58dfe5393d882bbdcfe0182, tree 3b4204d70774acb1c5a1bcf2af34c9b6a6d6fb20. Prior B16206 was framed, B15665/B16225 synthetic, B16187 ordinary desktop. No exhausted matching top-level guest effort found in the records inspected.

Stock play output only, fresh loopback port. Server set Permissions-Policy: xr-spatial-tracking=() on every success. [Chrome policy state](policy.json) is the projection for the top document, with Header as the block reason. The sole tab used the documented tools/lib/framed-plan.mjs HEADSET_AGENT user agent, not genuine hardware. No XR, permission, clock or gameplay simulation. No page script injection, mode flag, seed, state access, reload, second navigation or external publication.

The host hashed every body against [site.sha256](site.sha256) before sending. [Requests](requests.log): one HTML, 102 distinct paths total, 78,153,488 bytes. [Postcheck](post.log): all 128 files matched. The timestamp in the first events.log row is Unix nanoseconds at policy recording; subsequent rows are UTC wall times around actions or completed saves, not frame times. The request log uses Unix milliseconds. No secrets or user session material were collected.

The first lobby binary transfer exceeded a command length limit before writing; saved a subsequent capture from the same lobby in chunks. One screenshot timed out after tap.jpg. The next capture on the same page showed Help. Screenshots are original browser JPEGs, initially 896×600; the browser returned 1568×709 after the timeout. No viewport or UA change was requested after navigation.

## Three starts

1. Sparse clean checkout, 45/90 s estimate/cap, 6.651 s measured; 9,968,431,104 bytes free. Verified external manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and all 15 hashes. Existing AI dependencies reused by hard link with identical root package and lock bytes. [Setup](setup.log).
2. Stock npm run build:play, 100/200 s, 26.796 s measured; 9,544,515,584 bytes free. [Build](build.log), [clean stamp](dist.stamp.json).
3. Single private visit, 700/1400 s, 9,392,246,784 bytes free. Host start 03:51:39.254 MST to stop request 03:56:01.909 MST, 262.655 s. Tab closed first. The host logged end and requested server close; its waiting process was then terminated deliberately (signal 15, about 277 s total). Worktree clean after visit. No further start.
