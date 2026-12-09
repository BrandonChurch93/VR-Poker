// src/faces: THE FACE PLAYER. Read src/faces/CONTRACT.md first.
// This file has no three.js in it, so a test, a tool or a system can use it without a browser.
// The head itself (three.js) is `./head`, the head on a man's body (three.js) is `./body`, the viewer is `./viewer`.
export * from "./types";
export { faceAt, turnAt, blinkFace, reaimFaceEyes, type FaceTurn } from "./face";
export { lineAt } from "./line";
export { readPerformance, valuesAt, curveAt, closedAt, moodAt, lookMarkedAt, FORMAT_VERSION } from "./performance";
export { pickSteps, digitsOf, framesOfDigits, shownFrame, phaseOf, stepCount, stepSpan } from "./step";
export { liveOf, LIVE_KEYS, HEAD_NUMBERS_STATED, EYE_LATERAL_TURN_BY_MAN, manSeed, blinkStarts, blinkTicks, blinkShape, blinkAt, lookBlinkStart, dartAt, lookAtTick, lookFromNow, turnTo, eyeShapes, listenAt, breathAt, accentAt, laughEnvelope } from "./live";
export { MEN, PARTS, OWN_THING, ownShapes, isMouthShape, isEyeLook, emptyShapes, rideOf, rideMOf, headNumbersOf, shippedHeadUrl, seatEyeInHead, type SeatEyeCell, type SeatEyeInHead } from "./names";
export { restOf } from "./rest";
export { readLaughSound, laughSoundAt, levelAt, isWordlessLaughHeard, wordlessLaughAt, useWordlessStarts, wordlessStartOf, WORDLESS_LAUGH_WORDS, LAUGH_TAIL_EASE_SECONDS, LAUGH_HOLD_SILENCE_SECONDS, type LaughSound, type LaughSoundSample, type WordlessStart } from "./laugh-sound";
