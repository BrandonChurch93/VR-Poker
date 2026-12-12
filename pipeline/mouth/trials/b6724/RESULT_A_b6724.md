# read A with read C riding on it (B6724 (3)). The result. Text only

Written at 9:08 PM MT, Dec 11 (the clock, read as this file was written), by result_b6724.py from the run's own
print.json and the stills' bytes: no number here is typed. MEASURED means read on the page in this one run, in this
shell (software drawing), rough tier, Vince's rough head, frame 46 of night.first, line C6.21, seed 1987, 1080 x 1080,
70 degrees. "The lay" means by sum from the file, not on the page. The pane's depth is as built: nothing in this
run sets it against a thing of known depth. It names no cause. No bar is moved; nothing here is called MET.

## The run

- One process, 327 s by the drawer (the stop 400 s). Frame 0 timed first: 11.96 s.
- The instant: frame 46, tick 92, jawOpen 0.35537, action "laugh", line C6.21.
- Stills: 33. The head's own onAfterRender back after the still: 33 of 33.
- The head given by route: sha256 cf2fda54cd2315dc, 3539896 bytes.
- Taken off at the end: children of the head and of the root {"childrenOfTheHead": 3, "childrenOfTheRoot": 2}; before {"childrenOfTheHead": 3, "childrenOfTheRoot": 2}.

## The gate: the plain stills against b6374's

- c2_seat_r20: sha256 f9b7afe88e933da6; b6374's f9b7afe88e933da6: the same.
- c3_seat_l20: sha256 f36f01080fceefe5; b6374's f36f01080fceefe5: the same.
- c4_draws_seat: sha256 243a0a376039c7e7; b6374's 243a0a376039c7e7: the same.

## Read A: the six px. MEASURED on the page; the lay's numbers beside them are by sum

The px "shows green" when its bytes are not the pane's. Levels are view depths in m, as the pane was built.

| cell | px | triangle | footprint under ALWAYS, px | cell's px in it | ALWAYS is b6697's alone bytes | green in the nine steps | nearest level with green | farthest level without | mm before the lay's nearest corner | mm before the lay's skin | other inner px not the pane's, most in a step |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | c2 (504, 545) | 9462 | 3 | True | True | 111100001 | 1.118941 | 1.11882 | 45.66 | 12.25 | 0 |
| 2 | c3 (497, 527) | 8765 | 3 | True | True | 111110111 | 1.107742 | 1.107638 | 30.63 | 15.07 | 0 |
| 3 | c3 (502, 562) | 8772 | 3 | True | True | 111111111 | 1.107613 | none reached | 60.39 | 15.85 | 0 |
| 4 | c3 (528, 556) | 11358 | 5 | True | True | 111100110 | 1.084741 | 1.084633 | 32.16 | 13.19 | 0 |
| 5 | c3 (529, 526) | 12459 | 1 | True | True | 100110010 | 1.088805 | 1.088732 | 13.45 | 1.04 | 0 |
| 6 | c4 (540, 566) | 11663 | 1 | True | True | 100110001 | 1.089164 | 1.089088 | 10.34 | 0.10 | 0 |

The lay (by sum): cell 1 skin 1.131194, corners 1.164605 to 1.173076 m; cell 2 skin 1.122812, corners 1.138374 to 1.155698 m; cell 3 skin 1.123461, corners 1.168004 to 1.181334 m; cell 4 skin 1.097927, corners 1.116902 to 1.133347 m; cell 5 skin 1.089847, corners 1.102254 to 1.107024 m; cell 6 skin 1.089263, corners 1.099503 to 1.108594 m.
The px's bytes in the steps with green: ['[0, 145, 0]']; the panes' colours: ['0,0,0'].

The forecast (WORDS_b6724.md), counted by the drawer and again here:
- (a1) footprint 4 to 30 px and the cell's px in it: 1 of 6; forecast 6 of 6: did NOT hold.
- (a2) green with the pane 5 mm or more before the lay's nearest corner: 6 of 6; forecast 4 or more: held.
- (a3) and no other inner px not the pane's at those levels: 6 of 6; forecast 4 or more: held.

## Read C: the gl calls of step 0, in order. MEASURED

The three cameras' lists are the same, line for line: True. Lines: c2 22, c3 22, c4 22.
- c2_seat_r20: the head's draw at line 5, the triangle's at 9 (from 0); before the head 2 clear(s), 3 bindFramebuffer; between them ["depthFunc(519)", "DRAW pane(\"fb0\")", "depthFunc(515)"]: clears 0, bindFramebuffer 0; after the triangle 1 clear(s); wrapped 10 calls, taken off: True.
- c3_seat_l20: the head's draw at line 5, the triangle's at 9 (from 0); before the head 2 clear(s), 3 bindFramebuffer; between them ["depthFunc(519)", "DRAW pane(\"fb0\")", "depthFunc(515)"]: clears 0, bindFramebuffer 0; after the triangle 1 clear(s); wrapped 10 calls, taken off: True.
- c4_draws_seat: the head's draw at line 5, the triangle's at 9 (from 0); before the head 2 clear(s), 3 bindFramebuffer; between them ["depthFunc(519)", "DRAW pane(\"fb0\")", "depthFunc(515)"]: clears 0, bindFramebuffer 0; after the triangle 1 clear(s); wrapped 10 calls, taken off: True.

