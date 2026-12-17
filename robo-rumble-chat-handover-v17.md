# Robo Rumble chat handover v17 (replaces v13)

## Where we are
Single-file party game, now **v17**. Read the repo's `handover.md` (section 26 is the latest; layout and art notes are in earlier sections).

## Done since v14
All twelve items from the play-test list are addressed (handover.md section 26).

## Check these (not yet looked at on screen or played by people)
- All the new graphics and animations.
- Dig for Treasure: can the youngest child (4) manage "press until the light is on the star"?
- Jungle Jump: is 8 stages the right length? The new stages have no thorns.
- Carnival: moving drawn rides replaced the painted pictures; keep, or get new animated-friendly art?
- Moon Mission: "ascent from the moon" was taken to mean the blast-off step.

## Still open from before
Lobby pictures for Pizza Party and Moon Garden; difficulty testing with children, gamepads and touch; fourth job for the nine three-job games; lobby option A+; name and sprite check before any public release (reverse-image and name search).

## Working agreements
Decide and document rather than ask; run tests after every change; versioned files (next is v18). Name is Robo Rumble; `APP_ID` stays `'roboJam'`.

## Rebuild
Unzip `robo-rumble-project-v17.zip` to `robo-rumble/` (Node 22). `node tools/build.js --test` expects 112 / 150 / 273. Browser test: `NODE_PATH=/opt/npm-tools/node_modules node tools/test-team-browser.js` (run it separately; together with the unit tests it can exceed the 300 s command limit). `art_src/` is only in the v1 zip.

## First message for the next chat
"Attach robo-rumble-project-v17.zip and robo-rumble-chat-handover-v17.md. Read the handover, unzip, run the tests, confirm they pass before changing anything. Next build is v18. Today's goal: ________."
