# B7863 3: "The laugh ranges stand on boxes laid by your look: say so beside each." Appends ONE bracket after each block of a paper of mine
# (not MAILS_SENT.md: a mail stays as sent) that states a laugh range. Old words kept. Usage: python3 -B b7863_beside.py <time> [write]
import re, sys, glob, textwrap
T = sys.argv[1]; write = len(sys.argv) > 2 and sys.argv[2] == "write"
PAT = [r"1\.027\d? to 1\.093\d?", r"0\.962\d? to 1\.195\d?", r"0\.893\d? to 1\.06[56]\d?", r"1\.014?5 to 1\.04[67]\d?", r"laugh 1\.0641 1\.0273 1\.0934", r"1\.0273 1\.0934"]
SPLIT = re.compile(r"^(\d+\. Added|- Tally|#)")
MSG = f"[B7863 3, added {T} MT Dec 14: every LAUGH range here stands on boxes laid by MY LOOK (four marks by my look on the copy; W3 of B7847_4_2), so said beside each.]"
tot = 0
for p in sorted(glob.glob("*.md")):
    if p == "MAILS_SENT.md": continue
    L = open(p).read().split("\n"); out = []; i = 0; n = 0; where = []
    head = ""
    while i < len(L):
        if L[i].strip() == "": out.append(L[i]); i += 1; continue
        j = i + 1
        while j < len(L) and L[j].strip() != "" and not SPLIT.match(L[j]): j += 1
        blk = L[i:j]; txt = re.sub(r"\s+", " ", " ".join(blk)); out.extend(blk)
        if blk[0].startswith("## "): head = blk[0]
        if any(re.search(q, txt) for q in PAT) and "B7863 3, added" not in txt and "verbatim" not in head.lower():  # a ruling of the lead's is not bracketed
            ind = re.match(r"\s*", blk[-1]).group(0)
            if blk[-1].lstrip().startswith("|"): out.append(""); ind = ""
            out.extend(ind + w for w in textwrap.wrap(MSG, 74 - len(ind))); n += 1; where.append(i + 1)
        i = j
    if n:
        tot += n; print(n, p[:70], where)
        if write: open(p, "w").write("\n".join(out))
print("total", tot)
