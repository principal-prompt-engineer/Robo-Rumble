# Robo Rumble: handover

State of the project at the end of this session. Read this first, then `README.md` (user-facing) and `skills/` (the template documentation, unchanged).

## 1. What it is
A same-screen party game in the spirit of *Buzz! Junior: Robo Jam*: up to four robots (humans and CPUs) play short minigames; rank points over a series crown the **Robot of the Month**. Everything (code, art, names) is original; only the idea is borrowed.

- Single self-contained HTML file: `dist/robo-rumble.html` (about 1.1 MB, the robot sprite sheet is embedded). No server, no dependencies.
- Built on the user's **game-template-starter** (lobby, join/ready, per-player difficulty with Adaptive, split screen, settings, pause, results, saved profiles, key rebinding, gamepads, touch). The template was updated once mid-session (new "None" option for player marks, shared settings renderer, HUD name handling); that update is merged.
- 17 minigames: 6 **buzzer** games (one stage per robot) and 11 **shared-screen arena** games (one arena for everybody).

## 2. Build, run, test
| Task | Command |
|---|---|
| Build (needs Node) | `node tools/build.js` (also `run_build.bat` / `run_build.sh`; `tools/build.ps1` is a no-Node fallback, which skips tests) |
| Build + tests | `npm test` (= `node tools/build.js --test`) |
| Rebuild the sprite guide / prompts / spec | `python3 tools/make_sprite_guides.py` |
| Rebuild the art brief | `python3 tools/make_art_brief.py` |
| Rebuild `art/` and the atlas from `art_src/` | `python3 tools/build_art.py` |
| Re-capture the level pictures (needs Playwright) | `node tools/make_level_images.js bolt surge ...` then `python3 tools/make_level_images.py` |
| Clean raw AI rows (JPEG, baked checkerboard) | `python3 tools/clean_ai_rows.py <raw> <clean>` (Pillow, numpy, scipy) |
| Assemble the sprite sheet | `python3 tools/assemble_sprites.py <clean folder>` (Pillow) |

Last known state: **shell.js 150 ok, robo-jam.js 97 ok, team.js 146 ok, 0 failed.** The build refuses to produce output if tests fail. The build also syntax-checks and embeds `art/robot_master_red.png` as `EMBEDDED_ART.robot` if present.

