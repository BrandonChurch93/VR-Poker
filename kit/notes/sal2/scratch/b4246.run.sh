#!/bin/bash
# run.sh '<FORMS json>' [tiers] [eyes] [pic]
cd /home/user/workspace/vr
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men FORMS="$1" TIERS="${2:-rough,film}" EYES="${3:-}" PIC="${4:-}" npx vitest run tests/zz.wingbench.test.ts --project unit 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -a "over face\|FORM\|WORST\|side \|depth:\|Error\|error\|✓\|×" | cut -c1-${CUT:-400}
