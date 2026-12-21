# B15987 · Loose things — final result remains red

The [first stock run](https://github.com/BrandonChurch93/VR-Poker/tree/4e16e1e68b6ac3db4953ae78105699840d324ce4/tests/B15987) on K passed 9/11 in 44.828 s. The two subsequent starts below exhaust this effort. No fourth start. All times are Dec 21, 2026 MT.

## Diagnostic #2

Clean K [099d9cb764aa6362d695fb55b127674687781539](https://github.com/BrandonChurch93/VR-Poker/commit/099d9cb764aa6362d695fb55b127674687781539), 01:46:44–01:47:02, 18.030 s (30/60 s), exit 1. Only the named collision/rest assertion ran; 10 tests filtered out. [Supervision and SHA-256](diagnostic/launch.log) · [full console](diagnostic/console.log).

The first 20 reported problems were 18 successive poses of stack.You.11 on its return path inside kegs.right.1 (1315–1332), peanut.6 resting 0.0003 m above support (4439), and stack.You.2 resting 0.0059 m above support (5696). Most categories stop reporting at 20, so this was not necessarily exhaustive.

## Final stock run #3

Clean [afebed0a61c2b1494d50849cb36f95677c0ddec5](https://github.com/BrandonChurch93/VR-Poker/commit/afebed0a61c2b1494d50849cb36f95677c0ddec5), direct K child, tree f118b792eb29d3598e440515c43c6006ad489f91. The only changes were in table stack-lift, things and index. The lift considers low room boxes on the route; after cleanup, sleepers near changes are checked for lost support. No change to the test, limits or input script.

01:48:15–01:49:01, 45.365 s (60/120 s), exit 1. One complete file with verbose and JSON reporters. [Guards, command and hashes](final/launch.log) · [full console](final/console.log) · [raw JSON](final/loose.vitest.json) · [official namedLine results](final/namedLine.json).

10/11 tests passed. The 3,000-tick cache comparison, repeated end state and 52 unique cards passed. The keg and peanut entries no longer appeared. The sole remaining error at tests/table.sim.test.ts:152 was "tick 5696: stack.You.2 rests 0.0059 m off what is under it at -0.126,0.749,-0.007". Its previous support and the reason the change was missed are not identified in these reports. Two of the three gate lines passed; the no-penetration/no-unsupported-rest line is still failed. The run does not establish general clearance or speed bounds outside these fixtures.