## 3. Code map (`src/js`, concatenated in file-name order into one script)
| File | Role |
|---|---|
| `00-core.js` | constants (`MAX_SLOTS`/`MAX_PLAYERS` = 4, `COLORS` has 8), `THEME`, `NO_INPUT`, `CFG` defaults (series 5, 3 CPUs, screen `vertical`, map `off`) |
| `10-levels-profiles.js` | `LEVELS` (Tiny/Easy/Normal/Pro/Adaptive) with fields `win slow pen aid`, `prm(c)`, Adaptive (`ADAPT`), saved profiles |
| `20-world.js` | round state `G` (no scrolling world), `buildWorld` (calls the mode's `plan`) |
| **`28-minigames.js`** | **all 17 games** plus shared helpers and `GAME_DEF` defaults |
| **`30-modes.js`** | wraps games as shell modes (`mkMode`), the pools (Boot Camp / Buzzer Rush / Arena Bash), series playlists |
| `40-audio-devices.js` | keyboard / gamepad / touch input, **buzzer edges** (`edges`, `getInput`, `flushEdges`), beep audio |
| `50-lobby-settings.js` | lobby, settings, pause, navigation (results screen ignores input for 0.9 s so mashing does not skip it) |
| `60-play.js` | `startRound`, `update` (fixed 1/60 s step), `finishRound` (results, series points, profile stats) |
| `70-layout-maps.js` | `layoutPanes` (one pane per robot, or ONE pane for a shared game), optional standings bars |
| `77-art-atlas.js` / `78-art.js` | generated cell rectangles / the art helpers (`artAt`, `artCell`, `artChip` ...), see section 6 |
| `76-robot.js` | the robot: sprite sheet path (hue-shifted per player) and the code-drawn fallback `procRobot`, `POSE_FRAMES` |
| `80-draw.js` | stages, HUD, shared HUD, lobby backdrop, results screen, menus |
| `90-main.js` | main loop and start-up (keep start-up calls last) |

Other: `src/index.html` (includes the touch BUZZ button `#tB`), `src/styles.css`, `tools/tests/` (`_harness.js` is a fake-DOM harness, `shell.js` generic shell checks, `robo-jam.js` game rules).

## 4. Key design decisions (so you do not undo them by accident)
1. **Buzzer input model.** Each player has a big red button (`ok`) and four coloured buttons (`l r u d`). `getInput(dev)` returns `{mx,my,ok,l,r,u,d}`: `mx,my` are held; the rest are **fresh-press counts since the last read** (edges, consumed on read). Edges are flushed at countdown and round start. Gamepad face buttons map by position (bottom=down, right, left, top=up) and any face or shoulder button is also `ok`. Keyboard auto-repeat is ignored.
2. **The shell never knows the rules.** A game is a plain object (see the comment at the top of `28-minigames.js`): `id name blurb lens plan init step ai draw` plus optional `banner status rank resultText bestOf progress maxProgress barEnd isOver cap bestHigh`. `mkMode` wraps it in the shell's hook contract. Do not add game logic to the shell files.
3. **Fairness.** `plan(R,v)` builds a seeded schedule shared by every robot (same targets, same patterns), so a round is replayable and CPUs and humans face the same thing.
4. **Difficulty rows are generic knobs** (`win` = window/reach size, `slow` = target speed, `pen` = penalty, `aid` = power per press) and each game interprets them. **Adaptive** always lerps Normal to Tiny by `c.assist` (0..1) from the gap to the leader, using `progress(c)` in "distance" units where **100 = one point** (`SCORE_UNIT`). Adaptive never alters which presses register, only how they are treated. CPUs always use Normal.
5. **Buzzer games** draw per-robot stages inside a box `b` (`draw(c,b)`). **Arena games** set `shared:true`, implement `world(dt)` (runs once per tick, after `touch` stored each robot's input in `c.g.in`) and `drawShared(b)`. The arena is a fixed **1600 x 900 world** scaled by `arenaView`. `layoutPanes` returns a single pane (`shared:true`) for them and standings bars are disabled.
6. **No elimination.** Arena rounds are timed and robots respawn or come back, so nobody sits out (kid-friendly). Goal Bash is the one exception: a robot with 0 lives only loses its goal and keeps playing.
7. **Series points** go to every robot including CPUs (`series.pts`, by colour index): 1st gets n, last gets 1. The final results screen shows "Robot of the Month". `series.totals` (humans only) is the template's own count; keep both.
8. **Boot Camp playlists**: `poolPick` shuffles the pool once per series (`bcOrder`), every game once before any repeat. Pools: all 17, buzzer 6, arena 11.
9. **Teams** (`TUG`, `RELAY`): `c.team = index % 2`, even vs odd, teammates share `c.score`, tie-broken by individual contribution in each game's `rank`. 3 players = 2 v 1 with a boost for the lone robot.
10. **Pose names are shared** between the sprite sheet and the code-drawn robot (`POSE_FRAMES` in `76-robot.js` and the `switch` in `procRobot`). Add a pose in both places or the sprite path falls back to `idle`.
11. **Player colours.** The sheet is drawn in red only; the game shifts every pixel within 18 degrees of hue 356 (saturation above 0.45) to the player's hue, cached per colour. Red must appear only on the head cap, ear bolts, antenna ball and torso shell. Props, floors, UI and effects must not use red or orange.
12. **Tests use Boot Camp's randomness carefully.** `shell.js` sets `CFG.mode` to Bolt Bash at the start so stage counts are predictable.

## 5. The games
Buzzer: **Bolt Bash** (whack-a-mole, 4 holes), **Power Surge** (mash), **Rocket Dash** (alternate left/right race), **Stamp Press** (timing bar), **Copy Circuit** (Simon), **Cargo Catch** (5 lanes).
Arena: **Bumper Bots**, **Paint Panic**, **Battery Rush**, **Goal Bash**, **Hot Bolt**, **Laser Lockdown**, **Tug of Bots** (teams), **Crown Chase**, **Ice Rink Slide**, **Rocket Relay** (teams), **Mine Sweep**. One-line rules are in `README.md`.

Modes (lobby "Game" row): Boot Camp (buzzer + arena mixed), Buzzer Rush, Arena Bash, then each game alone. Rounds row (1/3/5) is the number of games in a series; Length row (Short/Normal/Long) indexes each game's three `lens`.

## 6. Sprites and art
- **Robot sheet:** `art/robot_master_red.png` (unchanged): 1024 x 1152 = 8 x 9 frames of 128 x 128, recoloured per player in code (`76-robot.js`). Frame names live in `tools/make_sprite_guides.py` (`ROWS`).
- **All 43 art assets are in and wired.** Raw pictures are in `art_src/` (round 1 as cleaned JPEGs, rounds 2 and 3 as transparent PNGs in `art_src/final/`). **`python3 tools/build_art.py`** (Pillow, numpy, scipy, opencv) turns them into the small game-ready files in `art/` (backgrounds as JPEG, everything else as palette PNG, about 1.2 MB in all) and writes **`src/js/77-art-atlas.js`** (`ART_ATLAS`: the cell rectangles `[x,y,w,h]` of every sheet). `node tools/build.js` embeds every file listed in `ART_KEYS` (also in `tools/build.ps1`) as `EMBEDDED_ART[key]`. The built game is about 2.7 MB.
- **`78-art.js` is the runtime layer.** `loadArt()` (called in `90-main.js`) loads the images; `artOK(key)`, `artCover`, `artCell`, `artAt(key,cell,cx,cy,h,opt)`, `artNine` (9-slice), `artChip` (hue-shifts the chip's cyan cap to the player colour, like the robot), `artBadge` (white badge multiplied by the player colour) and `fitTxt`. **Every helper returns false while its picture is missing, and every call site keeps the old code-drawn version as the fallback**, so the game works with any subset of the art (tests run that way).
- **Where each picture is used:** backgrounds `bg_title` (lobby), `bg_station` (every stage and arena backdrop, through `drawBackdrop`), `bg_podium` (final results; plain rounds use `bg_station` darker); `logo` (lobby); `ui_chip` (HUD, `playerLines`), `ui_timer` (shared HUD), `ui_panel` (the how-to-play card), `ui_badges` (every player mark, in `drawBadge`), `ui_buzzer` (`bigButton`), `ui_pads` (`drawPad`); floors `floor_metal` (default arena floor, `arenaFloor`), `floor_ice`, `floor_goal`, `floor_platform` (Bumper Bots, scales with the shrinking platform); props `prop_gremlins/hole/mallet` (Bolt Bash), `prop_battery` (Power Surge tube and slime), `prop_rocket_scenery` (Rocket Dash: planet, moon, satellite, finish arch), `prop_stamp` (stamp and crate), `prop_parts` and `prop_cargo` (Cargo Catch), `prop_ball`, `prop_bomb` (4 fuse frames), `prop_laser` (hub), `prop_crate_tug`, `prop_crown`, `prop_pillar`, `prop_cell`, `prop_checkpoint`, `prop_baton`, `prop_battery_small`, `tile_crater` (Mine Sweep blast), `fx_confetti` (final results).
- **Embedded but not used yet:** `prop_junk`, `prop_mine`, `tile_floor`, `ui_button`, `fx_burst` (the game still draws its own particles), the `prop_stamp` gauge cell, and `ui_panel` anywhere except the how-to card. Paint Panic and Mine Sweep keep their code-drawn tile grids on top of `bg_station`.
- **Level pictures (new):** every mode has a 480 x 270 picture `art/lvl_<mode id>.jpg` (20 in all, about 400 KB): the 17 minigames are real captures of the running game (taken 10 s into a round with 4 robots by `tools/make_level_images.js`, resized by `tools/make_level_images.py`) and `lvl_bootcamp`, `lvl_buzzer`, `lvl_arena` are 2 x 2 collages of games of that kind. The lobby shows the picture of the chosen mode **above the Game selector** (`drawLevelPic` in `80-draw.js`, fades for 0.25 s when the choice changes). When a picture is shown (`picOn`) the logo, tagline and option rows are drawn a little smaller so the player tiles still fit; on short screens (`VH<640`) the picture is skipped. If a picture is missing the lobby looks as before. The pictures go stale if a game's look changes: re-run the two capture tools.
- **Colour rule still holds:** red appears only on the robot and the buzzer; the chip tint and badge multiply are what make props player-coloured.
- **To change or add a picture:** put the source in `art_src/`, add it to `tools/build_art.py` (and to `ART_KEYS` in both build scripts), run `build_art.py`, then call it from the draw code with an `artAt(...)||fallback` pattern. Sheets with several items use cells in left-to-right order (`ART_ATLAS`). `prop_rocket_scenery` cells are set by hand in `build_art.py`.
- **Art brief:** `sprites/robo-jam-art-brief.md` is v2 (the 17 prompts of the last round; round 1 prompts are in `tools/make_art_brief_v1.py.bak`). Nothing is outstanding.

## 7. Known limitations and risks
- **Not play-tested by people.** Tested by the fake-DOM tests, headless-browser screenshots and CPU-vs-CPU runs only. Real gamepads, touch and multi-player feel are unverified. Balance numbers (speeds, durations, scores) are first guesses.
- **CPU robots are simple.** Several arena games feel quiet against them (Crown Chase, Hot Bolt, Tug of Bots score low). Skill is `c.skill` (0.8 to 0.95) in each game's `ai`.
- **Max four players** (see roadmap). Goal Bash has four sides only.
- **Audio is beeps only** (`beep`). No music, no sample sfx.
- **The art is wired but only checked by screenshots.** The art layer was verified with real Chromium screenshots of every game (and fake-loaded in the tests); nobody has played with it yet. Particles are still plain circles and buzzer stages have fewer effects than arenas.
- **Two-player team games** are 1 v 1 (works, but the team mechanics are pointless); three players is 2 v 1.
- **Mine Sweep** reveals only one level around a zero tile by design (full flood fill gave one player the whole board). Start areas are mine-free.
- The harness is not a real browser: the sprite recolour path (`getImageData`) is only exercised by the headless-browser screenshots, not by `npm test`.
- Layout is tuned around 1280 x 720. Very narrow screens fall back to stacked rows; the shared HUD is tight at four players on small phones.

## 8. Roadmap (agreed with the user)
1. **Visuals (art is in)**: next steps are the unused pictures (`fx_burst` for hits, `prop_junk`, `prop_mine`, `ui_button` for menu rows), a podium scene with the robots on the steps, screen transitions, music and richer sfx, and a game-feel pass after play-testing.
2. **4+ controllers.** Steps: raise `MAX_SLOTS` and `MAX_PLAYERS`; add keyboard schemes only if wanted (pads are unlimited); check lobby join cards at 5 to 8 players; redesign Goal Bash for more than 4 goals; re-balance arena sizes. Already prepared: games use `players.length` and `ringPos`, `COLORS` has 8, Battery Rush has 8 bases, sprite recolour loops `MAX_PLAYERS`, `splitDims` handles up to 8 stages.
3. Possible extras discussed: unlockable hats/skins (needs sprite work), a board-game style Boot Camp map, team modes for more games, CPU difficulty per robot, tune AI.

## 9. How to add a minigame
1. Add an object to `28-minigames.js` before the "shared defaults" block: buzzer games implement `draw(c,b)`; arena games set `shared:true` and implement `world(dt)` and `drawShared(b)` (copy `BUMP` or `PAINT`).
2. Include in the `GAMES` array at the bottom of that file.
3. Keep `progress(c)` in "100 = one point" units so Adaptive works; honour `P.win/slow/pen/aid` somewhere.
4. Add a rule test in `tools/tests/robo-jam.js` (see the existing per-game checks, `setup`, `stand`, `setPos`, `press`, `sim`) and run `npm test`. The count assertion near the top (`GAMES.length`, `MODES.length`) must be updated.
5. Update the games table in `README.md`.

## 10. Gotchas
- `mkMode.plan` runs inside `buildWorld`, which also runs in the lobby for previews. Anything it creates must be harmless to rebuild (arena games create their state in `plan` and `init`).
- `init(c)` may set `c.score` (Goal Bash starts at 8 lives); `start()` zeroes scores first, then calls `init`.
- `touch(c,P,inp,dt)` is only called for players who have not finished and not during the 1.2 s end delay; arena `world()` is also skipped during it (`doneT`).
- Shared games need `G.parts`, `G.pops`, `G.shake` (reset in `start`) for effects; use `burst`, `popAt`, `drawFxWorld`.
- Concatenation order matters: `28-minigames.js` must stay before `30-modes.js` (the `MODES` array uses `GAMES` at load time).
- `shell.js` is the template's generic test file with small Robo Rumble edits (layout and map sections, `resAge`); when merging a newer template use a three-way merge (`git merge-file`) against the original template copy rather than overwriting.

## 11. Files delivered to the user
`robo-rumble.html` (play), `robo-jam-project.zip` (this whole project, including `art_src/` and `art/`), `handover.md`, and the cleaned art zips.

## 12. Team Time is merged: the Team up play style
The eleven cooperative Team Time games (ten from the standalone project, plus Shape Builders added afterwards) and, since then, fourteen playground (school) games in a third Play style (section 12.7) (from the standalone project, whose design rules are summarised below) are now a second way to play: **Play style = Compete** (the 20 modes as before) or **Team up** (the ten team games). One page, one lobby, one build, one controller layer.

### 12.1 What was built, and where
| Part | Where |
|---|---|
| Team Time inside ONE namespace `const TT` | `src/js/tt/*.js`, joined in name order by `tools/build.js` (spliced in as `29-teamtime.js`: after the minigames, before the modes). `tt/_host.js` is not part of the body: it is the object literal passed in as `HOST`, evaluated in Robo Rumble's scope. The wrapper is in a try/catch: if Team Time throws while loading, `TT` is `null` and the lobby has no Play style row. `tools/build.ps1` does the same (not run here: no PowerShell available). |
| `HOST` (what is shared with Robo Rumble) | the canvas context, `COLORS`, the robot sheet and recolour (`robotSheet({color})`, embedded once), `POSE_FRAMES`, the audio context (`AC`) and the Sound setting (`isMuted`). All lookups are lazy. |
| Team Time files | `tt/00-engine.js` (standalone canvas, resize, keyboard, gamepad and audio-context code REMOVED; sound goes through `HOST.ac()`; `ctx` is a `let` so the bridge can aim it at an off-screen canvas), `tt/10-robot.js` (own sheet loading removed), `15-kit`, `20-city`, `30..67` the games (unchanged apart from `tipBar`; `67-shape.js` is new, see 12.6), `tt/90-bridge.js` (**the only door**) |
| Bridge API | `TT.GAMES`, `TT.start(i,[{color,name,bot,dev}])` (>= 3 entries), `TT.update(dt,ins)` (returns true when done; `ins[k]={mx,my,act,pressed}` for humans, bots use `game.bot`), `TT.draw(x,y,w,h)` (letterboxed 16:9), `TT.drawOn(c2d,...)`, `TT.thumb(i,c2d,...)`, `TT.stop()` (releases particles and off-screen canvases), `TT.won`, `TT.active`, `TT.test` (helper-robot hooks for the tests). |
| Input | `40-audio-devices.js`: `getInput(dev)` has a new field **`act`** = the big button HELD (keyboard OK key, any pad button 0 to 7, touch BUZZ via `touch.ok`). `ok` (consumed edge count) is unchanged. `teamInput(c)` in `30-modes.js` turns it into `{mx,my,pressed:ok>0,act:act||ok>0}`. Team Time never reads keyboard or pads itself. |
| New mode kind | `30-modes.js`: `mkTeamMode(g,i)` makes `TEAM_MODES` (11, `kind:'team'`, ids `tt_<game id>`) with the full hook contract; the shell relies on `start`, `tick` (true = done) and `draw`. `MODES` is still exactly the 20 competitive modes and `mkMode` is untouched. |
| Play style | `CFG.style` ('compete' / 'team') and `CFG.tmode`; `curMode()` follows the style, `isTeam()`; `ROW.style` is the first lobby / settings Game row. Team up shows only Play style + Game (no Length, Rounds, Screen, Map, CPU players); the player tile has no Level row (cursor skips it); the tagline changes. Switching style remaps every cursor so it stays on a row that exists. |
| Round flow | `60-play.js`: `startTeamRound` (humans by slot, then helper robots to at least 3 using unused player colours 0 to 5, never white/pink: the sheet recolour only handles hues; 4 humans = 4 robots, one job shared), `teamUpdate` (pause on a missing controller), `finishTeamRound`, `stopTeam` (also called from `toLobby`). State stays `'play'` (no countdown, no results table, no series). Pause / settings are the normal Robo Rumble ones; Team Time's own Esc-to-menu is gone. The Team Time win overlay is the results screen; a button press returns to the lobby with a "well done" message. |
| Profiles | one optional counter `team` (team games won together) next to rounds/pts/wins; shown in Settings > Players when above 0. No points, no ranks. |
| Pictures | `art/lvl_tt_<id>.jpg` (480 x 270, eleven of them) from `node tools/make_team_images.js` (default: each game's menu `thumb`; `--play` takes a gameplay frame with three helper robots). Keys are in `ART_KEYS` in both build scripts. |

### 12.2 Tests (all against the integrated build)
| Test | What |
|---|---|
| `npm test` | now also runs `tools/tests/team.js` (fake-DOM harness): all eleven games WON by helper robots with 3, 4 and 6 players (240 s fast-forward each), roles random with 3 players and every job held / doubled up evenly with 4 to 6, every game draws, `TT.stop()` releases, and `TT` is the only Team Time global. The build refuses output if it fails. |
| `node tools/test-team-browser.js` | real Chromium: join with two keyboards and a mocked gamepad, Play style row, Team up hides the rows, picture loaded, all eleven games start from the lobby with 2 humans + 1 helper, arrows move robots, the held button reads as `act`, Esc / Start pause and resume, a vanished pad pauses, the win overlay and return to the lobby, Compete still starts a minigame, 50 start / leave cycles without heap growth, no console errors. Screenshots go to `shots-team/`. |
Last known state: robo-jam.js 97 ok, shell.js 150 ok, team.js 146 ok; browser test: all checks passed; build 3.5 MB.

### 12.3 Decisions I made (nobody to ask)
1. Pictures are the menu thumbs, not gameplay frames: they read far better at the lobby's ~150 px height, and match the brief. `--play` exists if you prefer frames.
2. Team up needs no per-player Level, no CPU-count row: helper robots fill to three automatically.
3. Team games keep `Math.random` (they are not replayed); no seeding.
4. State `'play'` is reused for team rounds instead of a new state, so pause / controller-missing logic works unchanged.
5. **Changed an existing test:** the check "dashing into a carrier makes them drop the batteries" failed about 1 run in 8 on the untouched baseline (a robot sometimes walked over a dropped battery). It now clears the field, stops spawns and counts dropped + carried batteries. No game rule changed.
6. `tipBar` (hint bar at the bottom of team games): the panel now grows and the text shrinks so long hints stay inside it.
7. Up to 4 humans (`MAX_SLOTS`), so 4 to 6 team players only happens if "4+ controllers" is done later; the code already supports 6 (`TT.test` runs 6).

### 12.4 Not verified (be honest with yourself)
- **Never played by children, never on real gamepads or a touch screen.** The held button and two simultaneous holds (Bridge, Duckling gate, Tower flag) are only tested with simulated keys and a mocked pad. Touch: `touch.ok` is wired but untested.
- `tools/build.ps1` Team Time splice not run (no PowerShell here).
- Sound: routed through Robo Rumble's audio context, but nobody has listened to it.
- Layout: 16:9 letterboxed; text in team games is small on phones. Name tags overlap when players crowd (Team Time limitation).
- Random layouts (Lighthouse Boat, Fire Brigade) pass many runs, but a rare bad layout could exist. Standalone Team Time numbers to tune are listed in its own handover (hold times, reach, speeds at the top of each game file).

### 12.5 Team Time design rules (summary, from its own handover)
Shared goal, no scores, nothing can be lost; each player has a job only they can do; something must change hands or be done together with the same single button; wrong presses give a hint, never a penalty; roles random every start, doubled up for 4 to 6; helper robots follow the same rules as humans and must always be able to finish every game (that is the automated test). **Rule: after any change to a team game, run `npm test` and `node tools/test-team-browser.js`; every bug in Team Time was a deadlock only a full play-through shows.** To add a team game: new `src/js/tt/NN-name.js` with a game object (`{id,name,blurb,color,init,update,draw,bot,progress,thumb,role}`, see `64-space.js` / `50-garden.js`), add it to the `GAMES` list in `tt/90-bridge.js`, add `lvl_tt_<id>` to `ART_KEYS` in both build scripts, run `make_team_images.js`, extend the counts in `tests/team.js` and `test-team-browser.js` (25 games now: 11 team + 14 playground).

### 12.6 Shape Builders (game 11, `tt/67-shape.js`)
**Idea:** a random geometric shape appears as dotted block outlines in the middle (11 shapes: square, rectangle, rounded cross, diamond, triangle, frame, H, T, arrow, crown, boot; randomly turned and mirrored). It is cut at start into 4 to 7 pieces of 2 or 3 blocks (random tiling by backtracking, at least half of them 3-block), which lie at the three edges. **Each piece is too heavy for one robot:** it lifts only when as many robots as it has blocks HOLD the button next to it (the pips above the piece show how many), and one of them must be from the crew of that edge (the star pip, the piece's colour). Roles are the three crews (left orange, right teal, top purple), random each game, doubled up with 4 to 6 players. The piece follows the average position of its holders (slower walking while carrying), clicks into its own dotted place when within 50 px (or 92 px if it is put down there), and can be put down anywhere: nothing can be lost or wedged. The dotted places are tinted in the colour of the piece that fits and have thick lines between pieces, and pulse while that piece is held. A wrong or lonely hold gives a hand bubble and a soft boop.
**Why it differs from Tower Builders / Treasure Push:** nobody walks a chain of zones and nobody pushes; the whole table must be at one piece at the same moment, and which crew a piece belongs to decides who has to be in.
**Helper robots** all work on ONE piece at a time (the fullest piece a child is holding, else the first piece that a robot's crew can start; carrying robots finish their piece). An earlier version let robots stay with "their" piece; that split the table into two groups that each waited for a helper who was at the other piece (found by the mixed-table stress test). With a child who owns a piece, robots wait politely until the child holds it, then all join.
**Tests:** helper robots alone won 18/18 (3, 4 and 6 players, 31 to 45 s). `TT.test.runMixed(i,n,humans,seconds,lateSeconds)` drives the first seats as "children" (the game's `child()` stand-in: cooperative, or standing still for `lateSeconds`): 112/112 mixed tables won, slowest 74 s; `tests/team.js` runs five of those mixes. Honest limits: the stand-in child is cooperative; real children who all go to different pieces can stall each other (the world just waits), and a piece owned only by a child's crew cannot be started by robots.
**To tune** (top of the file): `SH_CELL` 56 px, `SH_REACH` 76 (how near you must stand), `SH_LEASH` 210 (how far you can drift before you drop out), `SH_SNAP` 50 / `SH_MAGNET` 92, speeds 235 free / 170 carrying, piece counts 4 to 7 in `build()`.
**Not verified:** never played by children. Whether holding the button next to a piece is obvious to a 4-year-old, whether the star / pips read without text, and whether 3-holder pieces feel good with three real kids at once are open questions.

### 12.7 Playground: the school games (third Play style)
**Lobby:** `Play style` now has three values: **Compete**, **Team up**, **Playground** (`CFG.style` = 'compete' | 'team' | 'play'; `CFG.pmode` = which playground entry). Playground is the group the user asked for: one place on the lobby screen for all school games, with **Surprise me!** (a random school game, never the same twice in a row; picture = collage of four games with a "?") first, then the 14 games. Same lobby rules as Team up: only Play style + Game rows, no per-player Level, helper robots fill to three, picture above the selector (`lvl_tt_<id>.jpg`, 15 new ones incl. `lvl_tt_playmix`). `PLAY_MODES` (30-modes.js) are the same `mkTeamMode` objects with `kind:'team'` (= "runs the Team Time loop"), `STYLES()` (50-lobby-settings.js) lists the available styles, so the row cycles through whatever exists. Wins credit the same optional profile counter (shown as "team and playground games won").
**Code:** the games are in `src/js/tt/` with `group:'play'` (default group is 'team'): `70-play-kit.js` (shared kit: `pgStopGo` factory, `pgPlayers`, `pgNpc` for non-player robots such as the wolf, Simon, guards, `pgMusic`, ...), `71-wolf.js` (Mr Wolf, Red Light Green Light), `72-music.js` (Musical Statues, Musical Chairs, Pass the Parcel), `73-chase.js` (Tag, Stuck in the Mud, Duck Duck Goose), `74-rules.js` (Simon Says, Hopscotch, Egg and Spoon), `75-field.js` (Capture the Flag, Dodge Ball, Sardines).
**Rules for the whole group (decisions I made):** school games are usually about winners and losers; for children of 4, 6 and 8 they are all **gentle**: nobody is knocked out, a mistake is a few steps back or a moment of dizziness, the world waits, and when the goal is reached **everybody wins together** (no scores, no ranks). Where the original has a loser, I changed the goal: Tag ends when everybody has been IT once; Musical Chairs removes a chair each round and friends SHARE until the team fits on the last chairs; Duck Duck Goose ends when everybody has been the tapper; Musical Statues needs three perfect rounds; Sardines gives everybody a turn at hiding.
| Game | Goal | What the button does | Notes |
|---|---|---|---|
| Mr Wolf | all reach the den | nothing (freeze by not moving) | wolf turns away / warns (0.95 s) / looks; moving while he looks = 130 px back + 1 s dizzy |
| Red Light Green Light | all across the road | nothing | green / yellow / red; caught = back to your last flag |
| Musical Statues | 3 perfect rounds | nothing | perfect = everybody danced (moved 1.2 s+) AND froze |
| Musical Chairs | all fit on the last chair(s) | sit (next to a chair) | capacity = ceil(players/chairs); min chairs = ceil(players/3) |
| Pass the Parcel | 5 layers off | pass to the friend on your left / tear a layer when music stops | |
| Tag | everybody has been IT | nothing (touch to tag) | new IT counts to 3 first; the old IT cannot be tagged for 1.8 s |
| Stuck in the Mud | 6 stars | HOLD next to a stuck friend to free them | slow Mud Monster; if everybody is stuck they are freed after 3 s |
| Duck Duck Goose | everybody has been the tapper | tap a seated friend (1 to 3 ducks, hidden, then the GOOSE) | goose chases tapper to the star and back to the empty seat; caught = 1.6 s in the pot; auto-safe after 16 s |
| Simon Says | 8 good rounds | "press your button" command | gold bubble = do it, grey bubble = do nothing; a failed round just repeats |
| Hopscotch | all hop up and back | one press = one hop | nobody may be more than 2 hops ahead of the slowest (cooperative pacing) |
| Egg and Spoon | egg across 3 legs | HOLD to steady the wobbling egg (you walk slowly), press to pick up / hand over | roles = the three legs (random, doubled up); dropped egg returns to its leg's start |
| Capture the Flag | 3 flags home | pick up a flag | two guard dogs patrol up and down; a touch = dizzy and the flag goes back |
| Dodge Ball | 3 hits on each Ball Bot | HOLD to catch an incoming ball (slow while holding), PRESS to throw it back (auto-aimed) | hit = 1.3 s dizzy |
| Sardines | everybody hid once | hider: press at a bush; seekers: press at a bush to look | hider invisible in the bush (it rustles now and then), seekers have eyes closed for 9 s |
**Tests:** helper robots alone win all 14 with 3, 4 and 6 players (18 s to 65 s); `tests/team.js` also runs every playground game with one late child + robots and with two children + robots (`TT.test.runMixed`, the child seat uses the helper-robot policy but is treated as a person by the robots); a larger sample (14 games x 12 mixed tables) was all won. The browser test starts all 15 Playground entries from the lobby and checks the Playground rows and picture.
**Bugs found while building (so you do not repeat them):** Tag's chaser preferred players who had already been IT (sign error) and took up to 4 minutes; Shape-style "stay with my piece" robot rules deadlock mixed tables (here: robots all choose the same target); pictures in the lobby cross-fade for about a second, so a screenshot taken right after switching shows the previous picture.
**Not verified:** none of the 14 has been played by children or on real controllers/touch. Timings, speeds and radii are first guesses at the top of each game; the hardest parts for a 4-year-old are probably Simon Says' "grey bubble means do nothing" rule, Duck Duck Goose' two-step chase and Dodge Ball's catch (hold) / throw (press) pair. Sounds are the synth beeps (music is a random pentatonic tune); nobody has listened to them. Games not done: Capture the Flag with two real teams, Stuck in the Mud with several taggers, hide and seek with several hiders.

## 13. Round 4 changes (from play feedback)
**Fixes**
- **Bridge Builders:** only a finished PLANK can change hands (before, the Sawyer could give a LOG to the Engineer, who could neither saw nor drop it: a dead end). Press away from the saw to put a log back; a safety net clears a log from anyone who is not a Sawyer.
- **Fire Brigade:** never more fires than are still needed (`saved + burning <= goal`), so the last star has exactly one building burning and nothing burns when the level is won.
- **Treasure Push:** two robots pushing the same way now move the chest (before: needed power 2.7 and a tight angle); the path is 230 px wide (before 170) and the chest keeps away from the edges, so there is always room to stand BEHIND it (the old geometry jammed the chest in corners; found by the helper-robot test). White guide arrows show where to go; a gauge above the chest shows push power ("bring a friend!" when one robot pushes alone).
**Instructions**
- Every team game opens with a **start card** (name, what it is about, one line per job, "press your big button to start"; the world waits, 14 s at most). `HELP` in `tt/90-bridge.js` holds the text per game; games without it fall back to the last hint-bar text. `TT.start(i,list,{intro:true})` turns it on (the shell does; `TT.test.*` does not).
- **Pause > How to play** (`pauseView==='help'`, `drawPauseHelp`) shows the same text. Pause items are now Resume / Settings / How to play / Quit to lobby (Settings stays index 1 for the shell test).
- Lantern is explained on the Lighthouse card: aim the beam with the stick, hold for a big flash.
**Four players**
- Team up / Playground now seat **four robots** (humans first, helper robots fill; `TT.start` still accepts 3 to 6 for the tests).
- `newRoles(n,k)` takes the number of jobs. **Space Station Repair** now has 4 rooms / 4 tools (gear) with 4 or more players (3 rooms below that); tools only change hands in the direction that helps. **Sheep Round-up** and **Star Ship Crew** are new and have four jobs each (`roleCount:4`). The other nine team games still have three jobs, so the fourth player doubles one job (see section 14).
**New**
- **Sheep Round-up** (`tt/68-sheep.js`): RUNNER (fast, big scare radius), BARKER (press: bark pushes sheep away), WHISTLER (hold: sheep walk to you), GATE KEEPER (hold on the switch: the pen gate opens). Sheep flee from robots, avoid edges, and are gently drawn into the open gate. Helper robots win in about 35 s.
- **Star Ship Crew** (`tt/69-crew.js`, own idea inspired by crewed-ship games): ENGINE (hold: warp charges), GUNNER (hold: zaps bugs), SHIELD (hold: bugs bounce), MECHANIC (hold next to a smoking station). A bug that gets through breaks a random station; with fewer than four players there is no mechanic and stations mend themselves. Helper robots win in about 50 s.
- **Playlists:** Team up > **All team games**, Playground > **All school games** (index 0 / 1 of the Game row). `mkPlaylist` in `30-modes.js`, advance logic in `finishTeamRound`; "Game 3 of 13" pill top right; Pause > Quit returns to the lobby.
**Tests:** `npm test` = robo-jam 97, shell 150, team 158 (27 games: 13 team + 14 playground; role test understands 4-job games); `node tools/test-team-browser.js` all passed (start card, Pause > How to play and the playlist advancing are new checks).
## 14. Not done / open
- The other nine team games (Fire, Tower, Garden, Cats, Bakery, Ducks, Bridge, Treasure, Lighthouse, Shape) still have three jobs; a 4th real job (not a doubled one) is the next design step. Space Station is the template for it.
- Not play-tested by people (children, real pads, touch). The start card needs a press to dismiss: untested on touch.
- The "yellow circle with a green dot" symbol the user asked about could not be identified in the 13 team games: ask which game / screenshot.

## 15. Round 5 changes
- **Lobby (multiplayer-lobby skill, option A):** round options are grouped under GAME and DISPLAY headings (rows reordered: style, game, length, rounds, CPU, mode options, screen, map); a `•` follows any value that differs from its default (`def()` on the row); one-sentence description (`note`) of the selected row replaces the generic hint under the player cards; a live preview card (330 px) shows the game picture, chips (length, rounds, CPU or "one shared screen, jobs are random"), the starting grid as dots (filled in slot colours for players, hollow for CPUs, "N robots") and a screen-split diagram with a two-line caption (layout, map). The card is laid out top to bottom from measured heights (`drawPreviewCard` in `80-draw.js`), checked at 1280x720, 1024x560 and 760x640 (below 860 px wide the card is hidden and a small picture sits above the list). Header now says "N controllers active". Option A+ (picture pickers) not built: needs the user's agreement.
- **Ski Slalom** (new Compete minigame, `28-minigames.js`, buzzer-type): tap Left/Right to change one of 3 lanes, ski through flags and gold stars, dodge trees. Asks for the vertical split screen (`screen:'vertical'` on the game, honoured in `layoutPanes` and shown in the preview card). Picture `art/lvl_ski.jpg`. Games now 18 (7 buzzer + 11 arena).
- **Rocket Dash:** rivals are drawn in your lane when they come into view (ahead or just passed); an arrow at the pane edge shows where an off-screen rival is.
- **Team games:** the "hand over" bubble (two circles and a green block) is now two circles with a green arrow ("pass it to a friend"). Treasure Push: chest keeps 74 px from the sand edge and its speed is capped, so there is always room to stand behind it (160 of 160 helper-robot runs won).
- Tests: robo-jam 97, shell 150, team 158, browser all passed.
- Not done: Option A+; a real fourth job in the other nine team games; no play-test with children or real pads.

## 16. Round 6: Star Ship Crew rebuilt
- `tt/69-crew.js` is now a proper spaceship (hull, wings, engine pods with flames, cockpit canopy, interior deck with bulkheads, scrolling stars, a shield bubble). **Five stations and no fixed jobs** (4 players, so people must run between them): ENGINE (warp, somebody must always be there), TOP CANNON, LOWER CANNON (zap bugs from above / below), SHIELD (bugs from the front), PILOT (dodge the asteroid that comes every 16 to 22 s). Anybody can fix a smoking station by holding next to it. The game has no `role()` / `roles`, so the role test skips it (`team.js` now 154 checks).
- Helper robots plan jobs together (`plan()`: engine first, then asteroid, shield, cannons, repairs; humans already on a station count as covering it). Wins in about 56 s with 3 to 6 robots.
- Tests: robo-jam 97, shell 150, team 154, browser all passed.

## 17. Round 7: six new Compete games (24 minigames now: 8 buzzer + 16 arena)
All in `src/js/28-minigames.js` (before `const GAMES`), pictures `art/lvl_<id>.jpg`, art keys in `tools/build.js`.
- **Putt Putt Golf** (`golf`, shared): everybody putts at once on the same hole; stick = aim, HOLD big button = charge power, RELEASE = hit; balls pass through each other; 2/3/4 holes (4 courses), points by order sunk (first gets n), 45 s per hole cap. CPUs simulate shots (`gfSim`) and pick the best aim/power.
- **Jungle Dash** (`jungle`, own panes, vertical split): Crash-style third-person run: LEFT/RIGHT lane, big button JUMPS over crates and pits, fruit = 0.3 s off your time; race to 100/150/210 m.
- **Snake Pit** (`snake`, shared): one 32x18 board, apples, a crash costs a point and you respawn small; stick/arrows steer.
- **Frog Crossing** (`frog`, shared): hop across road and river on logs, each crossing scores; CPUs predict cars and logs.
- **Ski Jump** (`skijump`, shared, turn based): HOLD to build speed down the ramp, RELEASE in the green zone to jump (early or late = weaker), then hold / let go to keep the body marker in the moving green band; best jump counts (1 to 3 jumps each). Distance `sjDist`: max 100 m, K-point 90 m. Round length `cap` depends on the player count.
- **Circle Breakout** (`breakout`, shared): each robot has a paddle on its part of a big circle (stick pushes it in screen direction), bricks fill the middle, you score the bricks your last bounce hit, a ball escaping through your part costs a point.
- Hooks used by turn-based games: `isOver()`, `world(dt)`, `stubInp(g).act` (button held) and `inp.shoot` (CPU shot).
- Tests: robo-jam 107, shell 150, team 154, all ok. The shell test now allows arena games without `g.x` and gives golf / ski jump 70 s for a CPU score. Human keyboard play checked by script (ski jump 92.5 m, golf stroke, jungle jump).
- Not done: no play-test with children or pads; frog CPUs are weak (1 to 2 crossings a minute); sprites were not needed (all drawn in code).

## 18. Round 8 (play feedback)
- **Star Ship Crew** is drawn at 72% (`CRW_K`): background layer, stars, then a separate ship layer drawn scaled about (700,380); stations, bugs and flames are drawn inside the same scale, robots and speech bubbles at full size on top at mapped positions (`M()` in `draw`). Bugs and the asteroid now spawn farther out so they do not pop into view.
- **Helper robots** (`CFG.tai`, Team up and Playground): Automatic (fill to four, default) / None / 1 / 2 / 3. At least three robots always play because the games need three jobs, so "None" with fewer than three people is topped up to three. Row `ROW.thelp` in `50-lobby-settings.js`, used by `startTeamRound` and `robotCount()`.
- **Sheep Round-up stuck robots:** a sheep could sit beside or under the pen fence while the helper robots pushed it up into the wall. The robots now push such a sheep LEFT (away from the fence) first, then along the fence to the gate; sheep are nudged away from the fence outside the gate band. 160 of 160 helper-robot runs win (avg 42 s). The duck game (Duck Pond) was also checked: 160 of 160 win, no stalls.
- Tests: robo-jam 107, shell 150, team 154, browser all passed (new check: Helper robots None).

## 19. Round 9: Star Ship Crew reworked into a level
- `tt/69-crew.js` rewritten (ship art reused). Ship drawn at 60% (`CRW_K`); robots, tags and station labels at full size on top.
- **Journey bar** at the top: a ship icon moves from left to right (`prog` 0..1, `CRW_TIME` 55 s of staffed flying). **Progress only while the ENGINE and the PILOT are both working and both held.** Chips under the bar say "ok / needs crew / BROKEN" for each.
- **Observation points** at 27%, 57%, 84% (`CRW_OBS`): the ship stops, a glowing anomaly appears ahead, and the **SCIENCE** station must be held for 5.5 s (`CRW_SCAN`) before the journey goes on.
- **9 stations, no fixed jobs:** engine, pilot, science, 3 cannons (top, low, front), 3 shields (top, low, front).
- **Cannons vs shields are really different:** pink space BUGS fly in from top / low / front; only the matching CANNON can kill them; a bug that reaches the ship LATCHES ON and breaks a station every 5 s until shot. Orange PLASMA BOLTS (2.1 s warning, flashing marker at the screen edge) cannot be shot, only blocked by the matching SHIELD, which stays up 1.8 s after the button is released.
- A hit (unblocked bolt or latched bug) breaks a random working station: it smokes, stops working, and is fixed by holding the button next to it for 1.3 s. A broken engine or pilot stops the ship.
- Helper robots (`plan()`): science during an observation, otherwise engine + pilot, then shields for bolts, cannons for bugs, then repairs; they notice threats late (bolt at 62% of its flight, bug at 90%) so repairs happen. They win in about 90 s with 3 to 6 robots; 3 robots take a few hits.
- Not play-tested with people: spawn rates (`bt`, `pt`), `CRW_TIME` and the 1.8 s shield hold are guesses.
- Tests: robo-jam 107, shell 150, team 154, browser all passed.

## 20. Renamed to ROBO RUMBLE
- The game is now **Robo Rumble** (`APP_TITLE`, page `<title>`, docs, tool names; build output is `dist/robo-rumble.html`). `APP_ID` is still `'roboJam'` on purpose: it is the localStorage key prefix, so saved names, profiles and settings survive the rename (change it only if you accept a reset).
- **Logo:** `art/logo.png` was redrawn (1659 x 203, text "ROBO", robot head as the O, a lightning bolt, "RUMBLE"); `ART_ATLAS.logo` in `src/js/77-art-atlas.js` was set to that size by hand, and the lobby draws it at `VW/9.5` high-limit. The old `keyed('05_logo.jpg','logo',640)` line in `tools/build_art.py` is commented out so rerunning it does not bring back the old ROBO JAM logo (which also has a different aspect ratio).
- The references to Sony's *Buzz! Junior: Robo Jam* in README/handover are intentional (the inspiration), everything else was renamed. Test files keep their names (`tests/robo-jam.js`).
- Tests: robo-jam 107, shell 150, team 154, browser all passed. The Frog Crossing CPU-score test now runs 70 s like golf and ski jump (CPU frogs are slow).

## 21. Round 10: play-test fixes (v9)
- **Hide and seek (Sardines):** `pgPlayers` (`tt/70-play-kit.js`) skips any robot with `p.hid`: no body, name tag or speech bubble, so the hider is truly invisible from the moment it is in a bush (the wiggling bush is the only clue).
- **Simon Says:** the order is now on a big dark panel with white 44 px text (gold frame = "Simon says", grey frame = do nothing, green/red frame for the result); mat names are 32 px.
- **Ski Jump:** the two instruction lines sit on a dark banner (`sjBanner`) with big white text; the small labels are white too.
- **Circle Breakout:** paddle size follows the level through `brHalf(c,sec)`: Tiny 1.3x, Easy 1.15x, Normal 1x, Pro 0.76x of the old paddle; Adaptive slides between Normal and Tiny with the help. The paddle's travel range is recomputed from its size.
- **Laser Lockdown:** the dash is now a real JUMP: about 0.7 s in the air (longer on the easy levels: x sqrt(win)), safe from beams AND falling crates the whole time, 0.2 s of grace on landing, ready again 0.7 s later (a white ring fills up). The robot is drawn lifted with a shadow. `arenaRobot` takes `o.lift`.
- **Cat Wash, more stations (`tt/60-cats.js`):** with four or more robots a job done by two robots gets two stations (two tubs / two dryers, stacked; the patio grows upwards). Cats wear a coloured bandana and ring (`lane`, `tag`); the two colours are the colours of the two robots of the first doubled job (catcher, else washer, else dryer). A robot of a doubled job (`p.cl` = 0/1) only catches / washes / dries cats of its colour (`laneOk`); a single robot of a job serves both colours. Each robot has a coloured ring under its feet, each tub / dryer a strip with its robot's name. Pads (`pad0`, `pad1`) double when needed. Help text updated.
- **Simon Says helper robots:** with 5 or 6 robots the outer ones were told to stand more than 88 px from the mat centre, so they could never be "on the mat" and the round failed. Robots now share a mat in a small grid (`(i%3-1)*44`, second row +34), mat orders last 5.4 s (was 4.6) and robots react after 0.3 to 0.9 s (was 0.5 to 1.2). 48 simulated games: 0 failed rounds.
- **Ideas for the other station games (not built, see chat):** Bakery Town, Bridge Builders, Duckling Rescue (or Treasure Push), Lighthouse Boat.
- Tests: robo-jam 112, shell 150, team 162, browser test passed. New tests: laser jump, breakout paddle by level, Cat Wash bays / colours / wins at 4 to 6 robots, hider hidden.

## 22. Round 11: Computer players setting (v10)
- Team up and Playground no longer always add a robot. The lobby row (formerly "Helper robots", now **Computer players**) is None by default, then 1 to 3. Robots in the round = people + setting, at least three (the games need three jobs), at most six: `teamTotal(h)` in `00-core.js`, used by `startTeamRound` and `robotCount`. An old saved Automatic (`CFG.tai=-1`) counts as None, so existing installs switch to the new default without a migration.
- Tests updated: row label, "2 people + 1 computer player" (the minimum of three), None with 3 people = exactly 3 robots, setting 1 = 4 robots. Suites: robo-jam 112, shell 150, team 162, browser test passed.

## 23. Round 12: nine new team games for little ones (v11)
Built for children aged 4, 6 and 8: nobody can lose, every robot is needed, one stick + one button, pictures instead of reading, a mistake only makes the next try easier. Files `src/js/tt/76-kids.js` (shared helpers: `kdPad`, `kdBar`, `kdLane`, `kdAnimal`, `kdBanner`) and `77` to `85`; registered in `tt/90-bridge.js` (GAMES array, `HELP`). Team games are now 22 (TT.GAMES.length 36 with the 14 playground games). They appear in the Team up lobby row and in the All team games playlist automatically.
| id | name | how it works |
|---|---|---|
| rainbow | Rainbow Bridge | random jobs: POURER holds at the fountain, TIMER presses when the swinging marker is in the green (a miss makes the green bigger), BUILDER carries each arch to BUILD HERE; 6 arches |
| dragon | Sleepy Dragon Band | kids stand on drum / bell / horn pads (their own choice); big chords need all three together; 8 perfect chords; small notes are extra fun |
| pizza | Pizza Party | random jobs: DOUGH (hold), TOPPINGS (press the bins shown in the customer's bubble), WAITER (hold at oven, deliver to the matching table); 6 customers |
| moon | Moon Garden | random jobs: LANTERN (hold), WATERING (hold), BEES (tap 3 times); a flower opens when it has all three; 7 flowers |
| rocket | Rescue Rocket | random jobs: SORTER (belt to colour bins), STACKER (bins to the rocket windows that still need that colour), FUELER (hold at the pump); countdown and blast off |
| dig | Dig for Treasure | random jobs: COLUMN lookout and ROW lookout hold on their towers to light a column and a row; where they cross an X shines; the DIGGER digs (holds); 5 chests |
| whale | Whale Song | kids stand on LOW / MIDDLE / HIGH bubbles; the whale sings a tune (2 to 5 notes) and they sing it back; a wrong note repeats the tune; if somebody is busy for 14 s the whale sings that note for them |
| snowman | Snowman Studio | random jobs: ROLLER (hold and keep moving on the snow), STACKER, DRESSER (scarf, carrot nose, hat); 4 snowmen |
| taxi | Animal Taxi | kids stand on LEFT / GAS / RIGHT pedals and hold; drive to the animal, then to its house; 5 animals |
- Helper robots: games with random jobs use `newRoles()` as before; the three games where the kids choose a pad (dragon, whale, taxi) use `kdLane()` so helper robots only cover pads that no person stands on, and never swap pads without reason.
- Fixes found by simulation: Whale Song counts two robots pressing the same bubble in the same frame as ONE note; `this.done` is reserved by the engine (use another name for counters).
- Lobby pictures `art/lvl_tt_<id>.jpg` for the nine games were made from the games' own thumbs (`node tools/make_team_images.js <ids>`); they are placeholders until painted art arrives (see the Gemini art tasks zip). `ART_KEYS` in `tools/build.js` has the nine new keys.
- Tests: robo-jam 112, shell 150, team 215 (new: rule tests for rainbow / whale / dig / taxi, and all nine games won with child stand-ins + helper robots, including a child starting late), browser test passed (picture count 39).

## 24. Round 13: fixes, herding rework and eleven more team games (v12)
**Fixes:** Rainbow Bridge (trees on the ground, wider arch rack); Pizza Party (the dough base is plain until a topping goes on, toppings are shown as pictures with ticks, bouncing arrows over the bins still needed; the old red "sauce" on an unfinished base looked like a finished tomato pizza and made it seem stuck); Moon Garden (flowers on the ground, stems start in the soil); Treasure Push (any single robot can push, and the chest steers itself along the beach: `advanceWp()`); Sleepy Dragon Band (kind feedback: "GREAT/Good", "wait for the glowing star", empty pads get a bouncing "stand here!" arrow, a missed chord names the pads that want to play, never anything negative); Rescue Rocket (every robot climbs aboard during the countdown and rides up with the rocket).
**Sheep Round-up reworked** (ideas from Flock It! and from herding-dog research: flocking, a flight zone, calm behaviour): sheep now flock (cohesion, alignment, panic spreads to neighbours), and there are three fields (6, 8 and 10 sheep; a pond in field 2; a pond and rocks in field 3), each ending with a short celebration.
**Eleven new team games** (files `tt/86` to `89g`, loaded before `90-bridge.js`; names with a letter suffix keep the sort order): `fishing` Fishing Trip (cast, hook, reel; every third fish is BIG and needs everybody holding); `butterfly` Butterfly Catch (own-colour butterflies, then the rainbow butterfly needs all nets together); `climb` Mountain Climb (button smashing, a rope keeps the team together, wind gusts need everybody holding); `puffling` Puffling Patrol (torch, catcher, carrier; inspired by the Icelandic puffling patrol, the pufflings are gently tossed from the cliff and fly out to sea); `carnival` Carnival Day (all robots on a ride pad, six rides, cheer while it goes round); `hub` Travel Hub (plane, bus and ferry shuttle between four stations, passengers change vehicles); `cops` Cops and Robber (chaser, siren that makes the thief dizzy, roadblock cones, two cops arrest a dizzy thief, three thieves); `ambulance` Ambulance Rescue (jobs ROTATE per patient: driver, medic, doctor; the patient bubble's ring colour matches the right treatment); `skydive` Skydive Formations (fly into the ring of your colour, everybody holds to grab hands, five formations, then parachutes together; no computer skydivers are added when three or more people play); `mission` Moon Mission (eight steps, each with ONE robot in charge, shared out by fewest turns and never the same robot twice in a row; the others are crew and answer "crew checks" with a button press); `jungle` Jungle Jump (platformer: run, jump, swing on a vine, bounce on a mushroom, thorns and river; fall = respawn at the shared checkpoint; after three falls in a row a "helping hand" lifts the robot ahead; standing on the golden platform counts as done).
**Engine gotchas found:** never use `this.done` as a counter in a game (the engine uses it as the finished flag; use `nDone`); a line comment after code in a one-line patch swallows the rest of the line; `K.goto` needs `{x,y}` numbers (arrays gave NaN).
**Tests:** robo-jam 112, shell 150, team 273, browser test passed (50 lobby pictures embedded). New: moon mission fairness, ambulance rotation, jungle respawn and helping hand, skydive needs everybody holding, all eleven games won with child stand-ins and helper robots.
**Lobby pictures** for the new games are code-made placeholders (`node tools/make_team_images.js <ids>`); the Gemini zip has painted-picture tasks (31 to 41) and five more optional sprite kits (50 to 54).

## 25. Round 14: Gemini art wired in (v13)
- **Pipeline:** originals in `art_src/gemini/`; `tools/build_kits.py` (colour-ratio key for magenta or green, de-spill, tiny-speck filter, a tighter key for glowing items via `HARSH`, cells assigned by grid position, one shared scale per kit, shelf-packed PNG atlas quantised to 250 colours) writes `art/kit_*.png`, `src/js/77b-kit-atlas.js` (`Object.assign(ART_ATLAS, ...)`) and 19 lobby pictures `art/lvl_tt_<id>.jpg`. `ART_KEYS` in `tools/build.js` lists the 14 `kit_*` keys. `HOST.kit(k,i)` (in `tt/_host.js`) gives Team Time the sprite; `ks()` in `tt/76-kids.js` draws it (bottom-centre anchor, height, or `{w}`, `{mid}`, `{flip}`, `{rot}`); every use keeps the old code drawing as the fallback.
- **Kit cell numbers** (row by row, as in the task prompts): animals 0-4 waiting cat dog rabbit bear duck, 5-9 happy; dragon 0 asleep, 1 stirring, 2 awake, 3 joyful; whale 0 calm, 1 singing, 2 happy+spout, 3 tail up; pizza 0 dough, 1 sauce, 2 tomato, 3 cheese, 4 mushroom, 5 baked, 6 oven, 7 board, 8-10 bins, 11 table; snowman 0-2 balls, 3 scarf, 4 carrot, 5 hat, 6-9 finished snowmen, 10 tree, 11 chest; moon 0 bud, 1 half, 2-5 open (blue purple yellow orange), 6 lantern, 7 can, 8 bee, 9 firefly, 10 moon, 11 bush; rocket 0-2 rockets, 3-5 boxes, 6 pump, 7 belt, 8-10 bins, 11 pad; taxi 0 taxi, 1-5 houses; treasure 0 chest, 1 open chest, 2 X, 3 palm, 4/5 tower unlit/lit, 6 mound, 7 starfish; ambulance 0 ambulance, 1 hospital, 2-7 treatments (bandage ice sling injection medicine cast), 8/9 patient sad/happy, 10 stretcher, 11 first aid kit; jungle 0/1 platforms, 2 thorns, 3 mushroom, 4 vine, 5/6 checkpoint grey/gold, 7 goal flag, 8 bananas, 9 tree, 10 leaf, 11 water tile; carnival 0-5 rides (carousel ferris coaster bumper drop swing); cops 0-2 thieves, 3 dizzy, 4 cuffed, 5 cone, 6 siren, 7 cap; mission 0 rocket, 1 lander, 2 rock, 3 flag, 4 capsule, 5 capsule+parachute, 6 boat, 7 mothership, 8 earth, 9 moon, 10 surface, 11 astronaut.
- **Wired:** dragon, whale, taxi (+animals, houses), cops (thief, cone), pizza (oven, board, bins, table, baked and plain pizza), snowman (balls, accessories, park, chest), moon garden (flowers, lantern, can, bee, moon, fireflies), dig (towers, X, chest, palms, mound), ambulance (ambulance, hospital, treatments, patient heads), jungle (platforms, thorns, mushroom, flags, water), carnival (all six rides), mission (rocket, lander, rocks, flag, capsule, Earth), rescue rocket (boxes, bins, pump, pad). **Added in v14:** the animals' happy poses (a happy animal hops at its house in Animal Taxi), the jungle vine (the swinging rope is the vine sprite stretched along the pendulum) and corner leaves, the mission mothership (lift-off step) and the boat (lying on the sea), the cop siren light, the stretcher and first-aid kit (ambulance), bushes (moon garden), pine trees by the snowman park, starfish and shells (dig). **Not wired yet:** rocket body (its windows are dynamic), the Rainbow Bridge (no kit), the astronaut and the moon surface tile (mission), bananas and the tree (jungle), the belt piece (rescue rocket), the cop cap, partial pizza toppings.
- **Lobby pictures:** 19 painted pictures replace the code-made ones (rainbow, dig [placeholder: cube-headed robots, redo recommended], rocket, whale, snowman, taxi, dragon, carnival, puffling, climb, butterfly, fishing, hub, cops, skydive, jungle, mission, ambulance, fire). Still code-made: pizza, moon garden.
- Size: the single file is about 7.7 MB (art atlases about 1.4 MB). Tests: robo-jam 112, shell 150, team 273, browser test passed.

## 26. Round 15: play-test fixes (v15 to v17)
Snowman layering, nose and a pause on the finished snowman; butterfly nets in hands; climb peak and stronger wind slip; ambulance patient visible; Jungle Jump 8 stages (JG_STAGES, no thorns in the new seven: bots got stuck; jungle unit test allows 900 s); fishing cast / fish / reel animation; top-down skydiving; taxi town background; moon lift-off art; new puffins; carnival uses the code-drawn moving rides (kit_carnival no longer drawn) with seated robots; dig lookouts press to aim a light at the star; travel hub shows arrived passengers.
