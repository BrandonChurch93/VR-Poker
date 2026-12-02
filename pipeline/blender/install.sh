#!/usr/bin/env bash
# Installs Blender (official Linux x64 release build) into the git-ignored
# folder .tools/blender/ of this clone. No window system, no sudo.
#
#   pipeline/blender/install.sh            install the pinned version (idempotent)
#   BLENDER_VERSION=5.2.5 pipeline/blender/install.sh    another version
#   pipeline/blender/install.sh --bpy      skip the release build; use the bpy wheel
#
# Order of sources: download.blender.org first (the official site), then the
# mirrors blender.org lists. The archive is checked against a SHA-256 before
# it is unpacked: the pinned one for the pinned version, otherwise the
# `blender-<version>.sha256` file published beside the archive.
# If the release build cannot start here, the script falls back to the `bpy`
# wheel from PyPI in a virtual environment under .tools/bpy-venv/ and writes a
# small `.tools/blender/blender` wrapper that accepts the same
# `--background --python <file> -- <args>` / `--python-expr` calls.
set -euo pipefail

# --- what to install -------------------------------------------------------
PINNED_VERSION="5.3.0"
# SHA-256 of blender-5.3.0-linux-x64.tar.xz. MEASURED Dec 1, 2026 (MT): the same
# value in blender-5.3.0.sha256 on four mirrors (ocf.berkeley.edu,
# clarkson.edu, nluug.nl, rwth-aachen.de); the archive size on all four
# (406,944,100 bytes) equals the size in download.blender.org's own listing.
PINNED_SHA256="dacb8264197a3f7fda6001285a5a506fc97ee943881261c2c3bd63c882f22e05"

VERSION="${BLENDER_VERSION:-$PINNED_VERSION}"
SERIES="${VERSION%.*}"                       # 5.3.0 -> 5.3
ARCHIVE="blender-${VERSION}-linux-x64.tar.xz"
SUMFILE="blender-${VERSION}.sha256"

SOURCES=(
  "https://download.blender.org/release"
  "https://mirrors.ocf.berkeley.edu/blender/release"
  "https://mirror.clarkson.edu/blender/release"
  "https://ftp.nluug.nl/pub/graphics/blender/release"
  "https://ftp.halifax.rwth-aachen.de/blender/release"
)

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
TOOLS="${TOOLS_DIR:-$ROOT/.tools}"          # TOOLS_DIR is for testing the script elsewhere
DEST="$TOOLS/blender"
CACHE="$TOOLS/cache"
BIN="$DEST/blender"

say() { printf '[install] %s\n' "$*"; }
die() { printf '[install] FAILED: %s\n' "$*" >&2; exit 1; }

runs_ok() {   # does the installed Blender start with no window and report $VERSION?
  [ -x "$BIN" ] || return 1
  local got
  got="$("$BIN" --background --python-expr 'import bpy; print("BLENDER_VERSION_IS", bpy.app.version_string)' 2>/dev/null \
        | sed -n 's/^BLENDER_VERSION_IS //p' | head -1)" || return 1
  [ -n "$got" ] || return 1
  case "$got" in "$VERSION"*) return 0 ;; *) [ "${1:-}" = any ] && return 0 || return 1 ;; esac
}

report() {
  say "Blender at: $BIN"
  "$BIN" --background --python-expr 'import bpy, sys; print("[install] version:", bpy.app.version_string, "| build", bpy.app.build_hash.decode(), "| python", sys.version.split()[0])' 2>/dev/null | grep '^\[install\]'
  if [ -f "$DEST/INSTALLED.txt" ]; then sed 's/^/[install] /' "$DEST/INSTALLED.txt"; fi
}

install_bpy_wheel() {
  # Fallback: Blender as a Python module. The wheel needs the exact Python
  # minor version it was built for, so `uv` (or python -m venv) picks it.
  say "falling back to the bpy wheel from PyPI"
  local venv="$TOOLS/bpy-venv"
  rm -rf "$DEST"                             # a release build that cannot start is no use; make room for the wrapper
  mkdir -p "$TOOLS" "$DEST"
  local ok=0
  if command -v uv >/dev/null 2>&1; then
    for py in 3.13 3.11 3.12 3.10; do
      rm -rf "$venv"
      if uv venv --quiet --python "$py" "$venv" 2>/dev/null \
         && uv pip install --quiet --python "$venv/bin/python" "bpy==${VERSION}" 2>/dev/null; then ok=1; break; fi
      if uv pip install --quiet --python "$venv/bin/python" bpy 2>/dev/null; then ok=1; break; fi
    done
  else
    python3 -m venv "$venv" && "$venv/bin/pip" install --quiet bpy && ok=1
  fi
  [ "$ok" = 1 ] || die "the bpy wheel could not be installed either"
  cat > "$BIN" <<'WRAP'
#!/usr/bin/env bash
# Wrapper so the bpy wheel answers like the release build for the calls this
# repo makes: [--background] [--factory-startup] --python <file> [-- args] | --python-expr <code>
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PY="$HERE/../bpy-venv/bin/python"
script=""; expr=""; rest=()
while [ $# -gt 0 ]; do
  case "$1" in
    --background|-b|--factory-startup) shift ;;
    --python|-P) script="$2"; shift 2 ;;
    --python-expr) expr="$2"; shift 2 ;;
    --) rest=("$@"); break ;;
    *) shift ;;
  esac