The whole list of c2_seat_r20 (a clear's first argument is its mask; 16640 is COLOR|DEPTH, 17664 COLOR|DEPTH|STENCIL):

0. bindFramebuffer(36160, "fb0")
1. bindFramebuffer(36160, "fb1")
2. clear(17664)
3. bindFramebuffer(36160, "fb0")
4. clear(17664)
5. DRAW head("fb0")
6. depthFunc(519)
7. DRAW pane("fb0")
8. depthFunc(515)
9. DRAW triangle("fb0")
10. depthMask(false)
11. depthMask(true)
12. bindFramebuffer(36008, "fb0")
13. bindFramebuffer(36009, "fb2")
14. blitFramebuffer(0, 0, 1080, 1080, 0, 0, 1080, 1080, 16640, 9728)
15. bindFramebuffer(36008, "null")
16. bindFramebuffer(36009, "null")
17. bindFramebuffer(36009, "fb0")
18. bindFramebuffer(36160, "null")
19. clear(17664)
20. depthMask(false)
21. depthMask(true)

Limits: the list is of the still with the pane in it, not of the plain still; the DRAW lines are written after each
draw call; a call not among the ten wrapped would not show; the lines are the page's calls, not the driver's.

## The stills' sha256 (summed again here; each is the print's unless said)

- c2_seat_r20.plain.png f9b7afe88e933da690d44972d8d78ef520b58a17f6894342d32e1be7282a4bee
- c2_seat_r20.always.png 8f00f301a004ea1cbf8ef42ec9faa6f9f5ca6b04abd9846dd9565cf567ec955c
- c2_seat_r20.step0.png a3368d5f1587b0ad58983df1b073827074b3e3ef177a638fc3ffa906f960c19c
- c2_seat_r20.step1.png a3368d5f1587b0ad58983df1b073827074b3e3ef177a638fc3ffa906f960c19c
- c2_seat_r20.step2.png a3368d5f1587b0ad58983df1b073827074b3e3ef177a638fc3ffa906f960c19c
- c2_seat_r20.step3.png a3368d5f1587b0ad58983df1b073827074b3e3ef177a638fc3ffa906f960c19c
- c2_seat_r20.step4.png f423fab1e6fe4200530c5c81d271cd6c1496d62bdaa7d0624efa7dfad599cc58
- c2_seat_r20.step5.png f423fab1e6fe4200530c5c81d271cd6c1496d62bdaa7d0624efa7dfad599cc58
- c2_seat_r20.step6.png f423fab1e6fe4200530c5c81d271cd6c1496d62bdaa7d0624efa7dfad599cc58
- c2_seat_r20.step7.png f423fab1e6fe4200530c5c81d271cd6c1496d62bdaa7d0624efa7dfad599cc58
- c2_seat_r20.step8.png a3368d5f1587b0ad58983df1b073827074b3e3ef177a638fc3ffa906f960c19c
- c3_seat_l20.plain.png f36f01080fceefe5af195debb90a0900b9cbecc124afbbbb48a9050306e35e00
- c3_seat_l20.always.png 546ef527d535f09374cd1a0607e2ed7e76f43facb4e3c6b219842a6e3516d269
- c3_seat_l20.step0.png f00aacca928b8746b21f4af76660bfa2cc977a5de6f1a1c60d9aa97fa9d2a868
- c3_seat_l20.step1.png 88b34960afff2797a653de9bdfe5c4e513c6986597703751271d89107aae9c6b
- c3_seat_l20.step2.png 88b34960afff2797a653de9bdfe5c4e513c6986597703751271d89107aae9c6b
- c3_seat_l20.step3.png f00aacca928b8746b21f4af76660bfa2cc977a5de6f1a1c60d9aa97fa9d2a868
- c3_seat_l20.step4.png b425d76525159e4c6c29fd2312445e8935d5ffeaf649140a4985bbf7ecee6321
- c3_seat_l20.step5.png bc1e69ae573bfb321400043fa703ec3eef5feaa2a013182c8ec818d88200268a
- c3_seat_l20.step6.png 88b34960afff2797a653de9bdfe5c4e513c6986597703751271d89107aae9c6b
- c3_seat_l20.step7.png f00aacca928b8746b21f4af76660bfa2cc977a5de6f1a1c60d9aa97fa9d2a868
- c3_seat_l20.step8.png 00fdb37c34be7ef60eb28d1a1f0ca23ceb1d07c1463c06b8e0b112639f716dca
- c4_draws_seat.plain.png 243a0a376039c7e7ff3ee815854e9141b3e7c136eecc84d2d3567bbd5aa1b326
- c4_draws_seat.always.png d21965d473fefd9f6e3dcfa0cb53551ff1e356fb7a5e3bfed817ae95dd2e73b9
- c4_draws_seat.step0.png 64d24c0e28321af9e4fd9c595b3c7ddb860c3b40d1f71be2a1d2fd9802266d23
- c4_draws_seat.step1.png 32a6cad4eddf07db1b74181252f284891c33a6b048e5a6f53634158a1db84d84
- c4_draws_seat.step2.png 32a6cad4eddf07db1b74181252f284891c33a6b048e5a6f53634158a1db84d84
- c4_draws_seat.step3.png 64d24c0e28321af9e4fd9c595b3c7ddb860c3b40d1f71be2a1d2fd9802266d23
- c4_draws_seat.step4.png 64d24c0e28321af9e4fd9c595b3c7ddb860c3b40d1f71be2a1d2fd9802266d23
- c4_draws_seat.step5.png 32a6cad4eddf07db1b74181252f284891c33a6b048e5a6f53634158a1db84d84
- c4_draws_seat.step6.png 32a6cad4eddf07db1b74181252f284891c33a6b048e5a6f53634158a1db84d84
- c4_draws_seat.step7.png 32a6cad4eddf07db1b74181252f284891c33a6b048e5a6f53634158a1db84d84
- c4_draws_seat.step8.png 64d24c0e28321af9e4fd9c595b3c7ddb860c3b40d1f71be2a1d2fd9802266d23

