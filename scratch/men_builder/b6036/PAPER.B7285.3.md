# PAPER.B7285.3 — the men's builder: one correction to RUN.B7285.2 (ebcf7a12), which is not rewritten

Clock read 6:10:15 PM MT, Dec 12, 2026 (taken from the clock by the script that wrote this line).

C17. Every commit date in RUN.B7285.2 is in UTC, not Mountain Time: the table's column headed "date MT" and the two dates under B7285 (4). I took them from git with the machine's clock zone, which is UTC, and wrote MT over them. In Mountain Time, read again from git with the zone set: 4d0dd6e2 is Dec 8, 1:21 AM MT (the paper says 8:21 AM); 7ca88c0a is Dec 8, 7:06 AM MT (the paper says 2:06 PM); every row of the table is 7 hours earlier than printed (row 1, 8feaa4b8: Dec 9, 6:14 PM MT; row 48, 0743e0b4: Dec 10, 1:55 PM MT). No hash, count, name or order in the paper changes.