done
if [ -n "$expr" ]; then exec "$PY" -c "$expr" "${rest[@]}"; fi
exec "$PY" "$script" "${rest[@]}"
WRAP
  chmod +x "$BIN"
  printf 'route: bpy wheel (PyPI) in .tools/bpy-venv\n' > "$DEST/INSTALLED.txt"
  runs_ok any || die "the bpy wheel was installed but does not start"
}

# --- already there? --------------------------------------------------------
if [ "${1:-}" = "--bpy" ]; then install_bpy_wheel; report; exit 0; fi
if runs_ok; then say "already installed, nothing to do"; report; exit 0; fi

case "$(uname -s)-$(uname -m)" in
  Linux-x86_64) ;;
  *) say "no official linux-x64 build for $(uname -s)-$(uname -m)"; install_bpy_wheel; report; exit 0 ;;
esac

mkdir -p "$CACHE"
T0=$(date +%s.%N)

fetch() {   # fetch <relative path> <output file>; tries each source in order
  local rel="$1" out="$2" src
  for src in "${SOURCES[@]}"; do
    if curl -fSL --retry 2 --connect-timeout 20 -o "$out.part" "$src/$rel" 2>"$out.err"; then
      mv "$out.part" "$out"; rm -f "$out.err"; FETCHED_FROM="$src"; return 0
    fi
    say "  not from $src ($(tail -1 "$out.err" 2>/dev/null | tr -d '\r'))"
    rm -f "$out.part"
  done
  rm -f "$out.err"; return 1
}

# --- the checksum to hold the archive to -----------------------------------
if [ "$VERSION" = "$PINNED_VERSION" ]; then
  WANT="$PINNED_SHA256"; WANT_FROM="pinned in install.sh"
else
  fetch "Blender${SERIES}/${SUMFILE}" "$CACHE/$SUMFILE" || die "no $SUMFILE on any source"
  WANT="$(awk -v f="$ARCHIVE" '$2==f {print $1}' "$CACHE/$SUMFILE")"
  WANT_FROM="$FETCHED_FROM/Blender${SERIES}/${SUMFILE}"
  [ -n "$WANT" ] || die "$SUMFILE has no line for $ARCHIVE"
fi

sha_of() { sha256sum "$1" | awk '{print $1}'; }

# --- download (kept in .tools/cache so a second run does not fetch again) ---
if [ -f "$CACHE/$ARCHIVE" ] && [ "$(sha_of "$CACHE/$ARCHIVE")" = "$WANT" ]; then
  say "archive already in cache, checksum OK"
  FETCHED_FROM="cache"
else
  say "downloading $ARCHIVE"
  fetch "Blender${SERIES}/${ARCHIVE}" "$CACHE/$ARCHIVE" || die "could not download $ARCHIVE from any source"
  say "downloaded from $FETCHED_FROM"
fi
T1=$(date +%s.%N)
GOT="$(sha_of "$CACHE/$ARCHIVE")"
[ "$GOT" = "$WANT" ] || { rm -f "$CACHE/$ARCHIVE"; die "checksum mismatch: got $GOT, want $WANT ($WANT_FROM). Archive deleted."; }
say "sha256 OK: $GOT ($WANT_FROM)"
DL_BYTES=$(stat -c %s "$CACHE/$ARCHIVE")
T2=$(date +%s.%N)

# --- unpack -----------------------------------------------------------------
say "unpacking into $DEST"
rm -rf "$DEST.new"; mkdir -p "$DEST.new"
tar -xJf "$CACHE/$ARCHIVE" -C "$DEST.new" --strip-components=1
rm -rf "$DEST"; mv "$DEST.new" "$DEST"
T3=$(date +%s.%N)
UNPACKED_BYTES=$(du -sb "$DEST" | awk '{print $1}')

# --- system libraries --------------------------------------------------------
MISSING="$(ldd "$BIN" 2>/dev/null | awk '/not found/ {print $1}' | sort -u | tr '\n' ' ')"
if [ -n "$MISSING" ]; then say "system libraries not found: $MISSING"; else say "system libraries: none missing (ldd)"; fi

{
  printf 'route: official release build\n'
  printf 'version: %s\n' "$VERSION"
  printf 'archive: %s\n' "$ARCHIVE"
  printf 'from: %s\n' "$FETCHED_FROM"
  printf 'sha256: %s (%s)\n' "$GOT" "$WANT_FROM"
  printf 'download bytes: %s\n' "$DL_BYTES"
  printf 'unpacked bytes: %s\n' "$UNPACKED_BYTES"
  printf 'seconds: download %.1f, checksum %.1f, unpack %.1f, total %.1f\n' \
    "$(echo "$T1 - $T0" | bc -l)" "$(echo "$T2 - $T1" | bc -l)" "$(echo "$T3 - $T2" | bc -l)" "$(echo "$T3 - $T0" | bc -l)"
  printf 'missing system libraries (ldd): %s\n' "${MISSING:-none}"
} > "$DEST/INSTALLED.txt"

# --- does it start? ----------------------------------------------------------
if runs_ok; then
  report
  say "to free $(( DL_BYTES / 1000000 )) MB: rm -rf $CACHE"
  exit 0
fi

say "the release build does not start on this machine:"
"$BIN" --background --python-expr 'import bpy' 2>&1 | tail -5 | sed 's/^/[install]   /' || true
install_bpy_wheel
report
