#!/bin/bash
cd /home/user/workspace/vr
npx tsc --noEmit; echo "TSC EXIT $?"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar.browser.test.ts --project browser; echo "EXIT $?"
