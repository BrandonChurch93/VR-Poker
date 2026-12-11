# B6029 (4): the three lines compare with a room of 1e-9 in the bar's own unit; nothing else is changed.
def sub(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, a, s.count(a))
        s = s.replace(a, b)
    open(path, "w").write(s)
sub("tests/men.lookbound.test.ts", [(
"    expect(Math.max(...steps) * 20).toBeLessThanOrEqual(3.0);\n",
"    // The bar stays 3.0 degrees (B2120 (3)). The line reads it with a room of 1e-9 degrees (the lead's B6029 (4), Dec 10,\n"
"    // 2026, scratch): a step is the difference of two running sums of the share, and a list entry of 0.15 exactly\n"
"    // reads 0.15000000000000002 so, times 20 3.0000000000000004 (MEASURED 8:33 PM MT on f4ddf42f).\n"
"    expect(Math.max(...steps) * 20, \"the share's largest step on the minus side times 20, in degrees: the bar is 3.0, read with a room of 1e-9 degrees (B6029 (4))\").toBeLessThanOrEqual(3.0 + 1e-9);\n",
)])
sub("tests/men.sip.test.ts", [(
"    expect(most).toBeLessThanOrEqual(0.15);\n    expect(most * 20).toBeLessThanOrEqual(3.0);\n",
"    // The bar stays 0.15 of the share and 3.0 degrees (B2120 (3)). The two lines read it with a room of 1e-9 in the\n"
"    // bar's own unit (the lead's B6029 (4), Dec 10, 2026, scratch): a step is the difference of two running sums of\n"
"    // the share, and a list entry of 0.15 exactly reads 0.15000000000000002 so, times 20 3.0000000000000004 (MEASURED\n"
"    // 8:33 PM MT on f4ddf42f). The line on the shoulders' drawn steps below keeps its 3.0 with no room.\n"
"    expect(most, \"the largest step of the share on the minus side: the bar is 0.15, read with a room of 1e-9 of the share (B6029 (4))\").toBeLessThanOrEqual(0.15 + 1e-9);\n"
"    expect(most * 20, \"the largest step of the share on the minus side times 20, in degrees: the bar is 3.0, read with a room of 1e-9 degrees (B6029 (4))\").toBeLessThanOrEqual(3.0 + 1e-9);\n",
)])
print("edited")
