# Robo Rumble

A same-screen party game in the spirit of *Buzz! Junior: Robo Jam*: up to four robots (humans and CPUs) compete at Robot Boot Camp in short buzzer-style minigames and the best robot becomes **Robot of the Month**. Built on the game-template shell (lobby, per-player difficulty with Adaptive, split screen, settings, pause, results, profiles, key rebinding, gamepads, touch). All code and art are original; only the idea is borrowed.

**Play:** open `dist/robo-rumble.html` in a browser (no server needed). **Rebuild:** `node tools/build.js` (or `run_build.bat` / `run_build.sh`). **Test:** `npm test`.

## Controls (buzzer style)
Every player has the big red button (**OK**) and four coloured buttons (**left, up, right, down**).
| Device | Big red button | Coloured buttons |
|---|---|---|
| Keyboard 1 / 2 / 3 / 4 | Enter / Space / O / Y | Arrows / WASD / IJKL / TFGH |
| Gamepad | any face or shoulder button | d-pad or stick; face buttons by position (bottom = down, right, left, top = up) |
| Touch | BUZZ button | the four arrow buttons or the joystick |

## The games (`src/js/28-minigames.js`)
| Game | What you do |
|---|---|
| Bolt Bash | whack-a-mole: press the button matching the hole a bot pops out of (gold = 3, spiky purple = -2) |
| Power Surge | mash the big red button to fill batteries |
| Rocket Dash | race: alternate left and right to run to the finish |
| Stamp Press | stop a marker in the green zone with the big button (middle = 3 points) |
| Copy Circuit | repeat a growing light pattern (Simon says) |
| Cargo Catch | slide along five lanes, catch bolts and gold gears, dodge sparks |
| **Bumper Bots** (shared screen) | sumo on a shrinking platform: dash into rivals, KO = +2, falling = -1; you respawn, nobody is eliminated |
| **Paint Panic** (shared screen) | drive over tiles to paint them, paint over rivals, paint bomb on the big button; most tiles wins |
| **Battery Rush** (shared screen) | grab batteries (gold = 3), bank up to 3 at your corner base, dash into a carrier to make them drop everything |
| **Goal Bash** (shared) | four goals, one ball: 8 lives each, a goal against you costs one, at zero your goal closes; last goal open wins |
| **Hot Bolt** (shared) | bomb tag: bump to pass the bomb, whoever holds it when it blows is stunned and everyone else scores |
| **Laser Lockdown** (shared) | sweeping lasers and falling junk; zapped robots sit out 2 seconds; longest alive wins; dash through beams |
| **Tug of Bots** (shared, **teams**) | blue pushes the crate right, yellow pushes it left; crate in a pit scores for the other team |
| **Crown Chase** (shared) | hold the crown to score each second; dash into the king to knock it off |
| **Ice Rink Slide** (shared) | slippery floor with pillars; collect energy cells; the big button brakes |
| **Rocket Relay** (shared, **teams**) | only the baton carrier passes the four checkpoints; the baton tires them, touch a team mate to hand over; laps score |
| **Mine Sweep** (shared) | reveal tiles by driving over them (numbers show touching mines), mines zap you, the big button pings for mines |

The three **shared-screen** games put everybody in one arena (stick or arrows to move, big red button for the special move). They use the existing sprite poses (run is flipped to face left or right; dizzy, power and zap show hits, dashes and falls), so they need no new art. Buzzer games give every robot its own stage.

**Boot Camp** plays a different game each round from all twenty-four (Rounds = 1, 3 or 5 games, never repeating within a series). **Buzzer Rush** uses only the eight buzzer games and **Arena Bash** only the eleven arena games and hands out rank points to every robot, CPUs included; the last results screen crowns the Robot of the Month. Each game can also be played on its own (Game row in the lobby). Length (Short / Normal / Long) changes the time, track or number of stamps.

## Difficulty (`LEVELS` in `src/js/10-levels-profiles.js`)
Tiny / Easy / Normal / Pro / Adaptive change four numbers: `win` (size of hit windows), `slow` (speed of targets), `pen` (penalties) and `aid` (power per press). Adaptive blends Normal towards Tiny for whoever trails the leader (`ADAPT.FULL_GAP` is in progress units, 100 = one point).

## Sprites
The game runs without any art: the robots are drawn in code (`procRobot` in `src/js/76-robot.js`). To use your own sprite sheet:
1. Read `sprites/robot-sprite-sheet-spec_skill.md`; `sprites/robot_master_guide_blank.png` shows every frame.
2. Paste the prompts from `sprites/robot-row-prompts.md` into an image AI one row at a time and save the results as `row_00.png` ... `row_08.png`.
3. If the images are JPEGs or have a checkerboard / white background baked in (common with AI output), clean them first: `python3 tools/clean_ai_rows.py <raw folder> <clean folder>` (needs Pillow, numpy, scipy). Row numbers are read from the file names.
4. `python3 tools/assemble_sprites.py <clean folder>` writes `art/robot_master_red.png`.
5. Rebuild. The sheet is embedded automatically and recoloured per player (red becomes blue, yellow, green).
To change poses or frames edit the table in `tools/make_sprite_guides.py` and rerun it (it regenerates the guide, prompts and spec).

Team games (Tug of Bots, Rocket Relay) put even-numbered robots against odd-numbered ones; with three robots it is 2 v 1 and the lone robot gets a boost. Teammates share the team score and are ranked by their own contribution.

