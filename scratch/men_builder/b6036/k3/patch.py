# B6189 (2), (3): comments alone in four source files and one test. Every replaced text must be found exactly once.
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a[:80], s.count(a))
        s = s.replace(a, b)
    open(path, "w").write(s)

def walk(ind, who, rest_a, rest_b):
    # the old four lines at `pacedTo` and the new ones
    old = (f"{ind}// widens on the step (`lookPaced`). A {who} keeps no memory, so the turn of the step before is walked: from the\n"
           + rest_a)
    new = (f"{ind}// widens on the step (`lookPaced`). The turn of the step before is the one a walk gives: from the\n"
           + rest_b)
    return old, new

KEPT_OLD = ('''{i}// THE WALK KEPT (a trial; the lead's B6137 (3), Dec 11, 2026; src/scenes/men/walkkept.ts says what, why and what
{i}// the key holds). "Nothing is kept" above stays true of the numbers and is no longer true of the work: what
{i}// this walk stood at after each walked step is kept under a key of all the walked steps read, and a walk with
{i}// the same key starts after the furthest kept step. Step `upTo` itself is never kept and never taken.
''')
KEPT_NEW = ('''{i}// THE WALK KEPT (a trial; the lead's B6137 (3), Dec 11, 2026; src/scenes/men/walkkept.ts says what, why and what
{i}// the key holds): what this walk stood at after each walked step is kept under a key of all the walked steps
{i}// read, and a walk with the same key starts after the furthest kept step. Step `upTo` itself is never kept and
{i}// never taken.
''')
MEM = ('''{i}// WHAT IS KEPT (the lead's B6189 (3), Dec 11, 2026: "The comment is reworded ... to say what is true"). The NUMBERS
{i}// this gives are those of a walk that keeps nothing. The WORK is kept: what a walk stood at after each walked step
{i}// stays in this man's store of walks after this returns (`walkKept`, below), and is taken up again only under
{i}// the key of all the walked steps read. {held}
''')

for path, i, tail in (
    ("src/scenes/vince/built/man.ts", "      ", "own pose, tick, bound and taking-off"),
    ("src/scenes/donnie/built/man.ts", "    ", "own pose, tick and taking-off"),
):
    old, new = walk(i, "drawing",
        f"{i}// first step of the pace (the action's first; the join's first after a way) each step is posed and read on its\n"
        f"{i}// {tail} with its own pace, and the paced turn handed to the next. Nothing is kept\n"
        f"{i}// when this returns. The turn before of the pace is read once for each kind of step in the walk (`befores`, a\n",
        f"{i}// first step of the pace (the action's first; the join's first after a way) each step is posed and read on its\n"
        f"{i}// {tail} with its own pace, and the paced turn handed to the next.\n"
        + MEM.format(i=i, held="For the drawers no row of the suite holds that; the trial's sums do (WORDS.B6170.md).")
        + f"{i}// The turn before of the pace is read once for each kind of step in the walk (`befores`, a\n")
    edit(path, [(old, new), (KEPT_OLD.format(i=i + "  "), KEPT_NEW.format(i=i + "  "))])

i = "    "
old, new = walk(i, "face",
    f"{i}// first step of the pace (the action's first; the join's first after a way) each step is read on its own pose,\n"
    f"{i}// tick, bound and taking-off with its own pace, and the paced turn handed to the next. Nothing is kept when\n"
    f"{i}// this returns. The turn before of the pace is read once for each kind of step in the walk (`befores`, a local).\n",
    f"{i}// first step of the pace (the action's first; the join's first after a way) each step is read on its own pose,\n"
    f"{i}// tick, bound and taking-off with its own pace, and the paced turn handed to the next.\n"
    + MEM.format(i=i, held="Held by tests/men.walkempty.test.ts: a whole night's answers the same with the store emptied before each asking.")
    + f"{i}// The turn before of the pace is read once for each kind of step in the walk (`befores`, a local).\n")
edit("src/scenes/men/headsum.ts", [
    (old, new),
    (KEPT_OLD.format(i="      "), KEPT_NEW.format(i="      ")),
    ("  // THE WALK KEPT (a trial; the lead's B6137 (3); ./walkkept.ts): this man's store of walks. With it this sum holds\n"
     "  // memory between calls where it held none; what a kept step stood at is given only under the key of all it read.\n",
     "  // THE WALK KEPT (a trial; the lead's B6137 (3); ./walkkept.ts): this man's store of walks. With it this sum holds\n"
     "  // memory between calls where it held none; what a kept step stood at is given only under the key of all it read.\n"
     "  // The lead's B6189 (3): \"the reader may hold memory between calls only if a row proves the same answers with the\n"
     "  // memory emptied before each call over a whole night's askings\": tests/men.walkempty.test.ts is that row.\n"),
])
edit("src/scenes/men/walkkept.ts", [
    ("//     WHERE THE TURN READS IT (`walkShareKey` below; the second trial, B6170), stepped or smooth, which reach is on him, which files of his lines the reader is handed, where his root\n//     stands, the config;\n",
     "//     WHERE THE TURN READS IT (`walkShareKey` below; the second trial, B6170), stepped or smooth, which reach is on\n//     him, which files of his lines the reader is handed, where his root stands, the config;\n"),
    ("// NOT IN THE KEY, and so NOT KNOWN to be safe:",
     "// WHAT HOLDS THE KEY, beside the reading (the lead's B6189 (3), Dec 11, 2026): tests/men.walkempty.test.ts, for the\n"
     "// reader the game calls (src/scenes/men/headsum.ts): every answer of a whole night the same with the stores of walks\n"
     "// emptied before each asking; the four fields of his slice stay out of the key on the strength of that row, and it\n"
     "// stays in the suite. tests/men.walkshare.test.ts, for the body's share. The drawers' stores (the men's\n"
     "// built/man.ts) have no row of their own; the trials' sums of whole nights are their measure.\n"
     "//\n"
     "// NOT IN THE KEY, and so NOT KNOWN to be safe:"),
])
edit("tests/men.walkshare.test.ts", [
    ("// Ticks are stepped; nothing waits on wall time.\n",
     "// A CORRECTNESS ROW: no pace bar leans on it (the lead's B6189 (2), Dec 11, 2026). Its first row has its own clock\n"
     "// of 120 s, for that row alone (it read 15.4 s); the clock says nothing of what a drawing costs.\n"
     "// Ticks are stepped; nothing waits on wall time.\n"),
])
print("patched")
