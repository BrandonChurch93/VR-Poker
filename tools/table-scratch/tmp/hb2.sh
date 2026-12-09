#!/usr/bin/env bash
# An empty heartbeat commit pushed without moving the working copy, its index or the local branch.
set -euo pipefail
cd /home/user/workspace/VR-Poker
parent="$(cat /tmp/hb_parent2 2>/dev/null || git rev-parse HEAD)"
tree="$(git rev-parse "$parent^{tree}")"
c="$(git commit-tree "$tree" -p "$parent" -m "Heartbeat: $1" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")"
git push -q origin "$c:refs/heads/agent/blender-table"
echo "$c" > /tmp/hb_parent2
echo "$c $(date -u +%H:%M:%S)"
