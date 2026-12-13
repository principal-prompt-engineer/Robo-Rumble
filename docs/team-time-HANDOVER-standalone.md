# Team Time: handover

State of the project at the end of this session. Read this first, then `GAME-DESIGN.md` (the design rules and the ten games).

## 1. What it is
A cooperative same-screen game collection for young siblings (about 4, 6 and 8). **Ten games**, each with 3 jobs ("roles"), one stick + ONE big button per player, no scores, nothing can be lost. Roles are **drawn at random every time a game starts**. **3 to 6 players**: with fewer than 3 humans, helper robots fill the seats; with 4 to 6 players the jobs are doubled up evenly (never more than 2 per job).
Single self-contained HTML file `dist/team-time.html` (about 1.1 MB: the robot sprite sheet is embedded, everything else is drawn in code). No server, no dependencies. Characters are the Robo Rumble robots (recoloured per player).

## 2. Build, run, test
| Task | Command |
|---|---|
| Build | `node tools/build.js` (joins `src/js/*.js` in name order + css + robot sheet into `dist/team-time.html`; syntax-checks first) |
| Play-test every game with helper robots only (fast-forwards 240 s) | `node tools/test.js` (or `node tools/test.js 3 4` for some games; `PLAYERS=6 node tools/test.js` for 6 robots) |
| Keyboard, mocked gamepad, menu, 4th player | `node tools/test-input.js` |
| Roles random in all games, doubled up evenly with 4 to 6 players | `node tools/test-roles.js` |
Tests need Playwright (`npm i playwright && npx playwright install chromium`). **Last known state:** all ten games complete with 3, 4 and 6 helper robots; input test 17 checks ok; roles test ok; 60 random cities check ok (see `GAME-DESIGN.md`). Run all three after ANY change: every bug found this session (see section 8) was a deadlock that only a full play-through showed.

## 3. Code map (`src/js`, concatenated in file-name order)
| File | Role |
|---|---|
| `00-engine.js` | canvas 1280 x 720 (scaled by CSS), `COLORS`/`CNAMES` (6), drawing helpers (`txt`, `rr`, `rrect`, `glow`, `star`, `shade`, `mix`), particles (`fx`, `burst`, `confetti`, `popText`), synth sound (`sfx`), input (`KEYMAP` 3 keyboard sets, gamepads, `readDevice(id)`), speech bubbles (`say`, `drawSay`), `Icons` |
| `10-robot.js` | robot sprite sheet recolour (`robotSheet`), `drawBot(p,x,feetY,height,pose,face,opts)`, hats, `drawTag`, `drawBucket` |
| `15-kit.js` | **shared game kit**: `newRoles(n)` (random, doubled up), `handOver(p,ok,reach,icon)` (two-way hand-over), `roleMates`/`nearestRole`/`rankOf`, `botKit(p,dt)` (helper-robot controls: `goto`, `press`, `hold`), `hudPanel`, `winOverlay`, `tipBar`, `winNow`/`winTick`, scenery helpers |
| `20-city.js` | procedural city (`genCity(seed)`), nav grid + `navPath` (BFS) for robots, all building/tree/car/hydrant drawing |
| `30-fire.js` .. `66-boat.js` | the ten games (one file each; `30` Fire Brigade, `40` Tower, `50` Garden, `60` Cats, `61` Bakery, `62` Ducks, `63` Bridge, `64` Space, `65` Treasure, `66` Boat) |
| `90-main.js` | menu (join, pick, start), `startGame(i,humans,total)`, main loop, `window.__coop` test hook |
Other: `src/index.html`, `src/styles.css`, `tools/`, `art/robot.png` (the only art file).

## 4. The game contract
A game is a plain object: `{id, name, blurb, color, init(), update(dt), draw(), bot(p,dt), progress(), thumb(x,y,w,h,t), role(p)}` and is listed in `GAMES` (`90-main.js`).
- `players` (global array, 3 to 6): `{i, dev, bot, color, x, y, vx, vy, face, item, say, in:{mx,my,act,pressed}}`. `in.act` = button held, `in.pressed` = fresh press this frame. Humans get `in` from `readDevice(dev)`; helper robots get it from `game.bot(p,dt)`.
- `init()` must call `this.roles=newRoles()` (random roles for `players.length` players). **Never assume one player per role**: use `players.filter(...)`, `nearestRole(this,p,r)`, `rankOf(this,p)`; a job can be held by two players.
- Win: `winNow(this)` then `winTick(this,dt)` in `update`; set `this.done=true` to return to the menu.
- Every game must stay **completable by helper robots alone** (that is the automated test) and **forgiving for children** (no failure state, a wrong press gives a bubble hint).

