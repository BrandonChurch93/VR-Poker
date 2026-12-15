// THE PRINT'S PICTURE IN THE PAGE, BOTH TIERS (the lead's B5253 (4), B5269 (5), B5282, B5305 (3), B5338 (b), Dec 9, 2026).
//
// "Flash, a print slides out and comes up over a few seconds into what the camera saw. ... At most
// `shop.printsKept` prints are kept" (kit/13-SHOP.md line 68). The bars are kit/notes/shop/PRINT-PICTURE-BARS.md on
// the shop's notes branch, P1 to P14. P14 IS RULED (B5338 (b)): FORM A, "one whole lens draw on the snap's frame
// and at most one snap's draw in 180 ticks. It stands over the rough budget on that one frame ...; a row holds
// that no second frame in the 180 ticks goes over." P9 as the shop offered it: after the snap's frame no lens's
// draw, and no more than 1 draw and 2 triangles a pictured print over the same frame with the fields left out.
//
//   P1.  WHAT THE PICTURE IS. The row makes its own draw of the snap's frame through a lens it works out for
//        itself from the camera's thing in the world (45 degrees, square, near 0.05 m, the thing's +z from the
//        front of its glass), into a target of its own, with the frame's own shadows; the print's target is the
//        same px, 0 differing. The target is 512 by 512 (P3).
//   P2.  NEVER A PICTURE OF ANOTHER TICK. A print whose row is first met by a drawn frame more than 2 ticks after
//        its snap keeps the plain face, and the drawer names it where a row can read it. No lens's draw is made
//        for it.
//   P6.  COMING UP, BY TICKS. The print's share is (tick - T) / (D - T) held to 0..1 at every still; what the
//        field moves in the still (against the same frame with the fields left out) does not fall from T + 4 to
//        T + 120 to D, and is over nothing at D.
//   P7.  THE PICTURE DOES NOT CHANGE AFTER THE SNAP. The target's px at D + 60 and at D + 600 or later are the
//        target's px of the snap's frame, 0 differing.
//   P8.  NO ALLOCATION AFTER THE SNAP'S FRAME. From the draw after the snap's frame to D + 60 the drawer makes no
//        target, texture, material or shape, and the renderer's own counts of textures, geometries and programs
//        rise by no more than they rise in the same frames of a night with no snap in it (drawn on a second
//        page of the same tier, so that what the room itself makes in those frames is not laid on the print).
//   P9, P14. THE SNAP'S FRAME AND THE FRAMES AFTER. One lens's draw on the snap's frame, its draws and triangles
//        printed beside the frame's own (rough: against config budgets.rough, over which that one frame stands by
//        the lead's ruling); no lens's draw on any other frame; a snap pressed 90 ticks after one that worked
//        makes no row and no draw, and no two lens's draws are nearer than the camera's recharge; on every other
//        still the fields cost no more than 1 draw and 2 triangles a pictured print, and on the rough tier every
//        other still is within budgets.rough.
//   P10. THE CAP. 8 snaps in one night: the targets alive after each are 1, 2, 3, 4, 5, 6, 6, 6, and no target is
//        made from the 7th snap on (config shop.printsKept; no new number). Rough alone in the page: the count is
//        the drawer's own and the same code on both tiers; a film still draws the scene 16 times.
//   P11. ONE SEED, THE SAME PX. A fresh page, the same seed and take, the same frames in the same order: the
//        target's px are the first page's, 0 differing.
//   P12. THE LAMP OUT. The same snap in a night whose lamp was put out by its chain on tick 300: P1 holds of it,
//        and its target's mean Lum is under that of the snap with the lamp on.
//   P13. THE LENS'S DRAW LEAVES THE EYE'S DRAW OF ITS FRAME AS IT WAS. The snap's frame drawn twice: the first
//        draw has the lens's draw in it, the second has not (the print has its picture by then); the two stills
//        are the same px, 0 differing.
//   P15. THE SNAP'S OWN PRINT IS NOT IN ITS PICTURE (Dec 9, 2026; a fault found on a scratch merge with the first
//        table's print made off the slot's side on the snap's tick: 54,220 px of 262,144). The row's own draw of
//        P1, made once more with the table's prints hidden (at the first snap the one print in the room is that
//        snap's own), is the row's own draw, 0 px differing. With P1 that says it of the print's target.
//
// HOW IT READS. The shop's tool on the page, `window.vrPokerShop.printPictures()` (src/shop/draw3d.ts), gives for
// the frame last drawn: `targets`, the targets alive; `lensDraws`, the lens's draws made since the drawer was put
// up, `lensTicks`, the world's tick of each, and `lensCost`, the renderer's own count of the last; `made`, the
// targets, textures, materials and shapes the print's drawer has made since then; `late`, the ids of the kept
// rows left plain because they were met late; `prints`, each kept row with its thing's id, whether it has its
// picture, and its share of coming up. `window.vrPokerShop.printPicture(row)` gives the px of a kept row's target.
// The fields are the shapes named `shop.print.field.N`; a still "with the fields left out" gives them no layer
// for that still. The renderer's counts are `renderer.info`, reached through the scene's own onBeforeRender. Each
// still is the view "eyes" at 320 by 180: these rows read counts, shares and whether px are the same, and no px
// is asked to be any colour.
//
// NOT ON NOTHING: every still is of the tick asked for; the world of each snap's frame holds that snap's row and
// its print's thing; the second page's night holds no print at all; the row's own lens's draw is not all one
// colour.
//
// TWO FILES SINCE THE LEAD'S B5491 (1) (Dec 9, 2026). With the picture built this file alone took 10 m 11 s, 503 s
// of it the film tier's (MEASURED 4:43 to 4:53 PM MT; a film still draws the scene 16 times, about 17 s). The film
// tier's P8 (the night with no snap), P11 (the fresh page), P12 (the lamp out) and its four stills with the fields
// left out (so its P6 and its P9 and P14, which lay each still against its pair) are in
// tests/shop.printpicture.film-nights.test.ts, in the project `nights`. The rough tier keeps every row here; the
// film tier keeps "not on nothing", P1, P13, P7 and P2 here. The rows are written once, in
// tests/shop.printpicture.rows.ts; each keeps its words.
import { printPictureRows } from "./shop.printpicture.rows";
import { printSpreadRows } from "./shop.printspread.rows";

printPictureRows("rough", "whole");
printPictureRows("film", "page");
// The lens's draw spread over frames (the lead's B5656, B5672; P16.1 to P16.8), written once in tests/shop.printspread.rows.ts.
printSpreadRows("rough");
printSpreadRows("film");
