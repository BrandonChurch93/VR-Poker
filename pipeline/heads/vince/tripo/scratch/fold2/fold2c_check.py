# fold2c_check.py <file.py>... -- compiles each file in memory (writes nothing, runs none of it) and, where pyflakes is there, prints its lines.
import sys, ast
sys.dont_write_bytecode = True
for p in sys.argv[1:]:
    src = open(p).read(); ast.parse(src, p); compile(src, p, "exec"); print("%s: %d lines, compiles" % (p, src.count("\n")))
    try:
        from pyflakes.api import check; from pyflakes.reporter import Reporter
        print("   pyflakes lines: %d" % check(src, p, Reporter(sys.stdout, sys.stdout)))
    except ImportError: print("   pyflakes is not on this machine: names NOT checked")
