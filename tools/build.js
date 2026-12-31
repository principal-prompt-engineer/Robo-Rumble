#!/usr/bin/env node
/* Builds dist/robo-rumble.html from src/ (+ optional art/).
   Usage:  node tools/build.js [--no-art] [--test] [--out <file>] [--stamp "YYYY-MM-DD HH:MM:SS"]
   (--stamp is for builds on a machine whose clock is not the user's local time, e.g. an AI sandbox in UTC)
   - src/index.html     page template with {{STYLE}}, {{ART}}, {{SCRIPT}} placeholders
   - src/styles.css     styles
   - src/js/*.js        concatenated in file-name order (00-, 10-, 20- ...)
   - art/*              optional pictures, embedded as data: URIs so the single file is self-contained
   - build stamp        the local time of the machine running the build is written into the output only
                        (build-timestamp skill); the source files keep BUILD_STAMP='unknown' */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const flag = n => args.includes(n);
const opt = n => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const out = path.resolve(root, opt('--out') || 'dist/robo-rumble.html');
const rd = p => fs.readFileSync(path.join(root, p), 'utf8');
const die = m => { console.error('\nBUILD FAILED: ' + m); process.exit(1); };

const pad = n => String(n).padStart(2, '0');
const d = new Date();
const stamp = opt('--stamp') || `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(stamp)) die("--stamp must look like 'YYYY-MM-DD HH:MM:SS'");

// ---- art: file name -> key used by the game
const ART_KEYS = {
  // file name (without extension) in art/ -> key in EMBEDDED_ART. art/ is produced from art_src/ by tools/build_art.py and tools/make_level_images.py.
  robot_master_red: 'robot',   // the robot sprite sheet (recoloured per player in code)
  bg_podium: 'bg_podium',
  bg_station: 'bg_station',
  bg_title: 'bg_title',
  floor_goal: 'floor_goal',
  floor_ice: 'floor_ice',
  floor_metal: 'floor_metal',
  floor_platform: 'floor_platform',
  fx_burst: 'fx_burst',
  fx_confetti: 'fx_confetti',
  logo: 'logo',
  lvl_arena: 'lvl_arena',
  lvl_bolt: 'lvl_bolt',
  lvl_bootcamp: 'lvl_bootcamp',
  lvl_bump: 'lvl_bump',
  lvl_buzzer: 'lvl_buzzer',
  lvl_catch: 'lvl_catch',
  lvl_ski: 'lvl_ski',
  lvl_jungle: 'lvl_jungle',
  lvl_golf: 'lvl_golf',
  lvl_snake: 'lvl_snake',
  lvl_frog: 'lvl_frog',
  lvl_skijump: 'lvl_skijump',
  lvl_breakout: 'lvl_breakout',
  lvl_copy: 'lvl_copy',
  lvl_crown: 'lvl_crown',
  lvl_dash: 'lvl_dash',
  lvl_goal: 'lvl_goal',
  lvl_hot: 'lvl_hot',
  lvl_ice: 'lvl_ice',
  lvl_laser: 'lvl_laser',
  lvl_mines: 'lvl_mines',
  lvl_paint: 'lvl_paint',
  lvl_relay: 'lvl_relay',
  lvl_rush: 'lvl_rush',
  lvl_stamp: 'lvl_stamp',
  lvl_surge: 'lvl_surge',
  lvl_tug: 'lvl_tug',
  lvl_tt_fire: 'lvl_tt_fire',
  lvl_tt_tower: 'lvl_tt_tower',
  lvl_tt_garden: 'lvl_tt_garden',
  lvl_tt_cats: 'lvl_tt_cats',
  lvl_tt_bakery: 'lvl_tt_bakery',
  lvl_tt_ducks: 'lvl_tt_ducks',
  lvl_tt_bridge: 'lvl_tt_bridge',
  lvl_tt_space: 'lvl_tt_space',
  lvl_tt_treasure: 'lvl_tt_treasure',
  lvl_tt_boat: 'lvl_tt_boat',
  lvl_tt_shape: 'lvl_tt_shape',
  lvl_tt_sheep: 'lvl_tt_sheep',
  lvl_tt_crew: 'lvl_tt_crew',
  lvl_tt_wolf: 'lvl_tt_wolf',
  lvl_tt_light: 'lvl_tt_light',
  lvl_tt_statues: 'lvl_tt_statues',
  lvl_tt_chairs: 'lvl_tt_chairs',
  lvl_tt_parcel: 'lvl_tt_parcel',
  lvl_tt_tag: 'lvl_tt_tag',
  lvl_tt_mud: 'lvl_tt_mud',
  lvl_tt_goose: 'lvl_tt_goose',
  lvl_tt_simon: 'lvl_tt_simon',
  lvl_tt_hop: 'lvl_tt_hop',
  lvl_tt_egg: 'lvl_tt_egg',
  lvl_tt_flag: 'lvl_tt_flag',
  lvl_tt_dodge: 'lvl_tt_dodge',
  lvl_tt_sardines: 'lvl_tt_sardines',
  lvl_tt_playmix: 'lvl_tt_playmix',
  lvl_tt_teamall: 'lvl_tt_teamall',
  lvl_tt_playall: 'lvl_tt_playall',
  lvl_tt_rainbow: 'lvl_tt_rainbow',
  lvl_tt_dragon: 'lvl_tt_dragon',
  lvl_tt_pizza: 'lvl_tt_pizza',
  lvl_tt_moon: 'lvl_tt_moon',
  lvl_tt_rocket: 'lvl_tt_rocket',
  lvl_tt_dig: 'lvl_tt_dig',
  lvl_tt_whale: 'lvl_tt_whale',
  lvl_tt_snowman: 'lvl_tt_snowman',
  lvl_tt_taxi: 'lvl_tt_taxi',
  lvl_tt_fishing: 'lvl_tt_fishing',
  lvl_tt_butterfly: 'lvl_tt_butterfly',
  lvl_tt_climb: 'lvl_tt_climb',
  lvl_tt_puffling: 'lvl_tt_puffling',
  lvl_tt_carnival: 'lvl_tt_carnival',
  lvl_tt_hub: 'lvl_tt_hub',
  lvl_tt_cops: 'lvl_tt_cops',
  lvl_tt_ambulance: 'lvl_tt_ambulance',
  lvl_tt_skydive: 'lvl_tt_skydive',
  lvl_tt_linecrew: 'lvl_tt_linecrew',
  lvl_tt_tightrope: 'lvl_tt_tightrope',
  lvl_tt_bunny: 'lvl_tt_bunny',
  lvl_tt_beachdig: 'lvl_tt_beachdig',
  lvl_tt_fireworks: 'lvl_tt_fireworks',
  lvl_tt_delivery: 'lvl_tt_delivery',
  lvl_tt_sub: 'lvl_tt_sub',
  lvl_tt_mission: 'lvl_tt_mission',
  lvl_tt_jungle: 'lvl_tt_jungle',
  kit_animals: 'kit_animals',
  kit_dragon: 'kit_dragon',
  kit_whale: 'kit_whale',
  kit_pizza: 'kit_pizza',
  kit_snowman: 'kit_snowman',
  kit_moon: 'kit_moon',
  kit_rocket: 'kit_rocket',
  kit_taxi: 'kit_taxi',
  kit_treasure: 'kit_treasure',
  kit_ambulance: 'kit_ambulance',
  kit_skydive: 'kit_skydive',
  kit_sky: 'kit_sky',
  kit_linecrew: 'kit_linecrew',
  kit_tightrope: 'kit_tightrope',
  kit_sub: 'kit_sub',
  bg_sub_cave: 'bg_sub_cave',
  bg_skydive_ground: 'bg_skydive_ground',
  bg_skydive_landing: 'bg_skydive_landing',
  kit_jungle: 'kit_jungle',
  kit_carnival: 'kit_carnival',
  kit_cops: 'kit_cops',
  kit_mission: 'kit_mission',
  prop_ball: 'prop_ball',
  prop_baton: 'prop_baton',
  prop_battery: 'prop_battery',
  prop_battery_small: 'prop_battery_small',
  prop_bomb: 'prop_bomb',
  prop_cargo: 'prop_cargo',
  prop_cell: 'prop_cell',
  prop_checkpoint: 'prop_checkpoint',
  prop_crate_tug: 'prop_crate_tug',
  prop_crown: 'prop_crown',
  prop_gremlins: 'prop_gremlins',
  prop_hole: 'prop_hole',
  prop_junk: 'prop_junk',
  prop_laser: 'prop_laser',
  prop_mallet: 'prop_mallet',
  prop_mine: 'prop_mine',
  prop_parts: 'prop_parts',
  prop_pillar: 'prop_pillar',
  prop_rocket_scenery: 'prop_rocket_scenery',
  prop_stamp: 'prop_stamp',
  tile_crater: 'tile_crater',
  tile_floor: 'tile_floor',
  ui_badges: 'ui_badges',
  ui_button: 'ui_button',
  ui_buzzer: 'ui_buzzer',
  ui_chip: 'ui_chip',
  ui_pads: 'ui_pads',
  ui_panel: 'ui_panel',
  ui_timer: 'ui_timer',
};
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
let artJs = '/* no art embedded */';
const embedded = [];
if (!flag('--no-art') && fs.existsSync(path.join(root, 'art'))) {
  const obj = {};
  for (const f of fs.readdirSync(path.join(root, 'art')).sort()) {
    const ext = path.extname(f).toLowerCase(), base = path.basename(f, path.extname(f));
    if (!MIME[ext] || !ART_KEYS[base]) continue;
    obj[ART_KEYS[base]] = `data:${MIME[ext]};base64,` + fs.readFileSync(path.join(root, 'art', f)).toString('base64');
    embedded.push(f);
  }
  if (embedded.length) artJs = 'const EMBEDDED_ART=' + JSON.stringify(obj) + ';';
}

// ---- gather sources
const jsDir = path.join(root, 'src', 'js');
const jsFiles = fs.readdirSync(jsDir).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort();
if (!jsFiles.length) die('no .js files in src/js');
// Team Time lives in src/js/tt/ and is wrapped into ONE namespace object (const TT) so none of its helpers (W, H, txt, fx, drawBot ...) can clash with Robo Rumble's.
// Files in tt/ are joined in name order; tt/_host.js is not part of the body but the object literal passed in as HOST (it is evaluated in Robo Rumble's scope).
// The block is spliced in as if it were the file src/js/29-teamtime.js (after the minigames, before the modes that list the team games).
function teamTimeBlock() {
  const dir = path.join(jsDir, 'tt');
  if (!fs.existsSync(dir)) return '';
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort();
  const host = fs.readFileSync(path.join(dir, '_host.js'), 'utf8').trim().replace(/;$/, '');
  return '/* ===== Team Time (cooperative games), one namespace: TT (null if it fails to load; Robo Rumble then simply has no Team up style) ===== */\n' +
    'const TT=(()=>{try{return ((HOST)=>{\n\'use strict\';\n' +
    files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') + '\n})(' + host + ');}catch(e){if(typeof console!==\'undefined\')console.error(\'Team Time failed to load:\',e);return null;}})();\n';
}
const parts = jsFiles.map(f => ({ f, src: fs.readFileSync(path.join(jsDir, f), 'utf8') }));
const ttSrc = teamTimeBlock();
if (ttSrc) { parts.push({ f: '29-teamtime.js', src: ttSrc }); parts.sort((a, b) => (a.f < b.f ? -1 : 1)); }
let js = parts.map(p => p.src).join('');

// ---- build stamp (output only)
const sRe = /^const BUILD_STAMP='[^']*'; \/\/ BUILD_STAMP(?=\r?$)/m, vRe = /^const BUILD_VERSION=[^;]*; \/\/ BUILD_VERSION(?=\r?$)/m;   // (?=\r?$) so Windows CRLF checkouts work too
if ((js.match(new RegExp(sRe.source, 'gm')) || []).length !== 1) die('expected exactly one BUILD_STAMP line in src/js');
if ((js.match(new RegExp(vRe.source, 'gm')) || []).length !== 1) die('expected exactly one BUILD_VERSION line in src/js');
js = js.replace(sRe, `const BUILD_STAMP='${stamp}'; // BUILD_STAMP`).replace(vRe, 'const BUILD_VERSION=null; // BUILD_VERSION');

