# B3599: the files of /tmp/look made since 2b2573c6 go under pipeline/sound/scratch/look by their own path.
# No test file and no src file: a .ts goes as .ts.txt. Logs over 200 kB stay on the machine (set.log, tools.log).
cd /home/user/workspace/VR-Poker
S=pipeline/sound/scratch/look/mend
mkdir -p $S/b3616 $S/b3628
for f in /tmp/look/mend/b3616/* /tmp/look/mend/b3628/*; do
  b=$(basename "$f"); d=$S/$(basename "$(dirname "$f")")
  [ -f "$f" ] || continue
  case "$b" in
    *.wav) cp "$f" "$d/$b" ;;                                   # the two cuts of B3628 (2), under 600 kB each
    *.ts) cp "$f" "$d/$b.txt" ;;
    set.log|tools.log) grep -E "Test Files|Tests  |Duration|Start at|✗|×|FAIL|Unhandled" "$f" > "$d/$b.summary.txt" ;;
    *.exit|*.done|*.dirty) cp "$f" "$d/$b.txt" ;;
    *) [ "$(stat -c %s "$f")" -lt 300000 ] && cp "$f" "$d/$b" ;;
  esac
done
ls -la $S/b3616 $S/b3628 | awk '{print $5, $9}'
