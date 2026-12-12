# WORDS_b7086.md: B7086, by file first: the watch read of C8's own print; rows and forecast before the reader

Written 10:26 AM MT, Dec 12. Root 1971 MB free. By file, no page, no start, ONE run, 60 s at most. Nothing placed, offered
or laid; no src line changed. C11's start is HELD until this is read (Report 468 says so to the lead).

My miss, said: RESULT_b7079.md and Report 467 say I know of no by-file step that reads the depth before the head's
draw. C8's pushed print holds one: the watch read (w6[0].watchRead.out), the stored depth at the 4 samples of px
(497, 527) before and after every draw of the frame. I have read its shape alone: 116 reads, 58 draws, 146 things
named, the head is thing 102; an entry carries the samples that changed and, where any changed, 4 depths. I have not
read its numbers for the head or for any thing but the first entry (the cleared buffer, depth 1 at 4 of 4).

The reader wread_b7086.py walks the 116 entries in their order and keeps the depth at each sample. For each draw
after which a sample changed it prints the thing (path, type, material), the samples, the depth before and after in
metres. The watch read holds px (497, 527) alone; px (528, 556) is not read by it.

| row | forecast | what the outcome names |
|---|---|---|
| (W0) | exit 0 in under 60 s; root the same | |
| (W1) | the block is whole: 116 entries, calls 116, reads 116, errors none, GL errors 0, state not put back 0, hooks back; its px is (497, 552) y up, the still's (497, 527); its 4 places are the page's table; its depths after the last draw are C8's depth read's at that px, the same hi 4 of 4 | the watch read and the depth read saw the same frame |
| (W2) | at s2 the depth 1.107732 m was there BEFORE the head's draw: a draw of a thing that is not the head set it, and the head's draw did not change s2. About 6 in 10 | HELD: the depth was there already; the print names the thing whose draw set it and what else is drawn before the head at this px. FELL: not there before and there after: the head's own draw put it; which face and at which place in that draw stays NOT READ |
| (W3) | at s1, s3 and s4 the head's own draw set the stored depth, 3 of 3 | |

If (W2) holds, the reader's list of the draws before the head's that changed a sample at this px is the by-file
answer B7086 asks for. No cause of the px's colour is named from depth alone: which thing's colour the resolve took
at s2 stays NOT READ by this reader.
