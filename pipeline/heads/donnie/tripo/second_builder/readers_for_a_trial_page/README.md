# Readers for a trial page (second builder, B5926 (2))

The rows' readers lid_edge.py and lid_edge_lamp_left_out.py refuse a
still drawn with changed files. A trial page of B5926 (2) is my own
page with one page file taken as it stands on the tip, so its stills
are drawn with a changed file by design. The two copies here differ
from the rows' readers in two lines alone: the refusal is replaced by
a line that keeps what differed, and the report gains `readerIs` and
`stillsFilesThatDifferFromTheirCommit`. lid_page_rows.py is copied
unchanged so that it runs the copies beside it; it is run with
--cards alone. Their numbers are reads of trial pages, not rows'
records. The rows' readers are unchanged.
- lid_page_rows_blink_of_a_trial_page.py: lid_page_rows.py with the blink part's guard (a still drawn with changed files) replaced by a print of what differed; the counting is not changed (job 1118).
