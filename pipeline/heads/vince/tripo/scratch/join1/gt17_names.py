# gt17_names.py <file.py> ... -- the check of names granted by the lead's B7444 (4); its words in gt17_words.txt, pushed before this
# file existed. It parses each file and runs none of it. Every name READ anywhere is set against the names BOUND anywhere in the file
# and python's own. COARSER THAN pyflakes: a name bound in one function and read in another passes; attributes and keys are not seen.
# use: bash /dev/shm/fold2_sheet/fold2_capped.sh /dev/shm/join1/gt17_names.py <file.py>      (bound 5 s)
import sys, os, ast, builtins, signal, time
sys.dont_write_bytecode = True
t0 = time.time()
def stopb(sig, frm):
    print("STOPPED AT THE BOUND of 5 s"); sys.stdout.flush(); os._exit(124)
signal.signal(signal.SIGALRM, stopb); signal.alarm(5)
for p in sys.argv[1:]:
    tr = ast.parse(open(p).read(), p); bound = set(dir(builtins)) | {"__file__", "__name__"}; own = set(); read = {}
    for n in ast.walk(tr):
        if isinstance(n, ast.Name):
            if isinstance(n.ctx, ast.Load): read.setdefault(n.id, n.lineno)
            else: own.add(n.id)
        elif isinstance(n, (ast.FunctionDef, ast.ClassDef)): own.add(n.name)
        elif isinstance(n, ast.arg): own.add(n.arg)
        elif isinstance(n, ast.alias): own.add((n.asname or n.name).split(".")[0])
        elif isinstance(n, ast.ExceptHandler) and n.name: own.add(n.name)
    miss = sorted((l, k) for k, l in read.items() if k not in bound and k not in own)
    print("%s: names read %d, names bound in the file %d; names read and bound NOWHERE: %d%s" % (p, len(read), len(own), len(miss), "".join("\n   line %d: %s" % m for m in miss)))
signal.alarm(0); print("ended in %.2f s (the bound 5 s); nothing written, nothing of the file run" % (time.time() - t0))