## Roadmap: 4+ controllers
Today the limit is four players (`MAX_SLOTS` / `MAX_PLAYERS` in `00-core.js`, four keyboard schemes in `40-audio-devices.js`; gamepads are not limited). The games are written for it already: they use `players.length`, ring-shaped start positions, eight colours (`COLORS`, and the sprite recolour loops over `MAX_PLAYERS`) and eight Battery Rush bases. To go to 8 players you will need to: raise the two constants; check the lobby join cards fit; give Goal Bash a different shape for more than 4 goals (it has 4 sides); and re-balance the arenas (more robots in the same space). The standings and per-robot stages already scale with `splitDims`.

## Art
`sprites/robo-jam-art-brief.md` is a brief for an image AI to modernise the look (backgrounds, floors, UI kit, props, effects), 43 self-contained prompts. It does not touch the robot sprites. Generate it with `python3 tools/make_art_brief.py` after editing the table in that script.

## Layout of the code
`00-core` constants / config, `10-levels-profiles` difficulty + Adaptive, `20-world` round plan, **`28-minigames` the seventeen games**, **`30-modes` Boot Camp + mode wrappers**, `40-audio-devices` input (buzzer edges), `50-lobby-settings`, `60-play` round loop + results, `70-layout-maps` one stage per robot + standings bars, `76-robot` robot art, `80-draw` stages / HUD / menus, `90-main` loop. Tests: `tools/tests/shell.js` (shell) and `tools/tests/robo-jam.js` (game rules). The `skills/` folder is the unchanged template documentation.

## Adding a minigame
Add an object to `GAMES` in `28-minigames.js` (id, name, blurb, lens, plan, init, step, ai, draw; see the comment at the top). For a shared-screen game set `shared:true`, add `world(dt)` (runs once per tick: movement and collisions) and `drawShared(b)`; copy Bumper Bots as a starting point, add it to the array at the bottom, and it appears in the lobby and in Boot Camp. Add a test next to the others.

## Level pictures
The lobby shows a picture of the chosen game above the Game selector (`art/lvl_<mode id>.jpg`, captured from the running game with `tools/make_level_images.js`).

## Team up (cooperative games)
In the lobby, **Play style** switches between *Compete* (the minigames above) and *Team up*: eleven cooperative games for the whole family (Shape Builders: carry heavy blocks in from the edges together to fill a random dotted shape; Fire Brigade, Tower Builders, Magic Garden, Cat Wash, Bakery Town, Duckling Rescue, Bridge Builders, Space Station Repair, Treasure Push, Lighthouse Boat). Everyone has a different job, one stick and one big button, there are no scores and nothing can be lost. Helper robots fill empty seats up to three players. The code lives in `src/js/tt/` (one namespace, `TT`); pictures come from `node tools/make_team_images.js`; extra tests: `node tools/test-team-browser.js`. See section 12 of `handover.md`.

## Playground (school games)
Third **Play style**: *Playground*, with **Surprise me!** and 14 gentle school games for the whole family: What's the Time Mr Wolf, Red Light Green Light, Musical Statues, Musical Chairs, Pass the Parcel, Tag, Stuck in the Mud, Duck Duck Goose, Simon Says, Hopscotch, Egg and Spoon, Capture the Flag, Dodge Ball and Sardines. Nobody is knocked out and everybody wins together. Code in `src/js/tt/70-play-kit.js` .. `75-field.js`; see section 12.7 of `handover.md`.

## Team up and Playground (summary)
**Team up** (33 cooperative games, humans first, then the computer players you choose, at least three robots in all) and **Playground** (14 school games). Game row starts with **All team games** / **All school games**: they play every game one after another. Every game opens with a how-to-play card; **Pause > How to play** shows it again. New: **Sheep Round-up** and **Star Ship Crew** (four jobs each); **Space Station Repair** has four rooms with four players.

**Lobby:** grouped round options with a live preview card, `•` on changed values and a one-line description of the selected row. **Ski Slalom** (Compete) uses the vertical split screen.

**Star Ship Crew:** a real spaceship with five shared stations (engine, two cannons, shield, pilot) and fewer crew than stations, so everybody keeps moving.

**New in Compete:** Putt Putt Golf, Jungle Dash (run and jump), Snake Pit, Frog Crossing, Ski Jump (turns, hold and release) and Circle Breakout.

**Team up options:** *Computer players* is None by default (only the people; with fewer than three people computer robots fill up to three because the games need three jobs) or 1 to 3. An old saved "Automatic" setting counts as None.

**Name:** the game is called *Robo Rumble* (it was *Robo Jam*). Saved settings keep their old storage key on purpose, see handover section 20.

## Gemini art (v13)
`art_src/gemini/` holds the original Gemini pictures (`lobby/<id>.jpg`, `kits/<name>.jpg`). `python3 tools/build_kits.py` turns them into game art: `art/lvl_tt_<id>.jpg` (480x270 lobby pictures) and `art/kit_<name>.png` (atlases of trimmed sprites on a transparent background, key colour removed) plus `src/js/77b-kit-atlas.js` (the cell list). Games draw a sprite with `ks('kit_x',index,x,y,height,{w,mid,flip,rot})` and keep their code drawing as the fallback when the picture is missing.
