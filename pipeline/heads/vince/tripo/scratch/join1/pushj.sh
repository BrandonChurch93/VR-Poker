# pushj.sh -- the push helper of the scratch trial "join 1" (join1_words.txt), pushl.sh of the read "lip 11" with the names changed. One file a commit, laid under
# pipeline/heads/vince/tripo/scratch/join1/ on scratch/vince_head_second-join1, cut from the tip 85a2bb58 at its first commit.
# The approved check runs first; if it prints a line, no commit is made. The index lies in /dev/shm. Read all it prints.
# use: pushj <file> <name under join1/> "<subject>"
pushj () {
    O=$(git status --short references/approved); echo "approved status: [$O]"
    ( cd references/approved && sha256sum -c MANIFEST.sha256 ) | awk '{print $NF}' | sort | uniq -c
    [ -z "$O" ] || return 1
    B=refs/heads/scratch/vince_head_second-join1; PAR=$(git rev-parse -q --verify $B || echo 85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7)
    export GIT_INDEX_FILE=/dev/shm/join1.index; git read-tree $PAR
    h=$(git hash-object -w "$1"); git update-index --add --cacheinfo 100644,$h,pipeline/heads/vince/tripo/scratch/join1/$2
    TR=$(git write-tree); CM=$(printf '%s\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$3" | git commit-tree $TR -p $PAR)
    git update-ref $B $CM; unset GIT_INDEX_FILE
    git push -q origin $B:$B 2> /dev/null; echo "parent $PAR | commit $CM | blob $h"; git ls-remote origin $B
}
