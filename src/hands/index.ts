// The player's hands (kit/03-METHOD.md, The hands; kit/05-ARCHITECTURE.md). What the rest of the
// build takes from here:
//   handsSystem(port)   slot "hands": the clay hands, what each holds, the grips, the knock, the watch
//   movesSystem(port)   slot "moves": the poker moves read from what the things and the hands did
//   four sources of the same Inputs: trackedHands, controllerHands, mouseHands, scriptedHands
//   playerHands         the made-up player's decisions as a script for the scripted hands
//   mouseKeys           the keys of the mouse hands, for the page's How to play
// `port` is the table as the hands meet it (./port.ts). Until src/scenes/table is fitted, the fake
// table of ./fake-table.ts stands behind it.
export { handsSystem, keepOut, moreOf, type HandsSystem, type TableRail } from "./system";
export { movesSystem } from "./moves";
export type { TablePort, ThingShape, TableLayout, PlayerCard, PastTheLine, Solid } from "./port";
export { scriptedHands, type ScriptedHands, type ScriptStep, type ScriptedOptions } from "./sources/scripted";
export { trackedHands, trackedHand, jointsFromXR, headFromXR } from "./sources/tracked";
export { controllerHands, controllerHand } from "./sources/controllers";
export { mouseHands, mouseKeys, TURNS, type MouseHands, type MouseEvent, type MouseDo } from "./sources/mouse";
export { playerHands, scriptFor, type PlayerHands, type PlayerHandsOptions } from "./player-script";
export { fakeTable, type FakeTable } from "./fake-table";
export { handsBench, clearances, skinDepth, thumbFromSeat, underFelt, type Bench } from "./bench";
export { handsTuning } from "./tuning";
export { HAND, JOINT, handPoints, jointsOf } from "./skeleton";
export { captureClayHandRest, isRoughHand, poseClayHand, showClayWatch, disposeClayHandRig, CLAY_FINGERS, type ClayHandRig } from "./clay-pose";
export { WATCH_SEAT, watchSeat, watchButton, pageWatchDrawn } from "./watch-seat";
export { SLEEVE, SLEEVE_STRAIGHT, armAim, armAimDrawn, armEnd, elbowFor, elbowOf, shoulderFor, shoulderOf, sidewaysBend, sleeveAim, sleeveAimDrawn, sleeveBrought, sleeveEnd, type ArmAim, type ArmPose } from "./sleeve";
export * from "./table-port";
export * from "./watch";
export { BOUND, REACH, boundLean, leanFor, rideShare, shoulderPull, stretchFor } from "./reach";
