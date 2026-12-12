#!/usr/bin/env python3
# c127.py <file on disk> <regex> <context lines> <print limit> [<from line> <to line>]  -- B6607 (3)(a): a read of one file, by regex.
# Prints the lines that match (marked *) with their numbers and the context asked, cut at 230 letters. Reads only; writes no file.
# The print limit caps the lines; the count of lines left out is printed.
import sys, re
path, rx, ctx, lim = sys.argv[1], re.compile(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
lo = int(sys.argv[5]) if len(sys.argv) > 5 else 1
hi = int(sys.argv[6]) if len(sys.argv) > 6 else 10 ** 9
L = open(path, errors='replace').read().split('\n')
hit = [k for k in range(len(L)) if lo <= k + 1 <= hi and rx.search(L[k])]
show = sorted(set(j for k in hit for j in range(max(0, k - ctx), min(len(L), k + ctx + 1))))
print('%s: %d lines; %d match the regex; %d lines to print; limit %d' % (path, len(L), len(hit), len(show), lim))
prev = None
for n, j in enumerate(show[:lim]):
    if prev is not None and j != prev + 1: print('   ..')
    print('%s%4d: %s' % ('*' if j in hit else ' ', j + 1, L[j][:230])); prev = j
print('lines left out: %d' % max(0, len(show) - lim))
