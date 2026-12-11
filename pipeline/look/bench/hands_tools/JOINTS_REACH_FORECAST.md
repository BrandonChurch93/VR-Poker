# Which hands test files feed a hand WITH joints. FORECAST, 06:25 MT Dec 11, before the word search

Search to come: tests/hands.*.test.ts and tests/hands.*.browser.test.ts at the standing ad2d9f1e, for the words
trackedHand, trackedHands, jointsOf, jointsFromXR, "joints:" with a value that is not null, and playHand with
tracked: true. No run. FORECAST: 11 to 13 files of the 98 (the 11 that name the tracked source, read at 6:04,
and up to 2 more that feed joints without naming it); the other 85 to 87 give `joints: null` or no joints and
would not be touched BY FILE by a line bound to a hand with joints.
