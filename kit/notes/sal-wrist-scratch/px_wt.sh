cd /home/user/workspace/VR-Poker
node /tmp/zz/px_still.mjs wtafter 29356 2 1280x720 rough,film > /tmp/m374.after.log 2>&1; echo "EXIT=$?" >> /tmp/m374.after.log
git checkout -q f2cd33c9 -- src/scenes/sal/built/wrist.ts
node /tmp/zz/px_still.mjs wtbefore 29356 2 1280x720 rough,film > /tmp/m374.before.log 2>&1; echo "EXIT=$?" >> /tmp/m374.before.log
git checkout -q HEAD -- src/scenes/sal/built/wrist.ts
touch /tmp/m374.done
