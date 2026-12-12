# pushsheet.sh -- pushj.sh of the trial "join 1" with the branch and the folder changed: ONE sheet PNG alone in a commit under
# sheets/vince_head_second/ on my branch sheets/vince_head_second (rule (g)). The approved check runs first; if it prints a line, no commit
# is made. The parent is the branch's local head, which must be the remote's head as ls-remote reads it, or nothing is done.
# use: pushsheet <file> <name under sheets/vince_head_second/> "<subject>"
pushsheet () {
    O=$(git status --short references/approved); echo "approved status: [$O]"
    ( cd references/approved && sha256sum -c MANIFEST.sha256 ) | awk '{print $NF}' | sort | uniq -c
    [ -z "$O" ] || return 1
    B=refs/heads/sheets/vince_head_second; PAR=$(git rev-parse -q --verify $B); REM=$(git ls-remote origin $B | cut -f1)
    [ -n "$PAR" ] && [ "$PAR" = "$REM" ] || { echo "STOP: local head [$PAR] is not the remote's [$REM]"; return 1; }
    export GIT_INDEX_FILE=/dev/shm/join1.sheet.index; git read-tree $PAR
    h=$(git hash-object -w "$1"); git update-index --add --cacheinfo 100644,$h,sheets/vince_head_second/$2
    TR=$(git write-tree); CM=$(printf '%s\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$3" | git commit-tree $TR -p $PAR)
    git update-ref $B $CM; unset GIT_INDEX_FILE
    git push -q origin $B:$B 2> /dev/null; echo "parent $PAR | commit $CM | blob $h | files changed against the parent: $(git diff-tree -r --name-only $PAR $CM | tr '\n' ' ')"; git ls-remote origin $B
}
