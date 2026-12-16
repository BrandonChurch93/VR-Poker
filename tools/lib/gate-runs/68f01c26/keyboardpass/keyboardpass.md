# The page by keyboard only, commit 53c67ccb9

`node tools/keyboardpass.mjs` on Dec 15, 2026, 12:26 PM MT; this tree at 53c67ccb9, its dist as `npm run -s build` left it (Dec 15, 2026, 12:18 PM MT) and served from this machine: not the live address. Keys pressed, in order: Tab, Tab, Tab, Tab, Tab, Tab, Tab, Tab, Tab, Tab, Enter, Tab, Tab, Tab, Tab, Escape, Tab, Space, Tab, Tab, Tab, Tab, Tab, Enter, Shift+Tab, Shift+Tab, Enter, KeyW, KeyH, KeyL held. No mouse was used.

- PASS: every control reached: Tab reached all 3 controls of the first view (sit, how-open, credits-open) and 3 inside the two cards
- PASS: every control worked: Enter opened how-open and Escape closed it; Space opened credits-open and Enter on its Close closed it; Enter on "Sit down" seated the player; in the seat W, then H opened the help and L held left the table (left); the page shows "Sit down" again with the focus on it; no mouse was used
- PASS: each has an accessible name: sit: "Sit down at the table and start the night"; how-open: "How to play"; credits-open: "Credits"; how-to close: "Close"; how-to: "How to play"; credits-box close: "Close"
- PASS: each shows focus: 6 controls, each with a solid outline when the keyboard is on it (3px)
- PASS: no surface pure black or pure white: none in the first view, the card how-to, the card credits-box, the seated page: every colour of every shown part of the page was read (the game's own picture is not a page surface and is not read)
- PASS: no em dash or exclamation point in `src/copy.ts`: none in the 169 texts of src/copy.ts, and no em dash in the file

**Keyboard pass: PASS, 6 lines.**

Stills: out/work/qa68f/keyboardpass/keyboard.first.png, out/work/qa68f/keyboardpass/keyboard.how-to.png, out/work/qa68f/keyboardpass/keyboard.credits-box.png, out/work/qa68f/keyboardpass/keyboard.seated.png, out/work/qa68f/keyboardpass/keyboard.help.png, out/work/qa68f/keyboardpass/keyboard.left.png.
