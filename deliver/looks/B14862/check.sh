     1	#!/usr/bin/env bash
     2	# Invoke from the root of a clean detached tree, passing a fresh log name,
     3	# expected seconds and the exact command. B14862_OUT is outside every tree.
     4	set -euo pipefail
     5	export TZ=America/Boise NO_COLOR=1 VRPOKER_AGENT=sal_input_referee
     6	: "${B14862_OUT:?}" "${VRPOKER_REFERENCE_COPY:?}" "${EXPECTED_TREE:?}"
     7	name=$1; estimate=$2; shift 2
     8	log="$B14862_OUT/$name.log"
     9	[[ "$name" =~ ^[a-zA-Z0-9._-]+$ && ! -e "$log" && "$estimate" =~ ^[0-9]+$ ]]
    10	check() {
    11	  test "$(git rev-parse HEAD^{tree})" = "$EXPECTED_TREE"
    12	  test -z "$(git status --porcelain)"
    13	  echo "CLEAN $1"
    14	}
    15	{
    16	  date -Iseconds
    17	  git rev-parse HEAD HEAD^{tree}
    18	  check before
    19	  df -B1 .
    20	  test "$(df -B1 --output=avail . | tail -1)" -ge 5368709120
    21	  echo "Estimate $estimate seconds, cutoff $((2*estimate)) seconds"
    22	  printf '%q ' "$@"; echo
    23	  started=$SECONDS
    24	  rc=0
    25	  timeout -k 10 "$((2*estimate))" "$@" || rc=$?
    26	  echo "exit=$rc elapsed=$((SECONDS-started))s"
    27	  date -Iseconds
    28	  check after
    29	  exit "$rc"
    30	} 2>&1 | tee "$log"
    31
