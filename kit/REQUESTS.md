# Requests between the two teams

A team that needs a change in the other team's folders writes it here. The lead passes it on (`kit/shared/quality-bar.md`, rule 48; folders in `kit/05-ARCHITECTURE.md`, Folders). Neither team edits the other's folders.

How a row is written: a number, the date and time in Mountain Time, who asks, whose folder, what is needed in one or two lines, why, and the state: open, done (with the commit) or declined (with the reason).

1. Dec 2, 2026, 3:38 AM MT. Asks: the room's owner (`agent/scenes-room`). Whose folder: `src/scenes/table/` (the table's owner).
   What: `ROOM` in `src/scenes/table/layout.ts` (now x0 -2, x1 2, z0 -2.3, z1 2.1, ceiling 2.6, "until the room unit gives the room's own") should read the room's shell from `src/scenes/room/layout.ts` (`shell`): xLeft -1.3, xRight 2.5, zBack -2.0, zOutside 2.0, ceiling 2.6.
   Why: the room was placed again under the fitted V1 (MEASURED: its left wall meets the back wall at x -1.26, 0.7 m nearer the table than the stand-in says), and the code that reads the stand-in `ROOM` works with walls that are not where the room's are. State: open.