## 5. Key design decisions (so you do not undo them by accident)
1. **One stick + one button.** Everything (take, give, pour, place, plant) is the same button. Hand-overs work whether the giver or the receiver presses (`handOver`).
2. **Interdependence is enforced by rules, not by hope**: only one job can do each thing; items only move along a chain (`ok(giver,receiver)`).
3. **Roles are random, and doubled up for 4 to 6 players** (`newRoles`): 3 players one each; 4 to 6 spread evenly. Shared effort is designed in (Boat: half the rowers = half the push; Treasure: two Strong push harder; Bridge/Duckling: any holder counts).
4. **Deadlock guards** are part of the rules: swap hand-overs (Space), the nest gate opens for anyone leaving (Ducks), a duplicate ingredient can be put back (Bakery), the finale needs everyone (Tower).
5. **Helper robots use the same rules as humans** (they press the same button); they steer with `goto` or the city nav grid. They are deliberately a bit slow and polite.
6. **Everything is drawn in code**, characters are original (cats, ducks, robots). No audio files: synth beeps.
7. Buildings in the city are individually addressable objects (`FireGame.city.byId['B07']`) with `fire` and `damage` state, ready for spreading and effects.

## 6. Numbers to tune (first guesses, never tested with children)
Top of each game file: speeds (`*_SPD`), reach distances (hand-over 92 to 96 px, pour 64 px, hold ranges 100 to 112 px), hold durations (pump 4 presses, scrub 2.2 s, dry 2 s, bake 1.7 s, hammer 1.1 s, fix 1.5 s, clear rock 1.3 s), fire growth (40 s), goals (8 fires, 8 floors, 6 beds, 6 cats, 6 villagers, 5 ducklings, 10 planks, 6 repairs).

## 7. Known limitations and risks
- **Never played by children.** Tested by helper robots, simulated keyboard and a mocked gamepad only. Real gamepads, touch and the feel of two simultaneous holds (Bridge, Duckling gate, Tower flag) are unverified.
- No touch support; clicking a card starts for the keyboard player only. Max 6 players; keyboards give 3 sets (more players need gamepads).
- Layout is fixed 16:9 (letterboxed); text is small on phones. Name tags overlap when players crowd.
- Random layouts (Lighthouse Boat rocks, Fire Brigade city) were run many times but a rare bad layout could exist.
- Helper robots are not smart: Lighthouse Boat uses a "stuck, try a detour" rule and wall avoidance; Treasure Push clearer follows the beach route.

## 8. Lessons from this session (read before changing a game)
Every game was broken at least once by a situation a child could also create. Examples: bots stalled because a stand point was blocked (Fire); a spot off-screen made a finale impossible (Tower); Bear trapped inside the nest (Ducks); both neighbours held what the other needed (Space); two bakers held duplicates (Bakery); a Clearer walked into the water's edge (Treasure); a boat pinned on the screen edge (Boat). **Rule: after any change run `test.js` for all games with 3, 4 and 6 players, then `test-input.js` and `test-roles.js`.**

## 9. How to add a game
1. New file `NN-name.js` (number between 30 and 89) with a game object as in section 4; copy a small one (`64-space.js` for hand-over relays, `50-garden.js` for free-flying roles).
2. Add it to the `GAMES` list in `90-main.js` (the menu grid handles up to 10 cards in two rows of 5; more needs paging).
3. Use `newRoles()`, `handOver`, `botKit`, `hudPanel`, `tipBar`, `winOverlay`; give it a `thumb`; make the helper robots able to finish it; run the tests; add it to `GAME-DESIGN.md`.

## 10. Roadmap
Touch controls; music and richer sound; per-player difficulty (hold times, reach); paging menu for more than 10 games; more games (ideas at the end of `GAME-DESIGN.md`); integration into Robo Rumble (see `PROMPT-integrate-team-time-into-robo-jam.md`).