// ---- syntax check before writing anything
try { new vm.Script(js, { filename: 'robo-jam (combined src/js)' }); }
catch (e) { die('JavaScript syntax error in the combined source:\n' + e.stack.split('\n').slice(0, 4).join('\n')); }

// ---- assemble
let html = rd('src/index.html');
for (const p of ['{{STYLE}}', '{{ART}}', '{{SCRIPT}}']) if (html.split(p).length !== 2) die(`src/index.html must contain ${p} exactly once`);
html = html.split('{{STYLE}}').join(rd('src/styles.css').replace(/\n$/, ''))
  .split('{{ART}}').join(artJs)
  .split('{{SCRIPT}}').join(js.replace(/\n$/, ''));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');

console.log(`Built ${path.relative(root, out)}  (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
console.log(`  ${parts.length} script files${ttSrc ? ' (incl. Team Time namespace, ' + (ttSrc.length / 1024).toFixed(0) + ' KB)' : ''}, build stamp ${stamp}`);
console.log(`  art embedded: ${embedded.length ? embedded.join(', ') : 'none'}`);

if (flag('--test')) {
  let bad = 0;
  for (const t of fs.readdirSync(path.join(root, 'tools', 'tests')).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort()) {
    const r = cp.spawnSync(process.execPath, [path.join(root, 'tools', 'tests', t), out], { encoding: 'utf8' });
    const txt = (r.stdout || '') + (r.stderr || '');
    const oks = (txt.match(/^ok  :/gm) || []).length, fails = (txt.match(/^FAIL:/gm) || []).length;
    console.log(`  test ${t}: ${oks} ok, ${fails} failed${r.status ? ' (exit ' + r.status + ')' : ''}`);
    if (fails || r.status) { bad++; console.log(txt.split('\n').filter(l => /FAIL|Error/.test(l)).join('\n')); }
  }
  if (bad) die('tests failed');
}
